const STORAGE = {
  data: 'lam_teknik_simulator_data_v1',
  criteria: 'lam_teknik_simulator_criteria_v1',
  users: 'lam_teknik_simulator_users_v1',
  session: 'lam_teknik_simulator_session_v1'
};
const cloudConfig = window.LAM_SUPABASE_CONFIG || {};
const cloudMode = Boolean(cloudConfig.url || cloudConfig.anonKey);
const EVIDENCE_BUCKET = 'lam-evidence';
const MAX_EVIDENCE_FILE_SIZE = 50 * 1024 * 1024;
let supabaseClient = null;
let cloudInitError = '';
if (cloudMode) {
  if (!cloudConfig.url || !cloudConfig.anonKey) {
    cloudInitError = 'Isi Supabase Project URL dan anon/publishable key di src/supabase-config.js.';
  } else if (!window.supabase?.createClient) {
    cloudInitError = 'Supabase SDK tidak termuat. Periksa koneksi CDN.';
  } else {
    try {
      supabaseClient = window.supabase.createClient(cloudConfig.url, cloudConfig.anonKey);
    } catch (error) {
      cloudInitError = error instanceof Error ? `Konfigurasi Supabase tidak valid: ${error.message}` : 'Konfigurasi Supabase tidak valid.';
    }
  }
}

const usersSeed = [
  { id: 1, name: 'Tim Program Studi', email: 'prodi@itsb.ac.id', pass: 'prodi123', role: 'prodi', unit: 'Teknik Sipil', status: 'aktif', initials: 'PR' },
  { id: 2, name: 'Penjamin Mutu Eksternal', email: 'auditor@lamteknik.or.id', pass: 'auditor123', role: 'auditor', unit: 'LAM Teknik', status: 'aktif', initials: 'AU' },
  { id: 3, name: 'Super Admin Sistem', email: 'admin@sistem.ac.id', pass: 'admin123', role: 'admin', unit: 'LPMPP / Admin', status: 'aktif', initials: 'SA' }
];

const criteriaSeed = [
  { id: 'k1', code: 'K1', name: 'Visi, Misi, Tujuan, dan Strategi', weight: 20, short: 'VMTS', indicators: [
    ['K1.1', 'Rumusan visi, misi, tujuan, dan sasaran'], ['K1.2', 'Strategi pencapaian sasaran'], ['K1.3', 'Sosialisasi dan pemahaman unit'], ['K1.4', 'Evaluasi pencapaian tujuan']
  ]},
  { id: 'k2', code: 'K2', name: 'Tata Pamong, Tata Kelola, dan Kerja Sama', weight: 40, short: 'Tata Kelola', indicators: [
    ['K2.1', 'Struktur tata pamong'], ['K2.2', 'Efektivitas kepemimpinan'], ['K2.3', 'Kepercayaan, kebijakan, dan pemenuhan'], ['K2.4', 'Kerja sama pendidikan, penelitian, dan pengabdian']
  ]},
  { id: 'k3', code: 'K3', name: 'Mahasiswa', weight: 30, short: 'Mahasiswa', indicators: [
    ['K3.1', 'Profil dan penerimaan mahasiswa'], ['K3.2', 'Pelayanan dan pengalaman mahasiswa'], ['K3.3', 'Keberhasilan dan daya saing lulusan'], ['K3.4', 'Kepuasan dan pelacakan lulusan']
  ]},
  { id: 'k4', code: 'K4', name: 'Sumber Daya Manusia', weight: 40, short: 'SDM', indicators: [
    ['K4.1', 'Profil dosen tetap dan kepakaran'], ['K4.2', 'Rekrutmen, pengembangan, dan retensi'], ['K4.3', 'Pengelolaan kinerja dosen'], ['K4.4', 'Pengakuan, prestasi, dan kepuasan dosen']
  ]},
  { id: 'k5', code: 'K5', name: 'Keuangan, Sarana, dan Prasarana', weight: 30, short: 'Keuangan', indicators: [
    ['K5.1', 'Pengelolaan keuangan'], ['K5.2', 'Pemenuhan sarana pembelajaran'], ['K5.3', 'Pemenuhan prasarana pembelajaran'], ['K5.4', 'Pemeliharaan dan peningkatan fasilitas']
  ]},
  { id: 'k6', code: 'K6', name: 'Pendidikan', weight: 110, short: 'Pendidikan', indicators: [
    ['K6.1', 'Kurikulum dan capaian pembelajaran'], ['K6.2', 'Suasana akademik dan proses pembelajaran'], ['K6.3', 'Pembelajaran inovatif dan interaktif'], ['K6.4', 'Evaluasi pembelajaran dan hasil lulusan']
  ]},
  { id: 'k7', code: 'K7', name: 'Penelitian, Pengabdian, dan Luaran', weight: 130, short: 'Luaran', indicators: [
    ['K7.1', 'Penelitian dosen dan mahasiswa'], ['K7.2', 'Publikasi dan sitasi'], ['K7.3', 'Pengabdian kepada masyarakat'], ['K7.4', 'Luaran produk dan dampak masyarakat']
  ]}
];

const scoreGuides = [
  { value: 1, label: 'Belum Memadai', description: 'Indikator belum terpenuhi; bukti belum tersedia atau belum relevan.' },
  { value: 2, label: 'Kurang Memadai', description: 'Baru sebagian indikator terpenuhi; bukti terbatas atau pelaksanaannya belum konsisten.' },
  { value: 3, label: 'Memadai', description: 'Sebagian besar indikator terpenuhi dan didukung bukti relevan; masih ada kekurangan.' },
  { value: 4, label: 'Sangat Memadai', description: 'Indikator terpenuhi menyeluruh, didukung bukti lengkap, dan dilaksanakan secara konsisten.' }
];

const requirements = [
  { part: 'A', num: 1, title: 'Akreditasi sebelumnya masih berlaku atau status terakreditasi', detail: 'Lampirkan surat keputusan akreditasi yang masih berlaku.' },
  { part: 'A', num: 2, title: 'Kepemimpinan dan tata kelola berjalan efektif', detail: 'Lampirkan bukti kepemimpinan, struktur organisasi, dan evaluasi.' },
  { part: 'A', num: 3, title: 'Tidak terdapat pelanggaran substansi yang membatalkan kelayakan', detail: 'Unggah hasil verifikasi internal dan status kepatuhan.' },
  { part: 'B', num: 1, title: 'Capaian lulusan memenuhi standar unggul', detail: 'Dukung dengan data tracer study dan daya saing lulusan.' },
  { part: 'B', num: 2, title: 'Kepakaran dosen dan pengembangan SDM memadai', detail: 'Lampirkan rasio dosen, sertifikasi, dan pengembangan kompetensi.' },
  { part: 'B', num: 3, title: 'Kegiatan pembelajaran berkualitas dan inovatif', detail: 'Lampirkan bukti kurikulum, RPS, dan asesmen.' },
  { part: 'B', num: 4, title: 'Luaran penelitian dan pengabdian berdampak', detail: 'Lampirkan publikasi, HKI, inovasi, dan dampak masyarakat.' },
  { part: 'B', num: 5, title: 'Kerja sama relevan dan berkelanjutan', detail: 'Lampirkan MoU/MoA dan bukti pelaksanaan kerja sama.' },
  { part: 'B', num: 6, title: 'Sistem penjaminan mutu berjalan berkelanjutan', detail: 'Lampirkan siklus PPEPP dan tindak lanjut audit.' },
  { part: 'B', num: 7, title: 'Dukungan sarana, prasarana, dan keuangan memadai', detail: 'Lampirkan data fasilitas, anggaran, dan pemeliharaan.' },
  { part: 'B', num: 8, title: 'Terdapat peningkatan berkelanjutan lintas kriteria', detail: 'Lampirkan evaluasi capaian dan rencana tindak lanjut.' }
];

let criteria = loadCriteriaConfig();
let indicators = buildIndicators(criteria);

const stateDefault = () => ({
  prodi: '', pt: '', jenjang: 'S1', activeTab: 'dashboard', activeFilter: 'all',
  openCriteria: Object.fromEntries(activeCriteria().map((c, index) => [c.id, index === 0])),
  openRequirements: {},
  scores: Object.fromEntries(indicators.map(i => [i.id, 1])), 
  evidence: Object.fromEntries(indicators.map(i => [i.id, { link: '', files: [] }])),
  verify: Object.fromEntries(indicators.map(i => [i.id, { status: 'pending', note: '' }])),
  submission: { status: 'draft', submittedAt: '', reviewedAt: '', reviewedBy: '', reviewNote: '', history: [] },
  requirements: Object.fromEntries(requirements.map(r => [`r_${r.part}_${r.num}`, false])),
  requirementEvidence: Object.fromEntries(requirements.map(r => [`r_${r.part}_${r.num}`, { link: '', file: '' }]))
});

let users = loadUsers();
let state = loadState();
let currentUser = null;
let cloudUsersLoaded = false;
let cloudUsersLoading = false;
let remoteEvidenceFiles = [];
let activeScoreTooltip = null;
let criteriaScrollListener = null;
let indicatorNavigationTimer = null;
let userScrollIntent = false;
let userScrollIntentTimer = null;

function loadUsers() {
  try { const data = JSON.parse(localStorage.getItem(STORAGE.users)); return Array.isArray(data) && data.length ? data : structuredClone(usersSeed); }
  catch { return structuredClone(usersSeed); }
}
function loadState() {
  try {
    const data = JSON.parse(localStorage.getItem(STORAGE.data));
    const defaults = stateDefault();
    return {
      ...defaults,
      ...data,
      submission: { ...defaults.submission, ...data?.submission },
      requirementEvidence: Object.fromEntries(requirements.map(requirement => {
        const key = `r_${requirement.part}_${requirement.num}`;
        const saved = data?.requirementEvidence?.[key] || {};
        return [key, {
          link: typeof saved.link === 'string' ? saved.link : '',
          files: Array.isArray(saved.files) ? saved.files : []
        }];
      })),
      openCriteria: normalizeOpenCriteria(data?.openCriteria)
    };
  }
  catch { return stateDefault(); }
}
function normalizeOpenCriteria(openCriteria) {
  const active = activeCriteria();
  const activeCriterion = active.find(criterion => openCriteria?.[criterion.id])?.id || active[0]?.id;
  return Object.fromEntries(active.map(criterion => [criterion.id, criterion.id === activeCriterion]));
}
function loadCriteriaConfig() {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE.criteria));
    return normalizeCriteriaConfig(Array.isArray(stored) && stored.length ? stored : structuredClone(criteriaSeed));
  } catch {
    return normalizeCriteriaConfig(structuredClone(criteriaSeed));
  }
}
function normalizeCriteriaConfig(source) {
  return source.map(criterion => ({
      ...criterion,
      archived: !!criterion.archived,
      indicators: (criterion.indicators || []).map(([code, title, archived, id]) => [
        code,
        title,
        !!archived,
        id || `${criterion.id}_${String(code).replace('.', '_')}`
      ])
    }));
}
function buildIndicators(sourceCriteria) {
  return sourceCriteria.filter(criterion => !criterion.archived).flatMap(criterion =>
    criterion.indicators.filter(([, , archived]) => !archived).map(([code, title, , id]) => ({
      id: id || `${criterion.id}_${code.replace('.', '_')}`,
      code,
      title,
      critId: criterion.id,
      critCode: criterion.code,
      critName: criterion.name
    }))
  );
}
function activeCriteria() { return criteria.filter(criterion => !criterion.archived); }
function createConfigId(prefix) {
  const unique = globalThis.crypto?.randomUUID?.() || `${Date.now()}_${Math.random().toString(36).slice(2)}`;
  return `${prefix}_${unique}`;
}
function saveCriteriaConfig() {
  localStorage.setItem(STORAGE.criteria, JSON.stringify(criteria));
  indicators = buildIndicators(criteria);
  ensureIndicatorState();
}
function ensureIndicatorState() {
  indicators.forEach(indicator => {
    if (!(indicator.id in state.scores)) state.scores[indicator.id] = 1;
    if (!state.evidence[indicator.id]) state.evidence[indicator.id] = { link: '', files: [] };
    if (!state.verify[indicator.id]) state.verify[indicator.id] = { status: 'pending', note: '' };
  });
}
function evidenceFilesFor(id) {
  return state.evidence[id]?.files || state.requirementEvidence[id]?.files || [];
}
function saveState() {
  state.savedAt = new Date().toISOString();
  localStorage.setItem(STORAGE.data, JSON.stringify(state));
  const status = document.getElementById('saveStatus');
  if (status) {
    status.textContent = `Tersimpan otomatis • ${new Date(state.savedAt).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}`;
    status.classList.remove('saving');
  }
}
function saveUsers() { localStorage.setItem(STORAGE.users, JSON.stringify(users)); }

