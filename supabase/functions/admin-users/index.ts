import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, apikey, content-type, x-client-info',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

function respond(body: Record<string, unknown>, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}

Deno.serve(async request => {
  if (request.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (request.method !== 'POST') return respond({ error: 'Method not allowed.' }, 405);

  const url = Deno.env.get('SUPABASE_URL');
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (!url || !serviceRoleKey) {
    return respond({ error: 'Supabase function secrets are not configured.' }, 500);
  }

  const authorization = request.headers.get('Authorization');
  const token = authorization?.replace(/^Bearer\s+/i, '');
  if (!token) return respond({ error: 'Authentication is required.' }, 401);

  const admin = createClient(url, serviceRoleKey, { auth: { persistSession: false } });
  const { data: authData, error: authError } = await admin.auth.getUser(token);
  if (authError || !authData.user) return respond({ error: 'Session is invalid or expired.' }, 401);

  const { data: caller, error: callerError } = await admin
    .from('profiles')
    .select('role, status')
    .eq('id', authData.user.id)
    .single();
  if (callerError || caller?.role !== 'admin' || caller.status !== 'aktif') {
    return respond({ error: 'Only an active Super Admin can manage users.' }, 403);
  }

  let requestBody: unknown;
  try {
    requestBody = await request.json();
  } catch {
    return respond({ error: 'Request body must be valid JSON.' }, 400);
  }
  if (!requestBody || typeof requestBody !== 'object' || Array.isArray(requestBody)) {
    return respond({ error: 'Request body must be a JSON object.' }, 400);
  }
  const body = requestBody as Record<string, unknown>;

  const action = body.action;
  if (action === 'list') {
    const { data, error } = await admin
      .from('profiles')
      .select('id, email, full_name, unit, role, status, created_at')
      .order('full_name');
    if (error) return respond({ error: error.message }, 500);
    return respond({ users: data });
  }

  const id = typeof body.id === 'string' ? body.id : '';
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const unit = typeof body.unit === 'string' ? body.unit.trim() : '';
  const role = body.role;
  const status = body.status;
  if (action === 'create' || action === 'update') {
    if (role !== 'prodi' && role !== 'auditor' && role !== 'admin') {
      return respond({ error: 'Role is invalid.' }, 400);
    }
    if (status !== 'aktif' && status !== 'nonaktif') {
      return respond({ error: 'Status is invalid.' }, 400);
    }
  }

  if (action === 'create') {
    const password = typeof body.password === 'string' ? body.password : '';
    if (!name || !email || password.length < 8) {
      return respond({ error: 'Name, email, and a password of at least 8 characters are required.' }, 400);
    }

    const { data, error } = await admin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { full_name: name, unit },
      ban_duration: status === 'aktif' ? 'none' : '876000h',
    });
    if (error || !data.user) return respond({ error: error?.message || 'User could not be created.' }, 400);

    const { error: profileError } = await admin.from('profiles').update({
      email, full_name: name, unit, role, status,
    }).eq('id', data.user.id);
    if (profileError) {
      const { error: cleanupError } = await admin.auth.admin.deleteUser(data.user.id);
      return respond({
        error: cleanupError
          ? `Profile could not be saved and cleanup failed: ${profileError.message}; ${cleanupError.message}`
          : `Profile could not be saved; the newly created user was removed: ${profileError.message}`,
      }, 500);
    }
    return respond({ user: { id: data.user.id, email, full_name: name, unit, role, status } }, 201);
  }

  if (action === 'update') {
    if (!id || !name || !email) return respond({ error: 'User ID, name, and email are required.' }, 400);
    if (id === authData.user.id && (role !== caller.role || status !== caller.status)) {
      return respond({ error: 'You cannot change your own role or active status.' }, 400);
    }
    if (typeof body.password === 'string' && body.password.length > 0 && body.password.length < 8) {
      return respond({ error: 'Password must be at least 8 characters.' }, 400);
    }

    const { data: previousProfile, error: previousError } = await admin
      .from('profiles')
      .select('email, full_name, unit, role, status')
      .eq('id', id)
      .single();
    if (previousError) return respond({ error: previousError.message }, 404);

    const { error: profileError } = await admin.from('profiles').update({
      email, full_name: name, unit, role, status,
    }).eq('id', id);
    if (profileError) return respond({ error: profileError.message }, 400);

    const authAttributes: { email: string; email_confirm: boolean; ban_duration: string; password?: string } = {
      email,
      email_confirm: true,
      ban_duration: status === 'aktif' ? 'none' : '876000h',
    };
    if (typeof body.password === 'string' && body.password.length > 0) {
      authAttributes.password = body.password;
    }
    const { error: authUpdateError } = await admin.auth.admin.updateUserById(id, authAttributes);
    if (authUpdateError) {
      const { error: rollbackError } = await admin.from('profiles').update(previousProfile).eq('id', id);
      return respond({
        error: rollbackError
          ? `Auth update failed and profile rollback failed: ${authUpdateError.message}; ${rollbackError.message}`
          : authUpdateError.message,
      }, 400);
    }
    return respond({ user: { id, email, full_name: name, unit, role, status } });
  }

  if (action === 'delete') {
    if (!id) return respond({ error: 'User ID is required.' }, 400);
    if (id === authData.user.id) return respond({ error: 'You cannot delete your own account.' }, 400);
    const { count, error: evidenceError } = await admin
      .from('evidence_files')
      .select('id', { count: 'exact', head: true })
      .eq('owner_id', id);
    if (evidenceError) return respond({ error: evidenceError.message }, 500);
    if (count) return respond({ error: 'User still owns evidence files. Delete or reassign those files first.' }, 409);

    const { error } = await admin.auth.admin.deleteUser(id);
    if (error) return respond({ error: error.message }, 400);
    return respond({ deleted: true });
  }

  return respond({ error: 'Action must be list, create, update, or delete.' }, 400);
});
