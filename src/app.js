const STORAGE = {
  data: 'lam_teknik_simulator_data_v1',
  users: 'lam_teknik_simulator_users_v1',
  session: 'lam_teknik_simulator_session_v1'
};

const usersSeed = [
  { id: 1, name: 'Tim Program Studi', email: 'prodi@itsb.ac.id', pass: 'prodi123', role: 'prodi', unit: 'Teknik Sipil', status: 'aktif', initials: 'PR' },
  { id: 2, name: 'Penjamin Mutu Eksternal', email: 'auditor@lamteknik.or.id', pass: 'auditor123', role: 'auditor', unit: 'LAM Teknik', status: 'aktif', initials: 'AU' },
  { id: 3, name: 'Super Admin Sistem', email: 'admin@sistem.ac.id', pass: 'admin123', role: 'admin', unit: 'LPMPP / Admin', status: 'aktif', initials: 'SA' }
];

const criteria = [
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

const indicators = criteria.flatMap(c => c.indicators.map(([code, title]) => ({ id: `${c.id}_${code.replace('.', '_')}`, code, title, critId: c.id, critCode: c.code, critName: c.name })));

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

const stateDefault = () => ({
  prodi: '', pt: '', jenjang: 'S1', activeTab: 'dashboard', activeFilter: 'all',
  openCriteria: Object.fromEntries(criteria.map(c => [c.id, true])),
  openRequirements: {},
  scores: Object.fromEntries(indicators.map(i => [i.id, 1])), 
  evidence: Object.fromEntries(indicators.map(i => [i.id, { link: '', files: [] }])),
  verify: Object.fromEntries(indicators.map(i => [i.id, { status: 'pending', note: '' }])),
  requirements: Object.fromEntries(requirements.map(r => [`r_${r.part}_${r.num}`, false])),
  requirementEvidence: Object.fromEntries(requirements.map(r => [`r_${r.part}_${r.num}`, { link: '', file: '' }]))
});

let users = loadUsers();
let state = loadState();
let currentUser = null;

function loadUsers() {
  try { const data = JSON.parse(localStorage.getItem(STORAGE.users)); return Array.isArray(data) && data.length ? data : structuredClone(usersSeed); }
  catch { return structuredClone(usersSeed); }
}
function loadState() {
  try { return { ...stateDefault(), ...JSON.parse(localStorage.getItem(STORAGE.data)) }; }
  catch { return stateDefault(); }
}
function saveState() { localStorage.setItem(STORAGE.data, JSON.stringify(state)); }
function saveUsers() { localStorage.setItem(STORAGE.users, JSON.stringify(users)); }

function factorFor(level) { return { S1: 1, D4: 1, D3: .98, S2: 1.02, S3: 1.04 }[level] || 1; }
function canEdit() { return currentUser && (currentUser.role === 'prodi' || currentUser.role === 'admin'); }
function canVerify() { return currentUser && (currentUser.role === 'auditor' || currentUser.role === 'admin'); }
function isAdmin() { return currentUser?.role === 'admin'; }
function escapeHtml(value) { const el = document.createElement('div'); el.textContent = value ?? ''; return el.innerHTML; }
function initials(name) { return name.split(/\s+/).filter(Boolean).slice(0, 2).map(x => x[0]).join('').toUpperCase(); }

function compute() {
  const factor = factorFor(state.jenjang);
  let total = 0, evidenceCount = 0, verifiedCount = 0, revisionCount = 0;
  const gaps = [], noEvidence = [], revisions = [];
  const criterionResults = criteria.map(c => {
    const max = c.weight * factor;
    let sum = 0;
    c.indicators.forEach(([code, title]) => {
      const ind = indicators.find(i => i.code === code);
      const score = Number(state.scores[ind.id] ?? 1);
      sum += score;
      const ev = state.evidence[ind.id] || { link: '', files: [] };
      const ver = state.verify[ind.id] || { status: 'pending', note: '' };
      if (ev.link || ev.files?.length) evidenceCount++; else noEvidence.push(ind);
      if (ver.status === 'verified') verifiedCount++;
      if (ver.status === 'revision') { revisionCount++; revisions.push({ ...ind, note: ver.note }); }
      if (score < 4) gaps.push({ ...ind, score, potential: ((4 - score) / 4) * (max / 4), status: ver.status });
    });
    const avg = sum / c.indicators.length;
    const points = (avg / 4) * max;
    total += points;
    return { ...c, avg, max, points, pct: max ? points / max * 100 : 0 };
  });
  const a = requirements.filter(r => r.part === 'A'), b = requirements.filter(r => r.part === 'B');
  const metA = a.filter(r => state.requirements[`r_A_${r.num}`]).length;
  const metB = b.filter(r => state.requirements[`r_B_${r.num}`]).length;
  let verdict = 'TERAKREDITASI', tone = 'amber', reason = '';
  if (metA < 3 || total < 201) {
    verdict = 'TIDAK TERAKREDITASI'; tone = 'danger';
    reason = metA < 3 ? `${3 - metA} syarat Bagian A belum terpenuhi.` : `Total skor ${total.toFixed(2)} masih di bawah 201 poin.`;
  } else if (total >= 361 && metB === b.length) {
    verdict = 'TERAKREDITASI UNGGUL (5 TAHUN)'; tone = 'success';
    reason = `Skor ${total.toFixed(2)} dan seluruh syarat unggul telah terpenuhi.`;
  } else if (total >= 321 && metB === b.length) {
    verdict = 'TERAKREDITASI UNGGUL (3 TAHUN)'; tone = 'success';
    reason = `Skor ${total.toFixed(2)} memenuhi batas unggul 3 tahun.`;
  } else {
    verdict = 'TERAKREDITASI'; reason = total >= 321 ? `${b.length - metB} syarat Bagian B masih belum lengkap.` : `Tambahkan ${(321 - total).toFixed(2)} poin untuk masuk kategori unggul 3 tahun.`;
  }
  gaps.sort((x, y) => y.potential - x.potential);
  return { criterionResults, total, evidenceCount, verifiedCount, revisionCount, gaps, noEvidence, revisions, metA, metB, verdict, tone, reason };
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

function updateProfile() {
  const meta = { prodi: ['Program Studi', 'amber'], auditor: ['Auditor', 'blue'], admin: ['Super Admin', 'green'] };
  document.getElementById('profileName').textContent = currentUser.name;
  document.getElementById('profileEmail').textContent = currentUser.email;
  document.getElementById('profileAvatar').textContent = currentUser.initials || initials(currentUser.name);
  document.getElementById('roleBadge').textContent = meta[currentUser.role][0].toUpperCase();
  document.getElementById('navUsers').classList.toggle('hidden', !isAdmin());
  document.querySelectorAll('.preset-btn').forEach(btn => btn.disabled = !canEdit());
  document.getElementById('inputProdi').disabled = !canEdit();
  document.getElementById('inputPT').disabled = !canEdit();
  document.getElementById('selectJenjang').disabled = !canEdit();
  if (state.activeTab === 'users' && !isAdmin()) state.activeTab = 'dashboard';
}

function renderAll() {
  renderDashboard();
  renderCriteria();
  renderRequirements();
  renderGap();
  renderUsers();
  switchTab(state.activeTab);
}

function switchTab(tab) {
  if (tab === 'users' && !isAdmin()) tab = 'dashboard';
  state.activeTab = tab;
  document.querySelectorAll('.tab-panel').forEach(el => el.classList.toggle('hidden', el.id !== `tab-${tab}`));
  document.querySelectorAll('.nav-item').forEach(btn => btn.classList.toggle('active', btn.dataset.tab === tab));
  const titles = {
    dashboard: ['Dashboard Ringkasan', 'Verdict, capaian skor, bukti, dan verifikasi'],
    criteria: ['Input 7 Kriteria', '28 butir indikator beserta bukti dan verifikasi'],
    requirements: ['Checklist Syarat Perlu', 'Bagian A wajib dan Bagian B unggul'],
    gap: ['Gap Analysis & Rekomendasi', 'Prioritas bukti, revisi, dan peningkatan skor'],
    users: ['Manajemen User', 'Kelola akun, role, dan status pengguna']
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
  document.getElementById('criteriaAverage').textContent = `${(sim.criterionResults.reduce((n, c) => n + c.pct, 0) / 7).toFixed(1)}%`;
  document.getElementById('evidenceProgress').textContent = `${sim.evidenceCount}/28`;
  document.getElementById('verifiedProgress').textContent = `${sim.verifiedCount}/28`;
  renderRequirementSummary(sim);
  renderCharts(sim);
}

function renderRequirementSummary(sim) {
  const aPct = sim.metA / 3 * 100, bPct = sim.metB / 8 * 100;
  document.getElementById('requirementSummary').innerHTML = `
    <div class="req-stat"><strong>Bagian A - Wajib Lulus</strong><small>${sim.metA}/3 terpenuhi</small><div><span style="width:${aPct}%"></span></div></div>
    <div class="req-stat"><strong>Bagian B - Unggul</strong><small>${sim.metB}/8 terpenuhi</small><div><span style="width:${bPct}%"></span></div></div>`;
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
  const cx = 175, cy = 145, radius = 112, count = 7;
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
    labels += `<text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="middle" font-size="9" fill="#64748b">${c.code}</text>`;
  });
  const pts = polarPoints(count,cx,cy,radius,sim.criterionResults.map(c => c.pct));
  radar.innerHTML = `<svg viewBox="0 0 350 290" width="100%" height="100%" role="img" aria-label="Radar 7 kriteria">${grid}${axes}<polygon points="${pts}" fill="rgba(245,158,11,.25)" stroke="#f59e0b" stroke-width="2"/>${labels}</svg>`;

  const bar = document.getElementById('barChart');
  const maxPoint = Math.max(...sim.criterionResults.map(c => c.max), 1);
  bar.innerHTML = `<svg viewBox="0 0 520 290" width="100%" height="100%" role="img" aria-label="Poin per kriteria">
    ${sim.criterionResults.map((c,i) => {
      const y = 18 + i * 38;
      const w = c.max / maxPoint * 390;
      const pw = c.points / maxPoint * 390;
      return `<text x="8" y="${y+14}" font-size="10" fill="#334155">${c.code}</text><rect x="62" y="${y}" width="${w}" height="20" rx="5" fill="#e2e8f0"/><rect x="62" y="${y}" width="${pw}" height="20" rx="5" fill="#f59e0b"/><text x="${62+w+8}" y="${y+14}" font-size="9" fill="#64748b">${c.points.toFixed(1)}/${c.max.toFixed(1)}</text>`;
    }).join('')}</svg>`;
}

function renderCriteria() {
  document.querySelectorAll('.filter-btn').forEach(btn => btn.classList.toggle('active', btn.dataset.filter === state.activeFilter));
  const container = document.getElementById('criteriaAccordion');
  container.innerHTML = criteria.map(c => {
    const items = c.indicators.map(([code,title]) => indicators.find(i => i.code === code)).filter(ind => {
      const ev = state.evidence[ind.id] || { link: '', files: [] };
      const ver = state.verify[ind.id] || { status: 'pending' };
      if (state.activeFilter === 'no_evidence') return !ev.link && !ev.files?.length;
      if (state.activeFilter === 'pending') return ver.status === 'pending';
      if (state.activeFilter === 'revision') return ver.status === 'revision';
      if (state.activeFilter === 'verified') return ver.status === 'verified';
      return true;
    });
    if (!items.length) return '';
    const open = state.activeFilter !== 'all' || state.openCriteria[c.id];
    const scores = c.indicators.map(([code]) => Number(state.scores[indicators.find(i => i.code === code).id] ?? 1));
    const avg = scores.reduce((a,b) => a+b,0) / scores.length;
    const max = c.weight * factorFor(state.jenjang);
    const points = avg / 4 * max;
    return `<article class="criterion-card ${open ? 'open' : ''}">
      <button class="criterion-head" type="button" data-crit="${c.id}"><span class="criterion-toggle">${open ? '−' : '+'}</span><span class="criterion-title"><span>${c.code} • Bobot ${max.toFixed(1)}</span><strong>${c.name}</strong></span><span class="criterion-score"><strong>${points.toFixed(2)}</strong><small>Avg ${avg.toFixed(2)}/4</small></span></button>
      ${open ? `<div class="indicator-list">${items.map(ind => indicatorRow(ind)).join('')}</div>` : ''}
    </article>`;
  }).join('');
  bindCriteriaEvents();
}

function indicatorRow(ind) {
  const ev = state.evidence[ind.id] || { link: '', files: [] };
  const ver = state.verify[ind.id] || { status: 'pending', note: '' };
  const score = Number(state.scores[ind.id] ?? 1);
  const files = (ev.files || []).map((f,i) => `<button class="file-chip" type="button" data-preview="${ind.id}" data-file="${i}" title="Pratinjau ${escapeHtml(f.name)}">${escapeHtml(f.name)}</button>`).join('');
  return `<div class="indicator-row" data-indicator="${ind.id}">
    <div class="indicator-name"><strong>${ind.code} — ${ind.title}</strong><small>${ind.critName}</small></div>
    <div class="score-control"><input data-score="${ind.id}" type="number" min="1" max="4" step=".01" value="${score.toFixed(2)}" ${canEdit() ? '' : 'disabled'}><span>/ 4.00</span></div>
    <div class="evidence-control"><input data-link="${ind.id}" type="url" placeholder="https://tautan-bukti" value="${escapeHtml(ev.link)}" ${canEdit() ? '' : 'disabled'}><div class="file-actions"><input data-file-input="${ind.id}" type="file" ${canEdit() ? '' : 'disabled'}>${files}</div></div>
    <div class="verify-control"><span class="status-badge ${ver.status}">${ver.status === 'verified' ? 'Terverifikasi' : ver.status === 'revision' ? 'Perlu Revisi' : 'Menunggu'}</span><select data-ver-status="${ind.id}" ${canVerify() ? '' : 'disabled'}><option value="pending" ${ver.status==='pending'?'selected':''}>Menunggu</option><option value="verified" ${ver.status==='verified'?'selected':''}>Terverifikasi</option><option value="revision" ${ver.status==='revision'?'selected':''}>Perlu Revisi</option></select><input data-ver-note="${ind.id}" placeholder="Catatan auditor" value="${escapeHtml(ver.note)}" ${canVerify() ? '' : 'disabled'}></div>
  </div>`;
}

function bindCriteriaEvents() {
  document.querySelectorAll('[data-crit]').forEach(btn => btn.onclick = () => {
    const id = btn.dataset.crit; state.openCriteria[id] = !state.openCriteria[id]; saveState(); renderCriteria();
  });
  document.querySelectorAll('[data-score]').forEach(inp => inp.onchange = () => {
    const value = Math.max(1, Math.min(4, Number(inp.value) || 1)); inp.value = value.toFixed(2);
    state.scores[inp.dataset.score] = value; saveState(); renderDashboard(); renderCriteria(); renderGap();
  });
  document.querySelectorAll('[data-link]').forEach(inp => inp.onchange = () => {
    const id = inp.dataset.link; state.evidence[id] = state.evidence[id] || { link:'', files:[] }; state.evidence[id].link = inp.value.trim(); saveState(); renderDashboard(); renderGap();
  });
  document.querySelectorAll('[data-file-input]').forEach(inp => inp.onchange = () => {
    const file = inp.files[0]; if (!file) return;
    const id = inp.dataset.fileInput;
    state.evidence[id] = state.evidence[id] || { link:'', files:[] };
    const reader = new FileReader();
    reader.onload = () => {
      state.evidence[id].files.push({ name:file.name, type:file.type, dataUrl:reader.result });
      saveState(); renderCriteria(); renderDashboard(); renderGap(); showToast(`Bukti "${file.name}" ditambahkan`);
    };
    reader.readAsDataURL(file);
  });
  document.querySelectorAll('[data-ver-status]').forEach(sel => sel.onchange = () => {
    const id = sel.dataset.verStatus; state.verify[id] = state.verify[id] || { status:'pending', note:'' }; state.verify[id].status = sel.value; saveState(); renderCriteria(); renderDashboard(); renderGap();
  });
  document.querySelectorAll('[data-ver-note]').forEach(inp => inp.onchange = () => {
    const id = inp.dataset.verNote; state.verify[id] = state.verify[id] || { status:'pending', note:'' }; state.verify[id].note = inp.value; saveState(); renderGap();
  });
  document.querySelectorAll('[data-preview]').forEach(btn => btn.onclick = () => previewFile(btn.dataset.preview, Number(btn.dataset.file)));
}

async function previewFile(indId, fileIndex) {
  const ind = indicators.find(i => i.id === indId);
  const file = state.evidence[indId]?.files?.[fileIndex];
  if (!file || !ind) return;
  document.getElementById('previewTitle').textContent = `${ind.code} — ${file.name}`;
  const body = document.getElementById('previewBody');
  body.replaceChildren();
  const tools = document.createElement('div');
  tools.className = 'preview-tools';
  const download = document.createElement('a');
  download.className = 'secondary-btn';
  download.href = file.dataUrl;
  download.download = file.name;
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
    image.src = file.dataUrl;
    image.alt = file.name;
    stage.append(image);
  } else if (type === 'application/pdf' || extension === 'pdf') {
    const frame = document.createElement('iframe');
    frame.src = file.dataUrl;
    frame.title = `Pratinjau ${file.name}`;
    stage.append(frame);
  } else if (type.startsWith('audio/')) {
    const audio = document.createElement('audio');
    audio.controls = true;
    audio.src = file.dataUrl;
    stage.append(audio);
  } else if (type.startsWith('video/')) {
    const video = document.createElement('video');
    video.controls = true;
    video.src = file.dataUrl;
    stage.append(video);
  } else if (isText) {
    try {
      const response = await fetch(file.dataUrl);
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
    return `<section class="requirement-section"><h3>Bagian ${part} — ${part === 'A' ? 'Wajib Lulus' : 'Unggul'}</h3>${items.map(r => requirementRow(r)).join('')}</section>`;
  }).join('');
  document.querySelectorAll('[data-req]').forEach(inp => inp.onchange = () => {
    state.requirements[inp.dataset.req] = inp.checked; saveState(); renderDashboard(); renderGap();
  });
  document.querySelectorAll('[data-req-link]').forEach(inp => inp.onchange = () => {
    state.requirementEvidence[inp.dataset.reqLink] = state.requirementEvidence[inp.dataset.reqLink] || { link:'', file:'' }; state.requirementEvidence[inp.dataset.reqLink].link = inp.value;
    saveState();
  });
  document.querySelectorAll('[data-req-toggle]').forEach(btn => btn.onclick = () => {
    const key = btn.dataset.reqToggle; state.openRequirements[key] = !state.openRequirements[key]; renderRequirements();
  });
}