function factorFor(level) { return { S1: 1, D4: 1, D3: .98, S2: 1.02, S3: 1.04 }[level] || 1; }
function canEdit() {
  return currentUser && (isAdmin() || currentUser.role === 'prodi' && ['draft', 'revision_requested'].includes(state.submission.status));
}
function canEditScore() {
  return canEdit() || currentUser?.role === 'auditor' && state.submission.status === 'submitted';
}
function canVerify() { return isAdmin() || currentUser?.role === 'auditor' && state.submission.status === 'submitted'; }
function isAdmin() { return currentUser?.role === 'admin'; }
function visibleEvidenceFiles(files = []) { return cloudMode ? files.filter(file => file.storagePath && file.id) : files; }
function canDeleteEvidence(file) {
  if (!currentUser) return false;
  return cloudMode
    ? Boolean(file.id && (isAdmin() || file.ownerId === currentUser.id))
    : isAdmin() || currentUser.role === 'prodi';
}
function escapeHtml(value) { const el = document.createElement('div'); el.textContent = value ?? ''; return el.innerHTML; }
function initials(name) { return name.split(/\s+/).filter(Boolean).slice(0, 2).map(x => x[0]).join('').toUpperCase(); }

function compute() {
  const factor = factorFor(state.jenjang);
  let total = 0, evidenceCount = 0, verifiedCount = 0, revisionCount = 0;
  const gaps = [], noEvidence = [], revisions = [];
  const visibleCriteria = activeCriteria();
  const criterionResults = visibleCriteria.map(c => {
    const max = c.weight * factor;
    let sum = 0;
    const criterionIndicators = c.indicators.filter(([, , archived]) => !archived);
    criterionIndicators.forEach(([code]) => {
      const ind = indicators.find(i => i.critId === c.id && i.code === code);
      const score = Number(state.scores[ind.id] ?? 1);
      sum += score;
      const ev = state.evidence[ind.id] || { link: '', files: [] };
      const ver = state.verify[ind.id] || { status: 'pending', note: '' };
      if (ev.link || visibleEvidenceFiles(ev.files).length) evidenceCount++; else noEvidence.push(ind);
      if (ver.status === 'verified') verifiedCount++;
      if (ver.status === 'revision') { revisionCount++; revisions.push({ ...ind, note: ver.note }); }
      if (score < 4) gaps.push({ ...ind, score, potential: ((4 - score) / 4) * (max / 4), status: ver.status });
    });
    const avg = sum / criterionIndicators.length;
    const points = (avg / 4) * max;
    total += points;
    return { ...c, avg, max, points, pct: max ? points / max * 100 : 0 };
  });
  const maxTotal = criterionResults.reduce((sum, criterion) => sum + criterion.max, 0);
  const a = requirements.filter(r => r.part === 'A'), b = requirements.filter(r => r.part === 'B');
  const metA = a.filter(r => state.requirements[`r_A_${r.num}`]).length;
  const metB = b.filter(r => state.requirements[`r_B_${r.num}`]).length;
  const thresholdBase = criterionResults.reduce((sum, criterion) => sum + criterion.weight, 0) / 400;
  let verdict = 'TERAKREDITASI', tone = 'amber', reason = '';
  if (metA < 3 || total < 201 * thresholdBase) {
    verdict = 'TIDAK TERAKREDITASI'; tone = 'danger';
    reason = metA < 3 ? `${3 - metA} syarat Bagian A belum terpenuhi.` : `Total skor ${total.toFixed(2)} masih di bawah ${(201 * thresholdBase).toFixed(2)} poin.`;
  } else if (total >= 361 * thresholdBase && metB === b.length) {
    verdict = 'TERAKREDITASI UNGGUL (5 TAHUN)'; tone = 'success';
    reason = `Skor ${total.toFixed(2)} dan seluruh syarat unggul telah terpenuhi.`;
  } else if (total >= 321 * thresholdBase && metB === b.length) {
    verdict = 'TERAKREDITASI UNGGUL (3 TAHUN)'; tone = 'success';
    reason = `Skor ${total.toFixed(2)} memenuhi batas unggul 3 tahun.`;
  } else {
    verdict = 'TERAKREDITASI'; reason = total >= 321 * thresholdBase ? `${b.length - metB} syarat Bagian B masih belum lengkap.` : `Tambahkan ${(321 * thresholdBase - total).toFixed(2)} poin untuk masuk kategori unggul 3 tahun.`;
  }
  gaps.sort((x, y) => y.potential - x.potential);
  return { criterionResults, total, maxTotal, evidenceCount, verifiedCount, revisionCount, gaps, noEvidence, revisions, metA, metB, verdict, tone, reason };
}

function enterApp() {
  document.getElementById('loginPage').classList.add('hidden');
  document.getElementById('appShell').classList.remove('hidden');
  updateProfile();
  document.getElementById('inputProdi').value = state.prodi;
  document.getElementById('inputPT').value = state.pt;
  document.getElementById('selectJenjang').value = state.jenjang;
  renderAll();
}

function showLoginError(message) {
  const box = document.getElementById('loginError');
  box.textContent = message;
  box.classList.remove('hidden');
}

async function restoreCloudSession() {
  if (!supabaseClient) {
    showLoginError('Supabase SDK tidak termuat. Muat ulang halaman atau periksa koneksi CDN.');
    return;
  }
  try {
    const { data, error } = await supabaseClient.auth.getSession();
    if (error) throw new Error(`Sesi gagal diperiksa: ${error.message}`);
    if (!data.session) return;
    await enterCloudSession(data.session);
  } catch (sessionError) {
    showLoginError(sessionError instanceof Error ? sessionError.message : 'Sesi cloud gagal dibuka.');
  }
}

async function enterCloudSession(session) {
  const { data: profile, error } = await supabaseClient.from('profiles')
    .select('id, email, full_name, unit, role, status')
    .eq('id', session.user.id)
    .single();
  if (error) throw new Error(`Profil akun gagal dimuat. Pastikan schema Supabase sudah dipasang. ${error.message}`);
  if (profile.status !== 'aktif') {
    await supabaseClient.auth.signOut();
    throw new Error('Akun nonaktif. Hubungi Super Admin.');
  }
  await loadCloudEvidence();
  currentUser = {
    id: profile.id,
    email: profile.email,
    name: profile.full_name || profile.email,
    unit: profile.unit,
    role: profile.role,
    status: profile.status,
    initials: initials(profile.full_name || profile.email)
  };
  cloudUsersLoaded = false;
  document.getElementById('loginError').classList.add('hidden');
  enterApp();
}