function requirementRow(r) {
  const key = `r_${r.part}_${r.num}`, checked = !!state.requirements[key], open = !!state.openRequirements[key];
  const ev = state.requirementEvidence[key] || { link:'', file:'' };
  return `<div class="requirement-item"><div class="req-head"><input data-req="${key}" type="checkbox" ${checked ? 'checked' : ''} ${canEdit() ? '' : 'disabled'}><button data-req-toggle="${key}" type="button" style="border:0;background:transparent;text-align:left;color:inherit;padding:0"><strong>#${r.num} ${r.title}</strong></button><span>${checked ? 'Terpenuhi' : 'Belum'}</span></div>${open ? `<div class="req-detail"><input data-req-link="${key}" type="url" placeholder="Tautan bukti" value="${escapeHtml(ev.link)}" ${canEdit() ? '' : 'disabled'}><small>${escapeHtml(r.detail)}</small></div>` : ''}</div>`;
}

function renderGap() {
  const sim = compute();
  const alerts = document.getElementById('gapAlerts');
  alerts.innerHTML = `${sim.metA < 3 ? `<div class="alert rose"><strong>Prioritas Mutlak (Bagian A)</strong><br>${3 - sim.metA} syarat wajib belum terpenuhi.</div>` : ''}${sim.metB < 8 ? `<div class="alert amber"><strong>Penahan Unggul (Bagian B)</strong><br>${8 - sim.metB} syarat unggul belum lengkap.</div>` : ''}`;
  document.getElementById('noEvidenceCount').textContent = `${sim.noEvidence.length} Butir`;
  document.getElementById('noEvidenceList').innerHTML = sim.noEvidence.length ? sim.noEvidence.map(i => `<div class="gap-list-item"><strong>${i.code}</strong> ${i.title}</div>`).join('') : '<div class="gap-list-item" style="border-color:#a7f3d0;background:#ecfdf5">Semua butir memiliki bukti.</div>';
  document.getElementById('revisionCount').textContent = `${sim.revisions.length} Butir`;
  document.getElementById('revisionList').innerHTML = sim.revisions.length ? sim.revisions.map(i => `<div class="gap-list-item revision"><strong>${i.code}</strong> ${i.title}<br><small>${escapeHtml(i.note || 'Perlu revisi dokumen.')}</small></div>`).join('') : '<div class="gap-list-item" style="border-color:#a7f3d0;background:#ecfdf5">Tidak ada revisi.</div>';
  document.getElementById('gapTable').innerHTML = sim.gaps.length ? sim.gaps.slice(0,15).map(g => `<tr><td><strong>${g.code}</strong> ${g.title}</td><td>${g.critCode}</td><td><strong>${g.score.toFixed(2)}</strong></td><td>+${g.potential.toFixed(2)}</td><td><span class="status-badge ${g.status}">${g.status}</span></td></tr>`).join('') : '<tr><td colspan="5">Tidak ada butir dengan skor di bawah 4.</td></tr>';
}

function renderUsers() {
  if (!isAdmin()) return;
  const search = (document.getElementById('userSearch').value || '').toLowerCase();
  const role = document.getElementById('roleFilter').value;
  const status = document.getElementById('statusFilter').value;
  const filtered = users.filter(u => (!search || `${u.name} ${u.email}`.toLowerCase().includes(search)) && (!role || u.role === role) && (!status || u.status === status));
  document.getElementById('usersTable').innerHTML = filtered.map(u => `<tr><td><strong>${escapeHtml(u.name)}</strong><br><small>${escapeHtml(u.email)}</small></td><td>${escapeHtml(u.unit)}</td><td>${u.role}</td><td><span class="status-badge ${u.status==='aktif'?'verified':'revision'}">${u.status}</span></td><td><div class="table-action"><button type="button" data-edit-user="${u.id}">Edit</button><button class="danger" type="button" data-delete-user="${u.id}">Hapus</button></div></td></tr>`).join('');
  document.querySelectorAll('[data-edit-user]').forEach(btn => btn.onclick = () => openUserModal(users.find(u => u.id === Number(btn.dataset.editUser))));
  document.querySelectorAll('[data-delete-user]').forEach(btn => btn.onclick = () => deleteUser(Number(btn.dataset.deleteUser)));
}