async function callAdminUsers(payload) {
  if (!supabaseClient) throw new Error('Supabase belum dikonfigurasi.');
  const { data, error: sessionError } = await supabaseClient.auth.getSession();
  if (sessionError || !data.session) throw new Error(sessionError?.message || 'Sesi login telah berakhir.');
  const response = await fetch(`${cloudConfig.url.replace(/\/$/, '')}/functions/v1/admin-users`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${data.session.access_token}`,
      apikey: cloudConfig.anonKey,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(payload)
  });
  let result;
  try {
    result = await response.json();
  } catch {
    throw new Error(`Manajemen akun merespons dengan format tidak valid (HTTP ${response.status}).`);
  }
  if (!response.ok) throw new Error(result.error || `Manajemen akun gagal (HTTP ${response.status}).`);
  return result;
}

async function refreshCloudUsers() {
  if (cloudUsersLoading) return false;
  cloudUsersLoading = true;
  try {
    const result = await callAdminUsers({ action: 'list' });
    users = result.users.map(user => ({
      ...user,
      name: user.full_name,
      initials: initials(user.full_name || user.email)
    }));
    cloudUsersLoaded = true;
    renderUsers();
    return true;
  } catch (error) {
    showToast(error instanceof Error ? error.message : 'Daftar user gagal dimuat.');
    return false;
  } finally {
    cloudUsersLoading = false;
  }
}

function updateProfile() {
  const meta = { prodi: ['Program Studi', 'amber'], auditor: ['Auditor', 'blue'], admin: ['Super Admin', 'green'] };
  document.getElementById('profileName').textContent = currentUser.name;
  document.getElementById('profileEmail').textContent = currentUser.email;
  document.getElementById('profileAvatar').textContent = currentUser.initials || initials(currentUser.name);
  document.getElementById('roleBadge').textContent = meta[currentUser.role][0].toUpperCase();
  document.getElementById('navFiles').classList.toggle('hidden', !isAdmin());
  document.getElementById('navUsers').classList.toggle('hidden', !isAdmin());
  document.getElementById('navCriteriaAdmin').classList.toggle('hidden', !isAdmin());
  document.querySelectorAll('.preset-btn').forEach(btn => btn.disabled = !canEdit());
  document.getElementById('inputProdi').disabled = !canEdit();
  document.getElementById('inputPT').disabled = !canEdit();
  document.getElementById('selectJenjang').disabled = !canEdit();
  if (['files', 'users', 'criteriaAdmin'].includes(state.activeTab) && !isAdmin()) state.activeTab = 'dashboard';
}

function renderAll() {
  renderDashboard();
  renderCriteria();
  renderFiles();
  renderCriteriaSidebar();
  renderRequirements();
  renderGap();
  renderUsers();
  renderCriteriaAdmin();
  renderSubmissionPanel();
  switchTab(state.activeTab);
}

function mapRemoteEvidence(row) {
  return {
    id: row.id,
    indicatorId: row.indicator_id,
    indicatorCode: row.indicator_code,
    indicatorTitle: row.indicator_title,
    criterionCode: row.criterion_code,
    criterionName: row.criterion_name,
    ownerId: row.owner_id,
    ownerName: row.uploader_name,
    ownerEmail: row.uploader_email,
    storagePath: row.object_path,
    name: row.file_name,
    type: row.mime_type,
    size: Number(row.file_size),
    createdAt: row.created_at
  };
}

async function loadCloudEvidence() {
  const { data, error } = await supabaseClient.from('evidence_files')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw new Error(`Daftar file bukti gagal dimuat: ${error.message}`);

  Object.values(state.evidence).forEach(item => {
    item.files = (item.files || []).filter(file => !file.storagePath);
  });
  Object.values(state.requirementEvidence).forEach(item => {
    item.files = (item.files || []).filter(file => !file.storagePath);
  });
  remoteEvidenceFiles = data.map(mapRemoteEvidence);
  remoteEvidenceFiles.forEach(file => {
    if (requirements.some(requirement => `r_${requirement.part}_${requirement.num}` === file.indicatorId)) {
      const item = state.requirementEvidence[file.indicatorId];
      item.files.push(file);
      return;
    }
    const item = state.evidence[file.indicatorId] || (state.evidence[file.indicatorId] = { link: '', files: [] });
    item.files.push(file);
  });
}

function collectEvidenceFiles() {
  if (cloudMode) {
    return remoteEvidenceFiles.map(file => ({
      file,
      indicatorId: file.indicatorId,
      indicatorCode: file.indicatorCode,
      indicatorTitle: file.indicatorTitle,
      criterionCode: file.criterionCode,
      criterionName: file.criterionName,
      fileIndex: -1
    }));
  }
  const indicatorFiles = indicators.flatMap(indicator => {
    const criterion = criteria.find(item => item.id === indicator.critId);
    return (state.evidence[indicator.id]?.files || []).map((file, fileIndex) => ({
      file,
      indicatorId: indicator.id,
      indicatorCode: indicator.code,
      indicatorTitle: indicator.title,
      criterionCode: criterion?.code || '',
      criterionName: criterion?.name || '',
      fileIndex
    }));
  });
  const requirementFiles = requirements.flatMap(requirement => {
    const key = `r_${requirement.part}_${requirement.num}`;
    return (state.requirementEvidence[key]?.files || []).map((file, fileIndex) => ({
      file,
      indicatorId: key,
      indicatorCode: `Syarat ${requirement.part}.${requirement.num}`,
      indicatorTitle: requirement.title,
      criterionCode: 'SP',
      criterionName: 'Syarat Perlu',
      fileIndex
    }));
  });
  return [...indicatorFiles, ...requirementFiles];
}

function formatFileSize(size) {
  if (!Number.isFinite(size) || size < 0) return '—';
  if (size < 1024) return `${size} B`;
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
  return `${(size / (1024 * 1024)).toFixed(1)} MB`;
}

function renderFiles() {
  const table = document.getElementById('evidenceFilesTable');
  if (!table) return;
  const search = document.getElementById('fileSearch').value.trim().toLowerCase();
  const allFiles = collectEvidenceFiles();
  const visibleFiles = allFiles.filter(record =>
    !search || `${record.file.name} ${record.indicatorCode} ${record.indicatorTitle} ${record.criterionName}`.toLowerCase().includes(search)
  );
  const notice = document.getElementById('filesStorageNotice');
  notice.textContent = cloudMode
    ? 'File disimpan di bucket privat. Program Studi dapat menghapus file miliknya; Super Admin dapat menghapus semua file.'
    : 'Mode lokal aktif: file hanya tersimpan di browser ini. Konfigurasikan Supabase untuk penyimpanan persisten lintas perangkat dan hosting.';
  notice.classList.remove('hidden');
  table.innerHTML = visibleFiles.length ? visibleFiles.map(({ file, indicatorId, indicatorCode, indicatorTitle, criterionCode, criterionName, fileIndex }) => {
    const canDelete = canDeleteEvidence(file);
    const previewData = `data-preview-file-indicator="${escapeHtml(indicatorId)}" data-preview-file-index="${fileIndex}" data-preview-evidence-id="${escapeHtml(file.id || '')}"`;
    const deleteButton = canDelete
      ? cloudMode
        ? `<button class="danger" type="button" data-delete-evidence="${escapeHtml(file.id)}">Hapus</button>`
        : `<button class="danger" type="button" data-delete-local-evidence="${escapeHtml(indicatorId)}" data-file="${fileIndex}">Hapus</button>`
      : '';
    return `<tr>
      <td><strong>${escapeHtml(file.name)}</strong></td>
      <td>${escapeHtml(criterionCode)} — ${escapeHtml(indicatorCode)}<br><small>${escapeHtml(indicatorTitle)}</small></td>
      <td>${escapeHtml(file.ownerName || file.ownerEmail || 'Perangkat ini')}</td>
      <td>${file.size == null ? '—' : formatFileSize(Number(file.size))}</td>
      <td>${file.createdAt ? escapeHtml(new Date(file.createdAt).toLocaleString('id-ID')) : '—'}</td>
      <td><div class="table-action"><button type="button" ${previewData}>Pratinjau</button><button type="button" data-download-file-indicator="${escapeHtml(indicatorId)}" data-download-file-index="${fileIndex}" data-download-evidence-id="${escapeHtml(file.id || '')}">Unduh</button>${deleteButton}</div></td>
    </tr>`;
  }).join('') : '<tr><td colspan="6">Belum ada file bukti yang dapat ditampilkan.</td></tr>';

  table.querySelectorAll('[data-preview-file-indicator]').forEach(button => {
    button.onclick = () => {
      if (cloudMode) {
        const record = remoteEvidenceFiles.find(file => file.id === button.dataset.previewEvidenceId);
        if (record) void previewFile(record.indicatorId, record);
      } else {
        void previewFile(button.dataset.previewFileIndicator, Number(button.dataset.previewFileIndex));
      }
    };
  });
  table.querySelectorAll('[data-download-file-indicator]').forEach(button => {
    button.onclick = () => {
      const file = cloudMode
        ? remoteEvidenceFiles.find(record => record.id === button.dataset.downloadEvidenceId)
        : state.evidence[button.dataset.downloadFileIndicator]?.files[Number(button.dataset.downloadFileIndex)];
      if (file) void downloadEvidenceFile(file);
    };
  });
  table.querySelectorAll('[data-delete-evidence]').forEach(button => {
    button.onclick = () => void deleteCloudEvidenceFile(button.dataset.deleteEvidence);
  });
  table.querySelectorAll('[data-delete-local-evidence]').forEach(button => {
    button.onclick = () => deleteLocalEvidenceFile(button.dataset.deleteLocalEvidence, Number(button.dataset.file));
  });
}

async function getEvidenceUrl(file, download = false) {
  if (file.dataUrl) return file.dataUrl;
  if (!supabaseClient || !file.storagePath) throw new Error('Lokasi file tidak tersedia.');
  const options = download ? { download: file.name } : undefined;
  const { data, error } = await supabaseClient.storage.from(EVIDENCE_BUCKET).createSignedUrl(file.storagePath, 300, options);
  if (error) throw new Error(`Tautan file gagal dibuat: ${error.message}`);
  return data.signedUrl;
}

async function downloadEvidenceFile(file) {
  try {
    const url = await getEvidenceUrl(file, true);
    const link = document.createElement('a');
    link.href = url;
    link.download = file.name;
    link.rel = 'noopener';
    if (!file.dataUrl) link.target = '_blank';
    link.click();
  } catch (error) {
    showToast(error instanceof Error ? error.message : 'File gagal diunduh.');
  }
}

async function deleteCloudEvidenceFile(fileId) {
  const file = remoteEvidenceFiles.find(item => item.id === fileId);
  if (!file || !canDeleteEvidence(file)) {
    showToast('Anda tidak memiliki izin untuk menghapus file ini.');
    return;
  }
  if (!confirm(`Hapus file "${file.name}" secara permanen?`)) return;
  try {
    const { error: storageError } = await supabaseClient.storage.from(EVIDENCE_BUCKET).remove([file.storagePath]);
    if (storageError) throw new Error(`File belum terhapus dari penyimpanan: ${storageError.message}`);
    const { error: recordError } = await supabaseClient.from('evidence_files')
      .delete().eq('id', file.id).select('id').single();
    if (recordError) throw new Error(`File fisik sudah dihapus, tetapi metadata belum terhapus: ${recordError.message}`);
    remoteEvidenceFiles = remoteEvidenceFiles.filter(item => item.id !== file.id);
    Object.values(state.evidence).forEach(item => {
      item.files = (item.files || []).filter(itemFile => itemFile.id !== file.id);
    });
    Object.values(state.requirementEvidence).forEach(item => {
      item.files = (item.files || []).filter(itemFile => itemFile.id !== file.id);
    });
    renderAll();
    showToast(`File "${file.name}" dihapus.`);
  } catch (error) {
    showToast(error instanceof Error ? error.message : 'File gagal dihapus.');
  }
}

function deleteLocalEvidenceFile(indicatorId, fileIndex) {
  const evidence = state.evidence[indicatorId] || state.requirementEvidence[indicatorId];
  const file = evidence?.files[fileIndex];
  if (!file || !canDeleteEvidence(file)) return;
  if (!confirm(`Hapus file "${file.name}" dari browser ini?`)) return;
  evidence.files.splice(fileIndex, 1);
  saveState();
  renderAll();
  showToast(`File "${file.name}" dihapus dari penyimpanan lokal.`);
}

function renderSubmissionPanel() {
  const panel = document.getElementById('submissionPanel');
  if (!panel || !currentUser) return;
  const submission = state.submission;
  const labels = {
    draft: 'Draft',
    submitted: 'Menunggu Auditor',
    revision_requested: 'Perlu Revisi',
    approved: 'Disetujui'
  };
  const statusClass = submission.status === 'approved' ? 'verified' : submission.status === 'revision_requested' ? 'revision' : 'pending';
  const timestamp = submission.submittedAt ? `Dikirim ${new Date(submission.submittedAt).toLocaleString('id-ID')}` : 'Belum pernah dikirim ke Auditor';
  const note = submission.reviewNote ? `<div class="submission-note"><strong>Catatan Auditor${submission.reviewedBy ? ` — ${escapeHtml(submission.reviewedBy)}` : ''}</strong><span>${escapeHtml(submission.reviewNote)}</span></div>` : '';
  let actions = '';
  if (currentUser.role === 'prodi') {
    actions = ['draft', 'revision_requested'].includes(submission.status)
      ? `<button class="primary-btn small" type="button" data-submission-action="submit">${submission.status === 'revision_requested' ? 'Kirim Ulang ke Auditor' : 'Submit ke Auditor'}</button>`
      : `<span class="submission-lock">${submission.status === 'approved' ? 'Pengajuan telah disetujui. Hubungi Super Admin jika perlu dibuka kembali.' : 'Pengajuan terkunci sampai Auditor meminta revisi atau menyetujui.'}</span>`;
  } else if (currentUser.role === 'auditor' && submission.status === 'submitted') {
    actions = `<label class="review-note-label">Catatan Auditor<textarea data-review-note rows="2" placeholder="Wajib diisi jika meminta revisi">${escapeHtml(submission.reviewNote)}</textarea></label><div class="submission-actions"><button class="secondary-btn" type="button" data-submission-action="revision">Minta Revisi</button><button class="primary-btn small" type="button" data-submission-action="approve">Setujui</button></div>`;
  } else if (currentUser.role === 'auditor') {
    actions = `<span class="submission-lock">${submission.status === 'revision_requested' ? 'Menunggu Program Studi mengirim ulang pengajuan.' : submission.status === 'approved' ? 'Pengajuan telah disetujui.' : 'Belum ada pengajuan yang dikirim Program Studi.'}</span>`;
  } else if (isAdmin()) {
    actions = `<label class="review-note-label">Catatan Auditor<textarea data-review-note rows="2" placeholder="Catatan pemeriksaan">${escapeHtml(submission.reviewNote)}</textarea></label><div class="submission-actions"><button class="secondary-btn" type="button" data-submission-action="revision">Minta Revisi</button><button class="primary-btn small" type="button" data-submission-action="approve">Setujui</button>${submission.status !== 'draft' ? '<button class="text-btn" type="button" data-submission-action="draft">Kembalikan ke Draft</button>' : ''}</div>`;
  } else {
    actions = '<span class="submission-lock">Pengajuan akan tampil di sini setelah dikirim Program Studi.</span>';
  }
  panel.innerHTML = `<div class="submission-summary"><div><strong>Pengajuan ke Auditor</strong><span class="status-badge ${statusClass}">${labels[submission.status] || 'Draft'}</span><small>${timestamp}${submission.reviewedAt ? ` • Ditinjau ${new Date(submission.reviewedAt).toLocaleString('id-ID')}` : ''}</small></div>${note}</div><div class="submission-actions-wrap">${actions}</div>`;
  const noteInput = panel.querySelector('[data-review-note]');
  if (noteInput) noteInput.oninput = () => {
    state.submission.reviewNote = noteInput.value;
    saveState();
  };
  panel.querySelectorAll('[data-submission-action]').forEach(button => button.onclick = () => {
    if (button.dataset.submissionAction === 'submit') submitApplication();
    if (button.dataset.submissionAction === 'revision') returnForRevision();
    if (button.dataset.submissionAction === 'approve') approveSubmission();
    if (button.dataset.submissionAction === 'draft') resetSubmissionToDraft();
  });
}

function recordSubmissionReview(status, note) {
  const reviewedAt = new Date().toISOString();
  state.submission.status = status;
  state.submission.reviewedAt = reviewedAt;
  state.submission.reviewedBy = currentUser.name;
  state.submission.reviewNote = note.trim();
  state.submission.history = [...(state.submission.history || []), {
    status,
    reviewedAt,
    reviewedBy: currentUser.name,
    note: note.trim()
  }];
  saveState();
  renderAll();
}

function submitApplication() {
  if (currentUser?.role !== 'prodi' || !['draft', 'revision_requested'].includes(state.submission.status)) return;
  state.submission.status = 'submitted';
  state.submission.submittedAt = new Date().toISOString();
  state.submission.history = [...(state.submission.history || []), {
    status: 'submitted',
    submittedAt: state.submission.submittedAt,
    submittedBy: currentUser.name
  }];
  saveState();
  updateProfile();
  renderAll();
  showToast('Pengajuan tersimpan dan dikirim ke Auditor.');
}

function returnForRevision() {
  if (!isAdmin() && (currentUser?.role !== 'auditor' || state.submission.status !== 'submitted')) return;
  const note = state.submission.reviewNote.trim();
  if (!note) {
    showToast('Isi catatan Auditor sebelum meminta revisi.');
    return;
  }
  recordSubmissionReview('revision_requested', note);
  showToast('Pengajuan dikembalikan ke Program Studi untuk revisi.');
}

function approveSubmission() {
  if (!isAdmin() && (currentUser?.role !== 'auditor' || state.submission.status !== 'submitted')) return;
  recordSubmissionReview('approved', state.submission.reviewNote || '');
  showToast('Pengajuan disetujui.');
}

function resetSubmissionToDraft() {
  if (!isAdmin()) return;
  recordSubmissionReview('draft', state.submission.reviewNote || '');
  showToast('Status pengajuan dikembalikan ke Draft.');
}

function switchTab(tab) {
  if (['files', 'users', 'criteriaAdmin'].includes(tab) && !isAdmin()) tab = 'dashboard';
  if (tab !== 'criteria') stopCriteriaProgression();
  state.activeTab = tab;
  document.querySelectorAll('.tab-panel').forEach(el => el.classList.toggle('hidden', el.id !== `tab-${tab}`));
  document.querySelectorAll('.nav-item').forEach(btn => btn.classList.toggle('active', btn.dataset.tab === tab));
  const criteriaNav = document.querySelector('.nav-item[data-tab="criteria"]');
  criteriaNav.setAttribute('aria-expanded', String(tab === 'criteria'));
  document.getElementById('criteriaSubnav').classList.toggle('hidden', tab !== 'criteria');
  if (tab === 'criteria') {
    const activeCriterion = activeCriteria().find(criterion => state.openCriteria[criterion.id])?.id;
    const visibleIds = Array.from(document.querySelectorAll('.criterion-card'), card => card.dataset.criterion);
    bindCriteriaProgression(activeCriterion, visibleIds);
  }
  const titles = {
    dashboard: ['Dashboard Ringkasan', 'Verdict, capaian skor, bukti, dan verifikasi'],
    criteria: [`Input ${activeCriteria().length} Kriteria`, `${indicators.length} butir indikator beserta bukti dan verifikasi`],
    requirements: ['Checklist Syarat Perlu', 'Bagian A wajib dan Bagian B unggul'],
    files: ['Repository File Bukti', 'Pratinjau, unduh, dan kelola berkas bukti'],
    gap: ['Gap Analysis & Rekomendasi', 'Prioritas bukti, revisi, dan peningkatan skor'],
    users: ['Manajemen User', 'Kelola akun, role, dan status pengguna'],
    criteriaAdmin: ['Manajemen Kriteria', 'Kelola kriteria, indikator, bobot, dan nilai']
  };
  document.getElementById('pageTitle').textContent = titles[tab][0];
  document.getElementById('pageSubtitle').textContent = titles[tab][1];
  document.getElementById('sidebar').classList.remove('open');
  document.getElementById('sidebarOverlay').classList.add('hidden');
  saveState();
}

function renderDashboard() {
  const sim = compute();
  const card = document.getElementById('verdictCard');
  card.className = `verdict-card ${sim.tone}`;
  document.getElementById('verdictTitle').textContent = sim.verdict;
  document.getElementById('verdictReason').textContent = sim.reason;
  document.getElementById('totalScore').textContent = sim.total.toFixed(2);
  document.getElementById('criteriaAverage').textContent = `${(sim.criterionResults.reduce((n, c) => n + c.pct, 0) / Math.max(1, sim.criterionResults.length)).toFixed(1)}%`;
  document.getElementById('evidenceProgress').textContent = `${sim.evidenceCount}/${indicators.length}`;
  document.getElementById('verifiedProgress').textContent = `${sim.verifiedCount}/${indicators.length}`;
  document.getElementById('totalMax').textContent = `${sim.maxTotal.toFixed(0)} poin`;
  document.getElementById('radarTitle').textContent = `Radar ${activeCriteria().length} Kriteria`;
  renderRequirementSummary(sim);
  renderCharts(sim);
}

function renderRequirementSummary(sim) {
  const aPct = sim.metA / 3 * 100, bPct = sim.metB / 8 * 100;
  const summary = document.getElementById('requirementSummary');
  summary.innerHTML = `
    <button class="req-stat req-stat-button" type="button" data-open-requirements-part="A" aria-label="Buka Syarat Perlu Bagian A"><strong>Bagian A - Wajib Lulus</strong><small>${sim.metA}/3 terpenuhi</small><div><span style="width:${aPct}%"></span></div></button>
    <button class="req-stat req-stat-button" type="button" data-open-requirements-part="B" aria-label="Buka Syarat Perlu Bagian B"><strong>Bagian B - Unggul</strong><small>${sim.metB}/8 terpenuhi</small><div><span style="width:${bPct}%"></span></div></button>`;
  summary.querySelectorAll('[data-open-requirements-part]').forEach(button => {
    button.onclick = () => openRequirementsPage(button.dataset.openRequirementsPart);
  });
}

function openRequirementsPage(part) {
  switchTab('requirements');
  const validPart = ['A', 'B'].includes(part) ? part : null;
  const target = validPart
    ? document.querySelector(`[data-requirement-part="${validPart}"]`)
    : document.querySelector('#tab-requirements .toolbar');
  requestAnimationFrame(() => target?.scrollIntoView({ behavior: criterionScrollBehavior(), block: 'start' }));
}

function polarPoints(count, cx, cy, radius, values) {
  return values.map((value, i) => {
    const angle = -Math.PI / 2 + i * 2 * Math.PI / count;
    const r = radius * value / 100;
    return `${cx + Math.cos(angle) * r},${cy + Math.sin(angle) * r}`;
  }).join(' ');
}
function renderCharts(sim) {
  const radar = document.getElementById('radarChart');
  const cx = 175, cy = 145, radius = 112, count = Math.max(1, sim.criterionResults.length);
  let grid = '';
  for (let ring = 1; ring <= 4; ring++) grid += `<polygon points="${polarPoints(count,cx,cy,radius*ring/4,Array(count).fill(100))}" fill="none" stroke="#e2e8f0" />`;
  let axes = '';
  for (let i = 0; i < count; i++) {
    const angle = -Math.PI / 2 + i * 2 * Math.PI / count;
    axes += `<line x1="${cx}" y1="${cy}" x2="${cx + Math.cos(angle)*radius}" y2="${cy + Math.sin(angle)*radius}" stroke="#e2e8f0"/>`;
  }
  let labels = '';
  sim.criterionResults.forEach((c, i) => {
    const angle = -Math.PI / 2 + i * 2 * Math.PI / count;
    const x = cx + Math.cos(angle) * (radius + 24), y = cy + Math.sin(angle) * (radius + 24);
    labels += `<text class="dashboard-chart-label" data-dashboard-criterion="${escapeHtml(c.id)}" role="button" tabindex="0" aria-label="Buka kriteria ${escapeHtml(c.code)}" x="${x}" y="${y}" text-anchor="middle" dominant-baseline="middle" font-size="9" fill="#64748b">${escapeHtml(c.code)}</text>`;
  });
  const pts = polarPoints(count,cx,cy,radius,sim.criterionResults.map(c => c.pct));
  const radarTargets = sim.criterionResults.map((criterion, index) => {
    const angle = -Math.PI / 2 + index * 2 * Math.PI / count;
    const pointRadius = radius * criterion.pct / 100;
    const x = cx + Math.cos(angle) * pointRadius, y = cy + Math.sin(angle) * pointRadius;
    return `<circle class="dashboard-radar-target" data-dashboard-criterion="${escapeHtml(criterion.id)}" role="button" tabindex="0" aria-label="Buka kriteria ${escapeHtml(criterion.code)}" cx="${x}" cy="${y}" r="6"/>`;
  }).join('');
  radar.innerHTML = `<svg viewBox="0 0 350 290" width="100%" height="100%" role="img" aria-label="Radar ${sim.criterionResults.length} kriteria">${grid}${axes}<polygon points="${pts}" fill="rgba(245,158,11,.25)" stroke="#f59e0b" stroke-width="2"/>${radarTargets}${labels}</svg>`;

  const bar = document.getElementById('barChart');
  const maxPoint = Math.max(...sim.criterionResults.map(c => c.max), 1);
  const barHeight = Math.max(290, 18 + sim.criterionResults.length * 38);
  bar.innerHTML = `<svg viewBox="0 0 520 ${barHeight}" width="100%" height="${barHeight}" role="img" aria-label="Poin per kriteria">
    ${sim.criterionResults.map((c,i) => {
      const y = 18 + i * 38;
      const w = c.max / maxPoint * 390;
      const pw = c.points / maxPoint * 390;
      return `<g class="dashboard-bar-target" data-dashboard-criterion="${escapeHtml(c.id)}" role="button" tabindex="0" aria-label="Buka kriteria ${escapeHtml(c.code)}"><title>Buka ${escapeHtml(c.code)} — ${escapeHtml(c.name)}</title><text x="8" y="${y+14}" font-size="10" fill="#334155">${escapeHtml(c.code)}</text><rect x="62" y="${y}" width="${w}" height="20" rx="5" fill="#e2e8f0"/><rect x="62" y="${y}" width="${pw}" height="20" rx="5" fill="#f59e0b"/><text x="${62+w+8}" y="${y+14}" font-size="9" fill="#64748b">${c.points.toFixed(1)}/${c.max.toFixed(1)}</text></g>`;
    }).join('')}</svg>`;
  bindDashboardNavigation();
}

function bindDashboardNavigation() {
  document.querySelectorAll('[data-dashboard-criterion]').forEach(target => {
    const navigate = () => openCriterionFromSidebar(target.dataset.dashboardCriterion);
    target.onclick = navigate;
    target.onkeydown = event => {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      event.preventDefault();
      navigate();
    };
  });
}

function renderCriteria() {
  const active = activeCriteria();
  document.querySelectorAll('.filter-btn').forEach(btn => btn.classList.toggle('active', btn.dataset.filter === state.activeFilter));
  const container = document.getElementById('criteriaAccordion');
  const visibleCriteria = active.map(criterion => {
    const items = criterion.indicators.filter(([, , archived]) => !archived).map(([code]) => indicators.find(indicator => indicator.critId === criterion.id && indicator.code === code)).filter(ind => {
      if (!ind) return false;
      const ev = state.evidence[ind.id] || { link: '', files: [] };
      const ver = state.verify[ind.id] || { status: 'pending' };
      if (state.activeFilter === 'no_evidence') return !ev.link && !ev.files?.length;
      if (state.activeFilter === 'pending') return ver.status === 'pending';
      if (state.activeFilter === 'revision') return ver.status === 'revision';
      if (state.activeFilter === 'verified') return ver.status === 'verified';
      return true;
    });
    return { criterion, items };
  }).filter(({ items }) => items.length);
  const activeCriterion = visibleCriteria.find(({ criterion }) => state.openCriteria[criterion.id])?.criterion.id
    || visibleCriteria[0]?.criterion.id;
  if (activeCriterion) setOpenCriterion(activeCriterion);
  container.innerHTML = visibleCriteria.map(({ criterion, items }) => {
    const open = criterion.id === activeCriterion;
    const scores = criterion.indicators.filter(([, , archived]) => !archived).map(([code]) => Number(state.scores[indicators.find(ind => ind.critId === criterion.id && ind.code === code).id] ?? 1));
    const avg = scores.reduce((a,b) => a+b,0) / scores.length;
    const max = criterion.weight * factorFor(state.jenjang);
    const points = avg / 4 * max;
    return `<article class="criterion-card ${open ? 'open' : ''}" data-criterion="${escapeHtml(criterion.id)}">
      <div class="criterion-head"><span class="criterion-toggle" aria-hidden="true">${open ? '−' : '+'}</span><span class="criterion-title"><span>${escapeHtml(criterion.code)} • Bobot ${max.toFixed(1)}</span><strong>${escapeHtml(criterion.name)}</strong></span><span class="criterion-score"><strong>${points.toFixed(2)}</strong><small>Avg ${avg.toFixed(2)}/4</small></span></div>
      <div id="criterion-content-${escapeHtml(criterion.id)}" class="criterion-content" aria-hidden="${!open}" ${open ? '' : 'inert'}><div class="criterion-content-inner"><div class="indicator-list">${items.map(ind => indicatorRow(ind)).join('')}</div></div></div>
    </article>`;
  }).join('');
  bindCriteriaEvents();
  const visibleIds = visibleCriteria.map(({ criterion }) => criterion.id);
  bindCriteriaProgression(activeCriterion, visibleIds);
}

function handleCriteriaPointerMove(event) {
  if (event.pointerType !== 'mouse' || state.activeTab !== 'criteria') return;
  const card = event.target.closest('.criterion-card');
  if (!card) return;
  const id = card.dataset.criterion;
  if (state.openCriteria[id]) return;

  const header = card.querySelector('.criterion-head');
  const initialTop = header.getBoundingClientRect().top;
  const initialScroll = window.scrollY;
  const activeCriterion = activeCriteria().find(criterion => state.openCriteria[criterion.id])?.id;
  const activeContent = document.querySelector(`[data-criterion="${activeCriterion}"] .criterion-content`);
  const duration = activeContent ? criterionTransitionDuration(activeContent) : 0;
  const visibleIds = Array.from(document.querySelectorAll('.criterion-card'), criterionCard => criterionCard.dataset.criterion);
  setOpenCriterion(id);
  saveState();
  updateOpenCriteriaUI(id, visibleIds);
  preserveCriterionHeaderPosition(header, initialTop, initialScroll, duration);
}

function renderCriteriaSidebar() {
  const container = document.getElementById('criteriaSubnav');
  const criteriaNav = document.querySelector('.nav-item[data-tab="criteria"]');
  const active = activeCriteria();
  container.innerHTML = active.map(criterion => `<button class="criteria-subnav-item" type="button" data-criterion-nav="${escapeHtml(criterion.id)}" title="${escapeHtml(criterion.name)}"><span class="criteria-subnav-code">${escapeHtml(criterion.code)}</span><span class="criteria-subnav-label">${escapeHtml(criterion.name)}</span></button>`).join('');
  criteriaNav.querySelector('.nav-label').textContent = `${active.length} Kriteria`;
  criteriaNav.onmouseenter = () => {
    if (state.activeTab !== 'criteria') switchTab('criteria');
  };
  container.querySelectorAll('[data-criterion-nav]').forEach(button => {
    const openCriterion = () => openCriterionFromSidebar(button.dataset.criterionNav);
    button.addEventListener('mouseenter', openCriterion);
    button.onclick = openCriterion;
  });
  updateCriteriaSidebarActive(activeCriteria().find(criterion => state.openCriteria[criterion.id])?.id);
}

function openCriterionFromSidebar(id) {
  clearTimeout(indicatorNavigationTimer);
  indicatorNavigationTimer = null;
  const needsRender = state.activeFilter !== 'all';
  const previousCriterion = activeCriteria().find(criterion => state.openCriteria[criterion.id])?.id;
  const activeContent = document.querySelector(`[data-criterion="${previousCriterion}"] .criterion-content`);
  const duration = !needsRender && previousCriterion !== id && activeContent
    ? criterionTransitionDuration(activeContent)
    : 0;
  state.activeFilter = 'all';
  setOpenCriterion(id);
  if (needsRender) {
    renderCriteria();
  } else {
    const visibleIds = Array.from(document.querySelectorAll('.criterion-card'), card => card.dataset.criterion);
    updateOpenCriteriaUI(id, visibleIds);
  }
  switchTab('criteria');
  const card = document.querySelector(`[data-criterion="${id}"]`);
  const scroll = () => card?.scrollIntoView({ behavior: criterionScrollBehavior(), block: 'start' });
  if (duration) setTimeout(() => requestAnimationFrame(scroll), duration + 32);
  else requestAnimationFrame(scroll);
}

function openIndicatorInCriteria(indicatorId) {
  const indicator = indicators.find(item => item.id === indicatorId);
  if (!indicator) return;
  openCriterionFromSidebar(indicator.critId);
  const content = document.querySelector(`[data-criterion="${indicator.critId}"] .criterion-content`);
  const wait = (content ? criterionTransitionDuration(content) : 0) + 60;
  indicatorNavigationTimer = setTimeout(() => {
    const row = document.querySelector(`[data-indicator="${indicator.id}"]`);
    if (!row) return;
    row.scrollIntoView({ behavior: criterionScrollBehavior(), block: 'center' });
    row.classList.add('indicator-target');
    setTimeout(() => row.classList.remove('indicator-target'), 1800);
    indicatorNavigationTimer = null;
  }, wait);
}

function updateCriteriaSidebarActive(activeCriterion) {
  document.querySelectorAll('[data-criterion-nav]').forEach(button => {
    const active = button.dataset.criterionNav === activeCriterion;
    button.classList.toggle('active', active);
    if (active) button.setAttribute('aria-current', 'page');
    else button.removeAttribute('aria-current');
  });
}

function setOpenCriterion(id) {
  userScrollIntent = false;
  clearTimeout(userScrollIntentTimer);
  state.openCriteria = Object.fromEntries(activeCriteria().map(criterion => [criterion.id, criterion.id === id]));
  updateCriteriaSidebarActive(id);
}

function updateOpenCriteriaUI(activeCriterion, visibleIds) {
  document.querySelectorAll('.criterion-card').forEach(card => {
    const open = card.dataset.criterion === activeCriterion;
    card.classList.toggle('open', open);
    card.querySelector('.criterion-toggle').textContent = open ? '−' : '+';
    const content = card.querySelector('.criterion-content');
    content.setAttribute('aria-hidden', String(!open));
    content.inert = !open;
  });
  bindCriteriaProgression(activeCriterion, visibleIds);
}

function criterionScrollBehavior() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
}

function criterionTransitionDuration(element) {
  return getComputedStyle(element).transitionDuration.split(',').reduce((duration, value) => {
    const time = value.trim();
    const milliseconds = Number.parseFloat(time) * (time.endsWith('ms') ? 1 : 1000);
    return Math.max(duration, milliseconds);
  }, 0);
}

function preserveCriterionHeaderPosition(header, initialTop, initialScroll, duration) {
  let previousTop = initialTop;
  let previousScroll = initialScroll;
  const startedAt = performance.now();

  const preservePosition = () => {
    const scroll = window.scrollY;
    const top = header.getBoundingClientRect().top;
    const expectedTop = previousTop - (scroll - previousScroll);
    const correction = top - expectedTop;
    if (Math.abs(correction) > 0.5) window.scrollBy(0, correction);

    previousTop = header.getBoundingClientRect().top;
    previousScroll = window.scrollY;
    if (performance.now() - startedAt < duration + 32) requestAnimationFrame(preservePosition);
  };

  requestAnimationFrame(preservePosition);
}

function bindCriteriaProgression(activeCriterion, visibleIds) {
  stopCriteriaProgression();
  const active = activeCriteria();
  const activeIndex = active.findIndex(criterion => criterion.id === activeCriterion);
  const nextCriterion = visibleIds.find(id => active.findIndex(criterion => criterion.id === id) > activeIndex);
  if (!activeCriterion || !nextCriterion) return;

  let previousScroll = window.scrollY;
  criteriaScrollListener = () => {
    const currentScroll = window.scrollY;
    const scrollingDown = userScrollIntent && currentScroll > previousScroll;
    previousScroll = currentScroll;
    if (!scrollingDown) return;

    const nextHeader = document.querySelector(`[data-criterion="${nextCriterion}"] .criterion-head`);
    const boundary = document.querySelector('.topbar')?.getBoundingClientRect().bottom ?? 0;
    const headerTop = nextHeader?.getBoundingClientRect().top;
    if (!nextHeader || headerTop > boundary) return;

    const initialScroll = window.scrollY;
    const activeContent = document.querySelector(`[data-criterion="${activeCriterion}"] .criterion-content`);
    const duration = activeContent ? criterionTransitionDuration(activeContent) : 0;
    window.removeEventListener('scroll', criteriaScrollListener);
    criteriaScrollListener = null;
    userScrollIntent = false;
    clearTimeout(userScrollIntentTimer);
    setOpenCriterion(nextCriterion);
    saveState();
    updateOpenCriteriaUI(nextCriterion, visibleIds);
    preserveCriterionHeaderPosition(nextHeader, headerTop, initialScroll, duration);
  };
  window.addEventListener('scroll', criteriaScrollListener, { passive: true });
}

function stopCriteriaProgression() {
  if (criteriaScrollListener) window.removeEventListener('scroll', criteriaScrollListener);
  criteriaScrollListener = null;
  userScrollIntent = false;
  clearTimeout(userScrollIntentTimer);
}

function markUserScrollIntent(event) {
  if (event.type === 'keydown') {
    const scrollKeys = ['ArrowDown', 'PageDown', 'End', ' '];
    const target = event.target;
    if (!scrollKeys.includes(event.key) || target instanceof HTMLElement && target.matches('input, textarea, select, button, [contenteditable="true"]')) return;
  }
  userScrollIntent = true;
  clearTimeout(userScrollIntentTimer);
  userScrollIntentTimer = setTimeout(() => { userScrollIntent = false; }, 250);
}

function indicatorRow(ind) {
  const ev = state.evidence[ind.id] || { link: '', files: [] };
  const ver = state.verify[ind.id] || { status: 'pending', note: '' };
  const score = Number(state.scores[ind.id] ?? 1);
  const scoreGuide = scoreGuides[Math.max(0, Math.min(scoreGuides.length - 1, Math.round(score) - 1))];
  const code = escapeHtml(ind.code);
  const title = escapeHtml(ind.title);
  const critName = escapeHtml(ind.critName);
  const scoreOptions = scoreGuides.map(guide => `<button class="score-option ${score === guide.value ? 'selected' : ''}" type="button" data-score-choice="${escapeHtml(ind.id)}" data-score-value="${guide.value}" data-score-tooltip-title="Nilai ${guide.value} — ${guide.label}" data-score-tooltip-description="${escapeHtml(guide.description)}" aria-pressed="${score === guide.value}" aria-label="Nilai ${guide.value}: ${guide.label}. ${guide.description}" ${canEditScore() ? '' : 'disabled'}>${guide.value}</button>`).join('');
  const files = visibleEvidenceFiles(ev.files).map((file, index) => {
    const removeButton = canDeleteEvidence(file)
      ? cloudMode
        ? `<button class="file-delete" type="button" data-delete-evidence="${escapeHtml(file.id)}" aria-label="Hapus ${escapeHtml(file.name)}" title="Hapus file">&times;</button>`
        : `<button class="file-delete" type="button" data-delete-local-evidence="${escapeHtml(ind.id)}" data-file="${index}" aria-label="Hapus ${escapeHtml(file.name)}" title="Hapus file">&times;</button>`
      : '';
    return `<span class="file-entry"><button class="file-chip" type="button" data-preview="${escapeHtml(ind.id)}" data-file="${index}" title="Pratinjau ${escapeHtml(file.name)}">${escapeHtml(file.name)}</button>${removeButton}</span>`;
  }).join('');
  return `<div class="indicator-row" data-indicator="${ind.id}">
    <div class="indicator-name"><strong>${code} — ${title}</strong><small>${critName}</small></div>
    <div class="score-control"><div class="score-options" role="group" aria-label="Pilih nilai untuk ${code}">${scoreOptions}</div><div class="score-description" aria-live="polite"><strong>${Number.isInteger(score) ? `Nilai ${score} — ${scoreGuide.label}` : `Nilai ${score.toFixed(2)} • Panduan level ${scoreGuide.value} — ${scoreGuide.label}`}</strong><span>${scoreGuide.description}</span></div><label class="score-precision"><input data-score="${escapeHtml(ind.id)}" aria-label="Nilai rinci ${code}" type="number" min="1" max="4" step=".01" value="${score.toFixed(2)}" ${canEditScore() ? '' : 'disabled'}><span>/ 4.00</span></label></div>
    <div class="evidence-control"><input data-link="${escapeHtml(ind.id)}" type="url" placeholder="https://tautan-bukti" value="${escapeHtml(ev.link)}" ${canEdit() ? '' : 'disabled'}><div class="file-actions"><input data-file-input="${escapeHtml(ind.id)}" type="file" ${canEdit() ? '' : 'disabled'}>${files}</div></div>
    <div class="verify-control"><span class="status-badge ${ver.status}">${ver.status === 'verified' ? 'Terverifikasi' : ver.status === 'revision' ? 'Perlu Revisi' : 'Menunggu'}</span><select data-ver-status="${escapeHtml(ind.id)}" ${canVerify() ? '' : 'disabled'}><option value="pending" ${ver.status==='pending'?'selected':''}>Menunggu</option><option value="verified" ${ver.status==='verified'?'selected':''}>Terverifikasi</option><option value="revision" ${ver.status==='revision'?'selected':''}>Perlu Revisi</option></select><input data-ver-note="${escapeHtml(ind.id)}" placeholder="Catatan auditor" value="${escapeHtml(ver.note)}" ${canVerify() ? '' : 'disabled'}></div>
  </div>`;
}

function bindCriteriaEvents() {
  document.querySelectorAll('[data-score-choice]').forEach(button => {
    button.addEventListener('mouseenter', () => showScoreTooltip(button));
    button.addEventListener('mouseleave', () => {
      if (document.activeElement !== button) hideScoreTooltip(button);
    });
    button.addEventListener('focus', () => showScoreTooltip(button));
    button.addEventListener('blur', () => {
      if (!button.matches(':hover')) hideScoreTooltip(button);
    });
    button.onclick = () => {
      hideScoreTooltip(button);
      setIndicatorScore(button.dataset.scoreChoice, Number(button.dataset.scoreValue));
    };
  });
  document.querySelectorAll('[data-score]').forEach(inp => inp.onchange = () => {
    const value = Math.max(1, Math.min(4, Number(inp.value) || 1));
    setIndicatorScore(inp.dataset.score, value);
  });
  document.querySelectorAll('[data-link]').forEach(inp => inp.onchange = () => {
    const id = inp.dataset.link; state.evidence[id] = state.evidence[id] || { link:'', files:[] }; state.evidence[id].link = inp.value.trim(); saveState(); renderDashboard(); renderGap();
  });
  document.querySelectorAll('[data-file-input]').forEach(inp => inp.onchange = () => {
    const file = inp.files[0];
    if (file) void uploadEvidenceFile(inp.dataset.fileInput, file, inp);
  });
  document.querySelectorAll('[data-ver-status]').forEach(sel => sel.onchange = () => {
    const id = sel.dataset.verStatus; state.verify[id] = state.verify[id] || { status:'pending', note:'' }; state.verify[id].status = sel.value; saveState(); renderCriteria(); renderDashboard(); renderGap();
  });
  document.querySelectorAll('[data-ver-note]').forEach(inp => inp.onchange = () => {
    const id = inp.dataset.verNote; state.verify[id] = state.verify[id] || { status:'pending', note:'' }; state.verify[id].note = inp.value; saveState(); renderGap();
  });
  document.querySelectorAll('[data-preview]').forEach(btn => btn.onclick = () => previewFile(btn.dataset.preview, Number(btn.dataset.file)));
  document.querySelectorAll('[data-delete-evidence]').forEach(btn => btn.onclick = () => void deleteCloudEvidenceFile(btn.dataset.deleteEvidence));
  document.querySelectorAll('[data-delete-local-evidence]').forEach(btn => btn.onclick = () => deleteLocalEvidenceFile(btn.dataset.deleteLocalEvidence, Number(btn.dataset.file)));
}

async function uploadEvidenceFile(indicatorId, file, input) {
  try {
    if (file.size > MAX_EVIDENCE_FILE_SIZE) throw new Error('Ukuran file maksimal 50 MB.');
    const requirement = requirements.find(item => `r_${item.part}_${item.num}` === indicatorId);
    const evidence = requirement
      ? (state.requirementEvidence[indicatorId] || (state.requirementEvidence[indicatorId] = { link: '', files: [] }))
      : (state.evidence[indicatorId] || (state.evidence[indicatorId] = { link: '', files: [] }));
    if (cloudMode) {
      if (!supabaseClient || !currentUser) throw new Error('Koneksi Supabase belum siap. Periksa konfigurasi dan sesi login.');
      const indicator = indicators.find(item => item.id === indicatorId);
      if (!requirement && !indicator) throw new Error('Indikator tujuan file tidak ditemukan.');
      const criterion = indicator && criteria.find(item => item.id === indicator.critId);
      const objectPath = `${currentUser.id}/${crypto.randomUUID()}`;
      const { error: uploadError } = await supabaseClient.storage
        .from(EVIDENCE_BUCKET)
        .upload(objectPath, file, { contentType: file.type || 'application/octet-stream', upsert: false });
      if (uploadError) throw new Error(`Unggah ke penyimpanan gagal: ${uploadError.message}`);

      const { data: row, error: recordError } = await supabaseClient.from('evidence_files').insert({
        indicator_id: indicatorId,
        indicator_code: requirement ? `Syarat ${requirement.part}.${requirement.num}` : indicator.code,
        indicator_title: requirement?.title || indicator.title,
        criterion_code: requirement ? 'SP' : criterion?.code || '',
        criterion_name: requirement ? 'Syarat Perlu' : criterion?.name || '',
        owner_id: currentUser.id,
        object_path: objectPath,
        file_name: file.name,
        mime_type: file.type || 'application/octet-stream',
        file_size: file.size
      }).select('*').single();
      if (recordError) {
        const { error: cleanupError } = await supabaseClient.storage.from(EVIDENCE_BUCKET).remove([objectPath]);
        throw new Error(cleanupError
          ? `Metadata gagal disimpan (${recordError.message}) dan file sementara gagal dibersihkan (${cleanupError.message}).`
          : `Metadata gagal disimpan; file yang baru diunggah sudah dibersihkan. ${recordError.message}`);
      }

      const remoteFile = mapRemoteEvidence(row);
      remoteEvidenceFiles.unshift(remoteFile);
      evidence.files.push(remoteFile);
    } else {
      const dataUrl = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(reader.error || new Error('Berkas tidak dapat dibaca.'));
        reader.readAsDataURL(file);
      });
      evidence.files.push({ name: file.name, type: file.type, dataUrl });
    }

    if (!cloudMode) saveState();
    renderAll();
    showToast(`Bukti "${file.name}" berhasil diunggah.`);
  } catch (error) {
    showToast(error instanceof Error ? error.message : 'File gagal diunggah.');
  } finally {
    input.value = '';
  }
}

function setIndicatorScore(indicatorId, value) {
  if (!canEditScore()) return;
  hideScoreTooltip();
  const score = Math.max(1, Math.min(4, Number(value) || 1));
  state.scores[indicatorId] = score;
  saveState();
  renderDashboard();
  renderCriteria();
  renderGap();
}

function showScoreTooltip(button) {
  hideScoreTooltip();
  const tooltip = document.createElement('div');
  tooltip.className = 'score-tooltip';
  tooltip.id = 'active-score-tooltip';
  tooltip.setAttribute('role', 'tooltip');
  const title = document.createElement('strong');
  title.textContent = button.dataset.scoreTooltipTitle;
  const description = document.createElement('span');
  description.textContent = button.dataset.scoreTooltipDescription;
  tooltip.append(title, description);
  document.body.append(tooltip);
  button.setAttribute('aria-describedby', tooltip.id);

  const buttonRect = button.getBoundingClientRect();
  const tooltipRect = tooltip.getBoundingClientRect();
  const left = Math.max(12, Math.min(buttonRect.left + buttonRect.width / 2 - tooltipRect.width / 2, innerWidth - tooltipRect.width - 12));
  const top = buttonRect.bottom + tooltipRect.height + 12 <= innerHeight
    ? buttonRect.bottom + 8
    : Math.max(12, buttonRect.top - tooltipRect.height - 8);
  tooltip.style.left = `${left}px`;
  tooltip.style.top = `${top}px`;
  activeScoreTooltip = { button, element: tooltip };
}

function hideScoreTooltip(button) {
  if (!activeScoreTooltip || button && activeScoreTooltip.button !== button) return;
  activeScoreTooltip.button.removeAttribute('aria-describedby');
  activeScoreTooltip.element.remove();
  activeScoreTooltip = null;
}

async function previewFile(indId, fileReference) {
  const file = typeof fileReference === 'number'
    ? visibleEvidenceFiles(evidenceFilesFor(indId))[fileReference]
    : fileReference;
  const ind = indicators.find(i => i.id === indId) || (file ? {
    code: file.indicatorCode || indId,
    title: file.indicatorTitle || ''
  } : null);
  if (!file || !ind) return;
  document.getElementById('previewTitle').textContent = `${ind.code} — ${file.name}`;
  const body = document.getElementById('previewBody');
  body.replaceChildren();
  let previewUrl, downloadUrl;
  try {
    [previewUrl, downloadUrl] = await Promise.all([
      getEvidenceUrl(file),
      getEvidenceUrl(file, true)
    ]);
  } catch (error) {
    showToast(error instanceof Error ? error.message : 'File gagal dibuka.');
    return;
  }
  const tools = document.createElement('div');
  tools.className = 'preview-tools';
  const download = document.createElement('a');
  download.className = 'secondary-btn';
  download.href = downloadUrl;
  download.download = file.name;
  download.rel = 'noopener';
  download.textContent = 'Unduh berkas';
  tools.append(download);
  const stage = document.createElement('div');
  stage.className = 'preview-stage';
  body.append(tools, stage);

  const type = file.type || '';
  const extension = file.name.split('.').pop()?.toLowerCase();
  const isText = type.startsWith('text/') || ['csv', 'json', 'log', 'md', 'xml'].includes(extension);
  if (type.startsWith('image/')) {
    const image = document.createElement('img');
    image.src = previewUrl;
    image.alt = file.name;
    stage.append(image);
  } else if (type === 'application/pdf' || extension === 'pdf') {
    const frame = document.createElement('iframe');
    frame.src = previewUrl;
    frame.title = `Pratinjau ${file.name}`;
    stage.append(frame);
  } else if (type.startsWith('audio/')) {
    const audio = document.createElement('audio');
    audio.controls = true;
    audio.src = previewUrl;
    stage.append(audio);
  } else if (type.startsWith('video/')) {
    const video = document.createElement('video');
    video.controls = true;
    video.src = previewUrl;
    stage.append(video);
  } else if (isText) {
    try {
      const response = await fetch(previewUrl);
      if (!response.ok) throw new Error(`Gagal membaca berkas (${response.status}).`);
      const preview = document.createElement('pre');
      preview.className = 'text-preview';
      preview.textContent = await response.text();
      stage.append(preview);
    } catch (error) {
      stage.textContent = error instanceof Error ? error.message : 'Berkas tidak dapat dibaca.';
      showToast('Berkas tidak dapat ditampilkan. Silakan unduh untuk membukanya.');
    }
  } else {
    const message = document.createElement('div');
    message.className = 'preview-placeholder';
    const content = document.createElement('div');
    const name = document.createElement('strong');
    name.textContent = file.name;
    const description = document.createElement('p');
    description.textContent = 'Pratinjau langsung belum tersedia untuk tipe berkas ini. Unduh berkas untuk membukanya.';
    content.append(name, description);
    message.append(content);
    stage.append(message);
  }
  document.getElementById('previewModal').showModal();
}

function renderRequirements() {
  const container = document.getElementById('requirementsList');
  container.innerHTML = ['A','B'].map(part => {
    const items = requirements.filter(r => r.part === part);
    return `<section class="requirement-section" data-requirement-part="${part}"><h3>Bagian ${part} — ${part === 'A' ? 'Wajib Lulus' : 'Unggul'}</h3>${items.map(r => requirementRow(r)).join('')}</section>`;
  }).join('');
  document.querySelectorAll('[data-req]').forEach(inp => inp.onchange = () => {
    state.requirements[inp.dataset.req] = inp.checked; saveState(); renderDashboard(); renderGap();
  });
  document.querySelectorAll('[data-req-link]').forEach(inp => inp.onchange = () => {
    state.requirementEvidence[inp.dataset.reqLink] = state.requirementEvidence[inp.dataset.reqLink] || { link:'', file:'' }; state.requirementEvidence[inp.dataset.reqLink].link = inp.value;
    saveState();
  });
  document.querySelectorAll('[data-req-file-input]').forEach(inp => inp.onchange = () => {
    const file = inp.files[0];
    if (file) void uploadEvidenceFile(inp.dataset.reqFileInput, file, inp);
  });
  document.querySelectorAll('[data-req-preview]').forEach(button => {
    button.onclick = () => void previewFile(button.dataset.reqPreview, Number(button.dataset.file));
  });
  document.querySelectorAll('[data-req-delete-evidence]').forEach(button => {
    button.onclick = () => void deleteCloudEvidenceFile(button.dataset.reqDeleteEvidence);
  });
  document.querySelectorAll('[data-req-delete-local-evidence]').forEach(button => {
    button.onclick = () => deleteLocalEvidenceFile(button.dataset.reqDeleteLocalEvidence, Number(button.dataset.file));
  });
  document.querySelectorAll('[data-req-toggle]').forEach(btn => btn.onclick = () => {
    const key = btn.dataset.reqToggle; state.openRequirements[key] = !state.openRequirements[key]; renderRequirements();
  });
}

function requirementRow(r) {
  const key = `r_${r.part}_${r.num}`, checked = !!state.requirements[key], open = !!state.openRequirements[key];
  const ev = state.requirementEvidence[key] || { link:'', files:[] };
  const files = visibleEvidenceFiles(ev.files).map((file, index) => {
    const removeButton = canDeleteEvidence(file)
      ? cloudMode
        ? `<button class="file-delete" type="button" data-req-delete-evidence="${escapeHtml(file.id)}" aria-label="Hapus ${escapeHtml(file.name)}" title="Hapus file">&times;</button>`
        : `<button class="file-delete" type="button" data-req-delete-local-evidence="${key}" data-file="${index}" aria-label="Hapus ${escapeHtml(file.name)}" title="Hapus file">&times;</button>`
      : '';
    return `<span class="file-entry"><button class="file-chip" type="button" data-req-preview="${key}" data-file="${index}" title="Pratinjau ${escapeHtml(file.name)}">${escapeHtml(file.name)}</button>${removeButton}</span>`;
  }).join('');
  return `<div class="requirement-item"><div class="req-head"><input data-req="${key}" type="checkbox" ${checked ? 'checked' : ''} ${canEdit() ? '' : 'disabled'}><button data-req-toggle="${key}" type="button" style="border:0;background:transparent;text-align:left;color:inherit;padding:0"><strong>#${r.num} ${r.title}</strong></button><span>${checked ? 'Terpenuhi' : 'Belum'}</span></div>${open ? `<div class="req-detail"><small class="req-description">${escapeHtml(r.detail)}</small><label class="req-link-field">Tautan bukti<input data-req-link="${key}" type="url" placeholder="https://tautan-bukti" value="${escapeHtml(ev.link)}" ${canEdit() ? '' : 'disabled'}></label><div class="req-file-field"><label>Unggah file bukti<input data-req-file-input="${key}" type="file" ${canEdit() ? '' : 'disabled'}></label><div class="file-actions">${files}</div></div></div>` : ''}</div>`;
}

function renderGap() {
  const sim = compute();
  const alerts = document.getElementById('gapAlerts');
  alerts.innerHTML = `${sim.metA < 3 ? `<div class="alert rose"><strong>Prioritas Mutlak (Bagian A)</strong><br>${3 - sim.metA} syarat wajib belum terpenuhi.</div>` : ''}${sim.metB < 8 ? `<div class="alert amber"><strong>Penahan Unggul (Bagian B)</strong><br>${8 - sim.metB} syarat unggul belum lengkap.</div>` : ''}`;
  document.getElementById('noEvidenceCount').textContent = `${sim.noEvidence.length} Butir`;
  document.getElementById('noEvidenceList').innerHTML = sim.noEvidence.length ? sim.noEvidence.map(i => `<button class="gap-list-item" type="button" data-open-indicator="${escapeHtml(i.id)}"><strong>${escapeHtml(i.code)}</strong> ${escapeHtml(i.title)}</button>`).join('') : '<div class="gap-list-item" style="border-color:#a7f3d0;background:#ecfdf5">Semua butir memiliki bukti.</div>';
  document.getElementById('revisionCount').textContent = `${sim.revisions.length} Butir`;
  document.getElementById('revisionList').innerHTML = sim.revisions.length ? sim.revisions.map(i => `<button class="gap-list-item revision" type="button" data-open-indicator="${escapeHtml(i.id)}"><strong>${escapeHtml(i.code)}</strong> ${escapeHtml(i.title)}<br><small>${escapeHtml(i.note || 'Perlu revisi dokumen.')}</small></button>`).join('') : '<div class="gap-list-item" style="border-color:#a7f3d0;background:#ecfdf5">Tidak ada revisi.</div>';
  document.getElementById('gapTable').innerHTML = sim.gaps.length ? sim.gaps.slice(0,15).map(g => `<tr><td><button class="gap-open-indicator" type="button" data-open-indicator="${escapeHtml(g.id)}"><strong>${escapeHtml(g.code)}</strong> ${escapeHtml(g.title)}</button></td><td>${escapeHtml(g.critCode)}</td><td><strong>${g.score.toFixed(2)}</strong></td><td>+${g.potential.toFixed(2)}</td><td><span class="status-badge ${g.status}">${g.status}</span></td></tr>`).join('') : '<tr><td colspan="5">Tidak ada butir dengan skor di bawah 4.</td></tr>';
  document.querySelectorAll('[data-open-indicator]').forEach(button => button.onclick = () => openIndicatorInCriteria(button.dataset.openIndicator));
}

function renderCriteriaAdmin() {
  const container = document.getElementById('adminCriteriaList');
  if (!container || !isAdmin()) return;
  container.innerHTML = criteria.map(criterion => {
    const activeIndicators = criterion.indicators.filter(([, , archived]) => !archived);
    const indicatorRows = criterion.indicators.map(([code, title, archived], index) => `
      <div class="admin-indicator-row ${archived ? 'archived' : ''}">
        <div><strong>${escapeHtml(code)}</strong><span>${escapeHtml(title)}</span>${archived ? '<em>Diarsipkan</em>' : ''}</div>
        <div class="admin-row-actions"><button type="button" data-edit-indicator="${criterion.id}" data-indicator-index="${index}">Edit</button><button type="button" class="${archived ? '' : 'danger'}" data-toggle-indicator="${criterion.id}" data-indicator-index="${index}">${archived ? 'Pulihkan' : 'Arsipkan'}</button></div>
      </div>`).join('');
    return `<article class="panel admin-criterion ${criterion.archived ? 'archived' : ''}">
      <div class="admin-criterion-head"><div><strong>${escapeHtml(criterion.code)} — ${escapeHtml(criterion.name)}</strong><span>Bobot ${Number(criterion.weight).toFixed(2)} • ${activeIndicators.length} indikator aktif${criterion.archived ? ' • Diarsipkan' : ''}</span></div><div class="admin-row-actions"><button type="button" data-add-indicator="${criterion.id}" ${criterion.archived ? 'disabled' : ''}>+ Indikator</button><button type="button" data-edit-criterion="${criterion.id}">Edit</button><button type="button" class="${criterion.archived ? '' : 'danger'}" data-toggle-criterion="${criterion.id}">${criterion.archived ? 'Pulihkan' : 'Arsipkan'}</button></div></div>
      <div class="admin-indicator-list">${indicatorRows || '<p class="empty-state">Belum ada indikator.</p>'}</div>
    </article>`;
  }).join('');
  document.getElementById('addCriterionBtn').onclick = () => openCriterionModal();
  container.querySelectorAll('[data-edit-criterion]').forEach(button => button.onclick = () => openCriterionModal(criteria.find(criterion => criterion.id === button.dataset.editCriterion)));
  container.querySelectorAll('[data-toggle-criterion]').forEach(button => button.onclick = () => toggleCriterionArchive(button.dataset.toggleCriterion));
  container.querySelectorAll('[data-add-indicator]').forEach(button => button.onclick = () => openIndicatorModal(button.dataset.addIndicator));
  container.querySelectorAll('[data-edit-indicator]').forEach(button => button.onclick = () => openIndicatorModal(button.dataset.editIndicator, Number(button.dataset.indicatorIndex)));
  container.querySelectorAll('[data-toggle-indicator]').forEach(button => button.onclick = () => toggleIndicatorArchive(button.dataset.toggleIndicator, Number(button.dataset.indicatorIndex)));
}

function openCriterionModal(criterion) {
  document.getElementById('criterionModalTitle').textContent = criterion ? 'Edit Kriteria' : 'Tambah Kriteria';
  document.getElementById('editCriterionId').value = criterion?.id || '';
  document.getElementById('criterionCode').value = criterion?.code || '';
  document.getElementById('criterionName').value = criterion?.name || '';
  document.getElementById('criterionShort').value = criterion?.short || '';
  document.getElementById('criterionWeight').value = criterion?.weight ?? '';
  document.getElementById('initialIndicatorFields').classList.toggle('hidden', !!criterion);
  document.getElementById('initialIndicatorCode').required = !criterion;
  document.getElementById('initialIndicatorTitle').required = !criterion;
  document.getElementById('initialIndicatorCode').value = '';
  document.getElementById('initialIndicatorTitle').value = '';
  document.getElementById('criterionModal').showModal();
}

function saveCriterionFromForm(event) {
  event.preventDefault();
  if (!isAdmin()) return;
  const id = document.getElementById('editCriterionId').value;
  const code = document.getElementById('criterionCode').value.trim();
  const name = document.getElementById('criterionName').value.trim();
  const short = document.getElementById('criterionShort').value.trim();
  const weight = Number(document.getElementById('criterionWeight').value);
  const criterion = id ? criteria.find(item => item.id === id) : null;
  if (!code || !name || !short || !Number.isFinite(weight) || weight <= 0) {
    showToast('Lengkapi kode, nama, nama singkat, dan bobot kriteria yang valid.');
    return;
  }
  if (activeCriteria().some(item => item.id !== id && item.code.toLowerCase() === code.toLowerCase())) {
    showToast('Kode kriteria aktif sudah digunakan.');
    return;
  }
  if (criterion) {
    Object.assign(criterion, { code, name, short, weight });
  } else {
    const indicatorCode = document.getElementById('initialIndicatorCode').value.trim();
    const indicatorTitle = document.getElementById('initialIndicatorTitle').value.trim();
    if (!indicatorCode || !indicatorTitle || indicators.some(indicator => indicator.code.toLowerCase() === indicatorCode.toLowerCase())) {
      showToast('Kode dan nama indikator awal wajib diisi; kode harus unik.');
      return;
    }
    const criterionId = createConfigId('c');
    criteria.push({
      id: criterionId,
      code,
      name,
      short,
      weight,
      archived: false,
      indicators: [[indicatorCode, indicatorTitle, false, createConfigId('i')]]
    });
  }
  document.getElementById('criterionModal').close();
  saveCriteriaChanges();
  showToast(criterion ? 'Kriteria diperbarui.' : 'Kriteria berhasil ditambahkan.');
}

function openIndicatorModal(criterionId, indicatorIndex = null) {
  const criterion = criteria.find(item => item.id === criterionId);
  if (!isAdmin() || !criterion || criterion.archived) return;
  const indicator = indicatorIndex === null ? null : criterion.indicators[indicatorIndex];
  document.getElementById('indicatorModalTitle').textContent = indicator ? 'Edit Indikator' : `Tambah Indikator — ${criterion.code}`;
  document.getElementById('indicatorCriterionId').value = criterionId;
  document.getElementById('editIndicatorIndex').value = indicatorIndex ?? '';
  document.getElementById('indicatorCode').value = indicator?.[0] || '';
  document.getElementById('indicatorTitle').value = indicator?.[1] || '';
  document.getElementById('indicatorModal').showModal();
}

function saveIndicatorFromForm(event) {
  event.preventDefault();
  if (!isAdmin()) return;
  const criterion = criteria.find(item => item.id === document.getElementById('indicatorCriterionId').value);
  const indexValue = document.getElementById('editIndicatorIndex').value;
  const index = indexValue === '' ? -1 : Number(indexValue);
  const code = document.getElementById('indicatorCode').value.trim();
  const title = document.getElementById('indicatorTitle').value.trim();
  if (!criterion || criterion.archived || !code || !title) return;
  const existing = index < 0 ? null : criterion.indicators[index];
  const id = existing?.[3];
  if (indicators.some(indicator => indicator.id !== id && indicator.code.toLowerCase() === code.toLowerCase())) {
    showToast('Kode indikator aktif sudah digunakan.');
    return;
  }
  const item = [code, title, existing?.[2] || false, id || createConfigId('i')];
  if (index < 0) criterion.indicators.push(item);
  else criterion.indicators[index] = item;
  document.getElementById('indicatorModal').close();
  saveCriteriaChanges();
  showToast(existing ? 'Indikator diperbarui.' : 'Indikator berhasil ditambahkan.');
}

function toggleCriterionArchive(id) {
  if (!isAdmin()) return;
  const criterion = criteria.find(item => item.id === id);
  if (!criterion) return;
  if (!criterion.archived && activeCriteria().length <= 1) {
    showToast('Setidaknya satu kriteria harus tetap aktif.');
    return;
  }
  if (criterion.archived && activeCriteria().some(item => item.code.toLowerCase() === criterion.code.toLowerCase())) {
    showToast('Kode kriteria sudah digunakan oleh kriteria aktif.');
    return;
  }
  criterion.archived = !criterion.archived;
  saveCriteriaChanges();
}

function toggleIndicatorArchive(criterionId, index) {
  if (!isAdmin()) return;
  const criterion = criteria.find(item => item.id === criterionId);
  const item = criterion?.indicators[index];
  if (!criterion || !item) return;
  if (!item[2] && criterion.indicators.filter(([, , archived]) => !archived).length <= 1) {
    showToast('Setidaknya satu indikator harus tetap aktif pada kriteria ini.');
    return;
  }
  if (item[2] && indicators.some(indicator => indicator.code.toLowerCase() === item[0].toLowerCase())) {
    showToast('Kode indikator sudah digunakan.');
    return;
  }
  item[2] = !item[2];
  saveCriteriaChanges();
}

function saveCriteriaChanges() {
  saveCriteriaConfig();
  state.openCriteria = normalizeOpenCriteria(state.openCriteria);
  saveState();
  updateProfile();
  renderAll();
}

function renderUsers() {
  if (!isAdmin()) return;
  if (cloudMode && !cloudUsersLoaded) {
    void refreshCloudUsers();
    return;
  }
  const search = (document.getElementById('userSearch').value || '').toLowerCase();
  const role = document.getElementById('roleFilter').value;
  const status = document.getElementById('statusFilter').value;
  const filtered = users.filter(u => (!search || `${u.name} ${u.email}`.toLowerCase().includes(search)) && (!role || u.role === role) && (!status || u.status === status));
  document.getElementById('usersTable').innerHTML = filtered.map(u => `<tr><td><strong>${escapeHtml(u.name)}</strong><br><small>${escapeHtml(u.email)}</small></td><td>${escapeHtml(u.unit)}</td><td>${u.role}</td><td><span class="status-badge ${u.status==='aktif'?'verified':'revision'}">${u.status}</span></td><td><div class="table-action"><button type="button" data-edit-user="${u.id}">Edit</button><button class="danger" type="button" data-delete-user="${u.id}">Hapus</button></div></td></tr>`).join('');
  document.querySelectorAll('[data-edit-user]').forEach(btn => btn.onclick = () => openUserModal(users.find(u => String(u.id) === btn.dataset.editUser)));
  document.querySelectorAll('[data-delete-user]').forEach(btn => btn.onclick = () => deleteUser(btn.dataset.deleteUser));
}

function openUserModal(user) {
  document.getElementById('userModalTitle').textContent = user ? 'Edit User' : 'Tambah User';
  document.getElementById('editUserId').value = user?.id || '';
  document.getElementById('userName').value = user?.name || '';
  document.getElementById('userEmail').value = user?.email || '';
  document.getElementById('userUnit').value = user?.unit || '';
  document.getElementById('userRole').value = user?.role || 'prodi';
  document.getElementById('userStatus').value = user?.status || 'aktif';
  const passwordInput = document.getElementById('userPassword');
  passwordInput.value = '';
  passwordInput.required = cloudMode && !user;
  passwordInput.minLength = cloudMode ? 8 : 0;
  document.getElementById('userModal').showModal();
}

async function saveCloudUser() {
  const id = document.getElementById('editUserId').value;
  const name = document.getElementById('userName').value.trim();
  const email = document.getElementById('userEmail').value.trim().toLowerCase();
  const password = document.getElementById('userPassword').value;
  const payload = {
    action: id ? 'update' : 'create',
    name,
    email,
    unit: document.getElementById('userUnit').value.trim(),
    role: document.getElementById('userRole').value,
    status: document.getElementById('userStatus').value
  };
  if (id) payload.id = id;
  if (password) payload.password = password;
  if ((!id || password) && password.length < 8) {
    showToast('Password minimal 8 karakter.');
    return;
  }
  try {
    await callAdminUsers(payload);
    cloudUsersLoaded = false;
    document.getElementById('userModal').close();
    if (await refreshCloudUsers()) {
      showToast(id ? 'User berhasil diperbarui.' : 'User berhasil ditambahkan.');
    } else {
      showToast('Perubahan user tersimpan, tetapi daftar gagal dimuat ulang.');
    }
  } catch (error) {
    showToast(error instanceof Error ? error.message : 'User gagal disimpan.');
  }
}

function deleteUser(id) {
  const user = users.find(item => String(item.id) === String(id));
  if (!user || !confirm(`Hapus user ${user.name}?`)) return;
  if (cloudMode) {
    void callAdminUsers({ action: 'delete', id: String(id) }).then(async () => {
      cloudUsersLoaded = false;
      if (await refreshCloudUsers()) showToast('User berhasil dihapus.');
    }).catch(error => showToast(error instanceof Error ? error.message : 'User gagal dihapus.'));
    return;
  }
  users = users.filter(item => String(item.id) !== String(id)); saveUsers(); renderUsers(); showToast('User berhasil dihapus');
}

function showToast(text) {
  document.getElementById('toastText').textContent = text;
  document.getElementById('toast').classList.remove('hidden');
  clearTimeout(showToast.timer); showToast.timer = setTimeout(() => document.getElementById('toast').classList.add('hidden'), 3500);
}

function exportCsv() {
  const rows = [['Aplikasi','LAM Teknik Simulator'],['Program Studi',state.prodi],['Perguruan Tinggi',state.pt],['Jenjang',state.jenjang],['Status Pengajuan',state.submission.status],[],['Kode','Indikator','Skor','Tautan Bukti','Status','Catatan']];
  indicators.forEach(ind => {
    const ev = state.evidence[ind.id] || { link:'', files:[] };
    const ver = state.verify[ind.id] || { status:'pending', note:'' };
    rows.push([ind.code,ind.title,Number(state.scores[ind.id]).toFixed(2),ev.link,ver.status,ver.note]);
  });
  const csv = rows.map(row => row.map(v => `"${String(v ?? '').replace(/"/g,'""')}"`).join(',')).join('\n');
  const link = document.createElement('a'); link.href = URL.createObjectURL(new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8'})); link.download='lam_teknik_simulator.csv'; link.click(); URL.revokeObjectURL(link.href);
  showToast('File CSV berhasil diekspor.');
}

document.addEventListener('DOMContentLoaded', () => {
  window.addEventListener('wheel', markUserScrollIntent, { passive: true });
  window.addEventListener('touchmove', markUserScrollIntent, { passive: true });
  window.addEventListener('keydown', markUserScrollIntent);
  document.addEventListener('pointermove', handleCriteriaPointerMove);
  renderCriteriaSidebar();
  if (cloudMode) {
    document.getElementById('demoSection').classList.add('hidden');
    document.querySelector('.login-head p').textContent = 'Gunakan akun yang disiapkan Super Admin.';
    if (!supabaseClient) showLoginError(cloudInitError || 'Koneksi Supabase tidak siap.');
    else void restoreCloudSession();
  } else {
    document.getElementById('storageModeNotice').textContent = 'Mode demo lokal aktif. File hanya tersimpan di browser ini sampai Supabase dikonfigurasi untuk hosting publik.';
    document.getElementById('storageModeNotice').classList.remove('hidden');
    try { const session = JSON.parse(localStorage.getItem(STORAGE.session) || sessionStorage.getItem(STORAGE.session)); if (session) currentUser = users.find(u => u.id === session.id) || session; } catch {}
    if (currentUser) enterApp();
  }

  document.querySelectorAll('.demo-card').forEach(btn => btn.onclick = () => {
    if (cloudMode) return;
    const user = users.find(u => u.role === btn.dataset.role);
    document.getElementById('loginEmail').value = user.email;
    document.getElementById('loginPassword').value = user.pass;
  });
  document.getElementById('togglePassword').onclick = () => {
    const input = document.getElementById('loginPassword'), show = input.type === 'password'; input.type = show ? 'text' : 'password'; document.getElementById('togglePassword').textContent = show ? 'Sembunyikan' : 'Tampilkan';
  };
  document.getElementById('loginForm').onsubmit = async e => {
    e.preventDefault();
    const email = document.getElementById('loginEmail').value.trim().toLowerCase(), pass = document.getElementById('loginPassword').value;
    if (cloudMode) {
      if (!supabaseClient) {
        showLoginError(cloudInitError || 'Koneksi Supabase tidak siap.');
        return;
      }
      try {
        const { data, error } = await supabaseClient.auth.signInWithPassword({ email, password: pass });
        if (error || !data.session) {
          showLoginError(error?.message || 'Login cloud gagal.');
          return;
        }
        await enterCloudSession(data.session);
        showToast(`Selamat datang, ${currentUser.name}`);
      } catch (sessionError) {
        await supabaseClient.auth.signOut();
        showLoginError(sessionError instanceof Error ? sessionError.message : 'Akun gagal dibuka.');
      }
      return;
    }
    const user = users.find(u => u.email.toLowerCase() === email && u.pass === pass);
    if (!user) { const box = document.getElementById('loginError'); box.textContent = 'Email atau password tidak sesuai.'; box.classList.remove('hidden'); return; }
    if (user.status !== 'aktif') { const box = document.getElementById('loginError'); box.textContent = 'Akun nonaktif. Hubungi Super Admin.'; box.classList.remove('hidden'); return; }
    const remember = document.getElementById('rememberMe').checked;
    const value = JSON.stringify({ id:user.id });
    if (remember) localStorage.setItem(STORAGE.session,value); else sessionStorage.setItem(STORAGE.session,value);
    currentUser = user; enterApp(); showToast(`Selamat datang, ${user.name}`);
  };

  document.querySelectorAll('.nav-item').forEach(btn => btn.onclick = () => switchTab(btn.dataset.tab));
  document.getElementById('openSidebar').onclick = () => { document.getElementById('sidebar').classList.add('open'); document.getElementById('sidebarOverlay').classList.remove('hidden'); };
  document.getElementById('closeSidebar').onclick = () => { document.getElementById('sidebar').classList.remove('open'); document.getElementById('sidebarOverlay').classList.add('hidden'); };
  document.getElementById('sidebarOverlay').onclick = () => { document.getElementById('sidebar').classList.remove('open'); document.getElementById('sidebarOverlay').classList.add('hidden'); };
  document.getElementById('logoutBtn').onclick = async () => {
    if (cloudMode && supabaseClient) {
      const { error } = await supabaseClient.auth.signOut();
      if (error) {
        showToast(`Gagal keluar: ${error.message}`);
        return;
      }
      remoteEvidenceFiles = [];
      cloudUsersLoaded = false;
    } else {
      localStorage.removeItem(STORAGE.session); sessionStorage.removeItem(STORAGE.session);
    }
    currentUser = null;
    document.getElementById('appShell').classList.add('hidden'); document.getElementById('loginPage').classList.remove('hidden');
  };
  document.getElementById('inputProdi').oninput = e => { state.prodi=e.target.value; saveState(); };
  document.getElementById('inputPT').oninput = e => { state.pt=e.target.value; saveState(); };
  document.getElementById('selectJenjang').onchange = e => { state.jenjang=e.target.value; saveState(); renderAll(); };
  document.querySelectorAll('.preset-btn').forEach(btn => btn.onclick = () => applyPreset(btn.dataset.preset));
  document.querySelectorAll('.filter-btn').forEach(btn => btn.onclick = () => { state.activeFilter=btn.dataset.filter; saveState(); renderCriteria(); });
  document.getElementById('toggleRequirementDetails').onclick = () => { const hasClosed=requirements.some(r=>!state.openRequirements[`r_${r.part}_${r.num}`]); requirements.forEach(r=>state.openRequirements[`r_${r.part}_${r.num}`]=hasClosed); renderRequirements(); };
  document.getElementById('openRequirementsPage').onclick = () => openRequirementsPage();
  document.getElementById('refreshEvidenceFiles').onclick = async () => {
    if (!cloudMode) {
      renderFiles();
      return;
    }
    try {
      await loadCloudEvidence();
      renderAll();
      showToast('Daftar file bukti diperbarui.');
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Daftar file gagal dimuat ulang.');
    }
  };
  document.getElementById('closePreview').onclick = () => document.getElementById('previewModal').close();
  document.getElementById('previewModal').onclick = event => {
    if (event.target === event.currentTarget) event.currentTarget.close();
  };
  document.getElementById('closeToast').onclick = () => document.getElementById('toast').classList.add('hidden');
  document.getElementById('exportBtn').onclick = exportCsv;
  document.getElementById('printBtn').onclick = () => window.print();
  document.getElementById('addUserBtn').onclick = () => openUserModal(null);
  document.getElementById('closeUserModal').onclick = () => document.getElementById('userModal').close();
  document.getElementById('cancelUserModal').onclick = () => document.getElementById('userModal').close();
  document.getElementById('criterionForm').onsubmit = saveCriterionFromForm;
  document.getElementById('closeCriterionModal').onclick = () => document.getElementById('criterionModal').close();
  document.getElementById('cancelCriterionModal').onclick = () => document.getElementById('criterionModal').close();
  document.getElementById('indicatorForm').onsubmit = saveIndicatorFromForm;
  document.getElementById('closeIndicatorModal').onclick = () => document.getElementById('indicatorModal').close();
  document.getElementById('cancelIndicatorModal').onclick = () => document.getElementById('indicatorModal').close();
  ['userSearch','roleFilter','statusFilter'].forEach(id => document.getElementById(id).oninput = renderUsers);
  document.getElementById('fileSearch').oninput = renderFiles;
  document.getElementById('userForm').onsubmit = e => {
    e.preventDefault();
    if (cloudMode) {
      void saveCloudUser();
      return;
    }
    const id = document.getElementById('editUserId').value;
    const name = document.getElementById('userName').value.trim(), email = document.getElementById('userEmail').value.trim().toLowerCase();
    if (!name || !email) return;
    if (!id && users.some(u => u.email.toLowerCase() === email)) { showToast('Email sudah digunakan.'); return; }
    const password = document.getElementById('userPassword').value;
    if (id) {
      const u = users.find(x => String(x.id) === id); Object.assign(u,{name,email,unit:document.getElementById('userUnit').value.trim(),role:document.getElementById('userRole').value,status:document.getElementById('userStatus').value,initials:initials(name)}); if(password) u.pass=password;
    } else users.push({id:Math.max(0,...users.map(u=>u.id))+1,name,email,pass:password||'user123',unit:document.getElementById('userUnit').value.trim(),role:document.getElementById('userRole').value,status:document.getElementById('userStatus').value,initials:initials(name)});
    saveUsers(); renderUsers(); document.getElementById('userModal').close(); showToast(id?'User berhasil diperbarui.':'User baru berhasil ditambahkan.');
  };
});

function applyPreset(name) {
  if (!canEdit()) return;
  if (name === 'unggul5') { indicators.forEach((i,n) => state.scores[i.id]=n%2?3.72:3.88); requirements.forEach(r=>state.requirements[`r_${r.part}_${r.num}`]=true); showToast('Preset Unggul 5 Tahun diterapkan.'); }
  if (name === 'unggul3') { indicators.forEach((i,n) => state.scores[i.id]=n%2?3.32:3.48); requirements.forEach(r=>state.requirements[`r_${r.part}_${r.num}`]=true); showToast('Preset Unggul 3 Tahun diterapkan.'); }
  if (name === 'borderline') { indicators.forEach(i=>state.scores[i.id]=3.65); if (indicators[11]) state.scores[indicators[11].id]=2.9; if (indicators[19]) state.scores[indicators[19].id]=3.1; requirements.forEach(r=>state.requirements[`r_${r.part}_${r.num}`]=r.part==='A'); state.requirements.r_B_6=false; showToast('Preset Borderline diterapkan.'); }
  if (name === 'perbaikan') { indicators.forEach((i,n)=>state.scores[i.id]=n%2?2.55:2.25); requirements.forEach(r=>state.requirements[`r_${r.part}_${r.num}`]=false); showToast('Preset Perlu Perbaikan diterapkan.'); }
  saveState(); renderAll();
}