function openUserModal(user) {
  document.getElementById('userModalTitle').textContent = user ? 'Edit User' : 'Tambah User';
  document.getElementById('editUserId').value = user?.id || '';
  document.getElementById('userName').value = user?.name || '';
  document.getElementById('userEmail').value = user?.email || '';
  document.getElementById('userUnit').value = user?.unit || '';
  document.getElementById('userRole').value = user?.role || 'prodi';
  document.getElementById('userStatus').value = user?.status || 'aktif';
  document.getElementById('userPassword').value = '';
  document.getElementById('userModal').showModal();
}
function deleteUser(id) {
  const user = users.find(u => u.id === id);
  if (!user || !confirm(`Hapus user ${user.name}?`)) return;
  users = users.filter(u => u.id !== id); saveUsers(); renderUsers(); showToast('User berhasil dihapus');
}

function showToast(text) {
  document.getElementById('toastText').textContent = text;
  document.getElementById('toast').classList.remove('hidden');
  clearTimeout(showToast.timer); showToast.timer = setTimeout(() => document.getElementById('toast').classList.add('hidden'), 3500);
}

function exportCsv() {
  const rows = [['Aplikasi','LAM Teknik Simulator'],['Program Studi',state.prodi],['Perguruan Tinggi',state.pt],['Jenjang',state.jenjang],[],['Kode','Indikator','Skor','Tautan Bukti','Status','Catatan']];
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
  try { const session = JSON.parse(localStorage.getItem(STORAGE.session) || sessionStorage.getItem(STORAGE.session)); if (session) currentUser = users.find(u => u.id === session.id) || session; } catch {}
  if (currentUser) enterApp();

  document.querySelectorAll('.demo-card').forEach(btn => btn.onclick = () => {
    const user = users.find(u => u.role === btn.dataset.role);
    document.getElementById('loginEmail').value = user.email;
    document.getElementById('loginPassword').value = user.pass;
  });
  document.getElementById('togglePassword').onclick = () => {
    const input = document.getElementById('loginPassword'), show = input.type === 'password'; input.type = show ? 'text' : 'password'; document.getElementById('togglePassword').textContent = show ? 'Sembunyikan' : 'Tampilkan';
  };
  document.getElementById('loginForm').onsubmit = e => {
    e.preventDefault();
    const email = document.getElementById('loginEmail').value.trim().toLowerCase(), pass = document.getElementById('loginPassword').value;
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
  document.getElementById('logoutBtn').onclick = () => {
    localStorage.removeItem(STORAGE.session); sessionStorage.removeItem(STORAGE.session); currentUser = null;
    document.getElementById('appShell').classList.add('hidden'); document.getElementById('loginPage').classList.remove('hidden');
  };
  document.getElementById('inputProdi').oninput = e => { state.prodi=e.target.value; saveState(); };
  document.getElementById('inputPT').oninput = e => { state.pt=e.target.value; saveState(); };
  document.getElementById('selectJenjang').onchange = e => { state.jenjang=e.target.value; saveState(); renderAll(); };
  document.querySelectorAll('.preset-btn').forEach(btn => btn.onclick = () => applyPreset(btn.dataset.preset));
  document.querySelectorAll('.filter-btn').forEach(btn => btn.onclick = () => { state.activeFilter=btn.dataset.filter; saveState(); renderCriteria(); });
  document.getElementById('expandCriteria').onclick = () => { criteria.forEach(c => state.openCriteria[c.id]=true); saveState(); renderCriteria(); };
  document.getElementById('collapseCriteria').onclick = () => { criteria.forEach(c => state.openCriteria[c.id]=false); saveState(); renderCriteria(); };
  document.getElementById('toggleRequirementDetails').onclick = () => { const hasClosed=requirements.some(r=>!state.openRequirements[`r_${r.part}_${r.num}`]); requirements.forEach(r=>state.openRequirements[`r_${r.part}_${r.num}`]=hasClosed); renderRequirements(); };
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
  ['userSearch','roleFilter','statusFilter'].forEach(id => document.getElementById(id).oninput = renderUsers);
  document.getElementById('userForm').onsubmit = e => {
    e.preventDefault();
    const id = document.getElementById('editUserId').value;
    const name = document.getElementById('userName').value.trim(), email = document.getElementById('userEmail').value.trim().toLowerCase();
    if (!name || !email) return;
    if (!id && users.some(u => u.email.toLowerCase() === email)) { showToast('Email sudah digunakan.'); return; }
    const password = document.getElementById('userPassword').value;
    if (id) {
      const u = users.find(x => x.id === Number(id)); Object.assign(u,{name,email,unit:document.getElementById('userUnit').value.trim(),role:document.getElementById('userRole').value,status:document.getElementById('userStatus').value,initials:initials(name)}); if(password) u.pass=password;
    } else users.push({id:Math.max(0,...users.map(u=>u.id))+1,name,email,pass:password||'user123',unit:document.getElementById('userUnit').value.trim(),role:document.getElementById('userRole').value,status:document.getElementById('userStatus').value,initials:initials(name)});
    saveUsers(); renderUsers(); document.getElementById('userModal').close(); showToast(id?'User berhasil diperbarui.':'User baru berhasil ditambahkan.');
  };
});

function applyPreset(name) {
  if (!canEdit()) return;
  if (name === 'unggul5') { indicators.forEach((i,n) => state.scores[i.id]=n%2?3.72:3.88); requirements.forEach(r=>state.requirements[`r_${r.part}_${r.num}`]=true); showToast('Preset Unggul 5 Tahun diterapkan.'); }
  if (name === 'unggul3') { indicators.forEach((i,n) => state.scores[i.id]=n%2?3.32:3.48); requirements.forEach(r=>state.requirements[`r_${r.part}_${r.num}`]=true); showToast('Preset Unggul 3 Tahun diterapkan.'); }
  if (name === 'borderline') { indicators.forEach(i=>state.scores[i.id]=3.65); state.scores[indicators[11].id]=2.9; state.scores[indicators[19].id]=3.1; requirements.forEach(r=>state.requirements[`r_${r.part}_${r.num}`]=r.part==='A'); state.requirements.r_B_6=false; showToast('Preset Borderline diterapkan.'); }
  if (name === 'perbaikan') { indicators.forEach((i,n)=>state.scores[i.id]=n%2?2.55:2.25); requirements.forEach(r=>state.requirements[`r_${r.part}_${r.num}`]=false); showToast('Preset Perlu Perbaikan diterapkan.'); }
  saveState(); renderAll();
}
