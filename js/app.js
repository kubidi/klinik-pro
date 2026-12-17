/* ============================================================
   Klinik Pro — JavaScript (SPA). Satu URL, navigasi via navigateTo().
   Token sesi disimpan di memori (+ sessionStorage bila tersedia).
   ============================================================ */
'use strict';
const S = { token: null, user: null, info: {}, page: null, params: {}, timers: [], charts: [], demo: false, modals: [], ring: { berjalan: [], notif: [] } };
const $ = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
const TZ = 'Asia/Jakarta';

/* ---------- util ---------- */
function esc(v) { return String(v === null || v === undefined ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
const rp = n => 'Rp ' + new Intl.NumberFormat('id-ID').format(Math.round(Number(n) || 0));
const num = n => new Intl.NumberFormat('id-ID').format(Number(n) || 0);
function todayStr(off) { const d = new Date(Date.now() + (off || 0) * 864e5); return new Intl.DateTimeFormat('en-CA', { timeZone: TZ }).format(d); }
function tglId(s) { if (!s) return '-'; const m = String(s).slice(0, 10).split('-'); if (m.length < 3) return esc(s); const B = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des']; return (+m[2]) + ' ' + B[+m[1] - 1] + ' ' + m[0]; }
function jam(s) { return s ? String(s).slice(11, 16) || String(s).slice(0, 5) : '-'; }
function initials(n) { return String(n || '?').replace(/^(dr\.|drg\.)\s*/i, '').split(/\s+/).slice(0, 2).map(x => x[0]).join('').toUpperCase(); }
function debounce(fn, ms) { let t; return function () { const a = arguments, c = this; clearTimeout(t); t = setTimeout(() => fn.apply(c, a), ms); }; }
function store(k, v) { try { if (v === undefined) return sessionStorage.getItem(k); if (v === null) sessionStorage.removeItem(k); else sessionStorage.setItem(k, v); } catch (e) { } return null; }
function pref(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { } return null; }
function cssv(n) { return getComputedStyle(document.documentElement).getPropertyValue(n).trim(); }

const IC = {
  home: '<path d="M3 11l9-8 9 8v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21v-1a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v1"/>',
  list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
  pulse: '<path d="M3 12h4l3-8 4 16 3-8h4"/>',
  pill: '<path d="M10.5 20.5a5 5 0 0 1-7-7l9-9a5 5 0 0 1 7 7z"/><path d="M8.5 8.5l7 7"/>',
  wallet: '<rect x="2" y="6" width="20" height="14" rx="2"/><path d="M2 10h20M16 15h2"/>',
  box: '<path d="M21 8l-9-5-9 5v8l9 5 9-5z"/><path d="M3 8l9 5 9-5M12 13v8"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  bell: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M10 21a2 2 0 0 0 4 0"/>',
  file: '<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6M8 13h8M8 17h8"/>',
  chart: '<path d="M3 3v18h18"/><path d="M7 15l4-4 3 3 5-6"/>',
  shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/>',
  logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
  moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
  x: '<path d="M18 6L6 18M6 6l12 12"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>',
  check: '<path d="M20 6L9 17l-5-5"/>',
  alert: '<path d="M10.3 3.9L1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0zM12 9v4M12 17h.01"/>',
  print: '<path d="M6 9V3h12v6M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="7"/>',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>',
  send: '<path d="M22 2L11 13M22 2l-7 20-4-9-9-4z"/>',
  lock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  refresh: '<path d="M21 12a9 9 0 0 1-15.5 6.2L3 16M3 12a9 9 0 0 1 15.5-6.2L21 8M21 3v5h-5M3 21v-5h5"/>',
  edit: '<path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
  trash: '<path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>',
  phone: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  sparkles: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/>',
  volume: '<path d="M11 5L6 9H2v6h4l5 4zM15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14"/>',
  key: '<circle cx="8" cy="15" r="4"/><path d="M10.8 12.2L21 2M16 7l3 3"/>',
  eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  inbox: '<path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5.5 5.1L2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.5-6.9A2 2 0 0 0 16.7 4H7.3a2 2 0 0 0-1.8 1.1z"/>',
  flask: '<path d="M9 3h6M10 3v6L4 19a2 2 0 0 0 1.8 3h12.4a2 2 0 0 0 1.8-3l-6-10V3"/>'
};
const ic = (n, c) => '<svg class="icon ' + (c || '') + '" viewBox="0 0 24 24" aria-hidden="true">' + (IC[n] || '') + '</svg>';

/* ---------- komunikasi server ---------- */
let loads = 0;
function loader(on) { loads = Math.max(0, loads + (on ? 1 : -1)); const el = $('#global-loader'); if (el) el.classList.toggle('hidden', loads === 0); }
/* ===================== TURBO KLIEN (Fase 3) =====================
   - Cache SWR 30 dtk: kembali ke menu = instan, data disegarkan diam-diam di latar.
   - Penggabung (batch): semua BACA pada tik yang sama = 1 POST (maks. 10).
   - Pra-isi: login/F5 membawa halaman pertama sekaligus. Prefetch: idle + saat kursor/jari mendekat menu.
   - TULIS tidak pernah diulang otomatis; setelah tulis semua cache ditandai basi. */
const READ_ = { 'app.ringkasan': 1, 'antrean.list': 1, 'antrean.saya': 1, 'kasir.antrean': 1, 'resep.antrean': 1, 'obat.list': 1, 'jadwal.list': 1, 'reservasi.list': 1, 'tindak.list': 1, 'pasien.list': 1, 'tarif.list': 1, 'dashboard.get': 1, 'stok.mutasi': 1, 'persetujuan.list': 1, 'user.list': 1, 'dokumen.list': 1, 'lab.master': 1, 'lab.antrean': 1 };
const PASIF_ = { 'rme.get': 1, 'rme.saya': 1, 'pasien.cari': 1, 'kasir.tagihan': 1, 'audit.list': 1, 'pengaturan.get': 1, 'backup.daftar': 1, 'dokumen.kunjungan': 1, 'laporan.get': 1, 'dokumen.preview': 1, 'dokumen.pdf': 1, 'laporan.pdf': 1, 'laporan.catat': 1, 'tarif.list': 1, 'lab.detail': 1, 'lab.kunjungan': 1, 'ss.status': 1, 'ss.antrean': 1, 'ss.ref.list': 1, 'ss.log': 1, 'notif.status': 1, 'notif.antrean': 1, 'crm.list': 1, 'crm.interaksi.list': 1, 'blast.list': 1, 'blast.preview': 1 };
const Cache = {
  c: {}, inflight: {}, reval: {}, epoch: 0,
  key(a, p) { return a + '|' + JSON.stringify(p || {}); },
  hash(d) { const s = JSON.stringify(d); let h = 5381; for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return h; },
  clone(d) { try { return structuredClone(d); } catch (e) { return JSON.parse(JSON.stringify(d)); } },
  put(a, p, d) { this.c[this.key(a, p)] = { d: d, t: Date.now(), h: this.hash(d) }; this.persist(); },
  prefill(list) { (list || []).forEach(x => { if (x && x.r && x.r.success && READ_[x.a]) this.put(x.a, x.p, x.r.data); }); },
  invalidate() { this.epoch++; Object.keys(this.c).forEach(k => { this.c[k].dead = true; }); },
  clear() { this.c = {}; this.inflight = {}; this.reval = {}; this.epoch++; try { Object.keys(sessionStorage).filter(k => k.indexOf('swr_') === 0).forEach(k => sessionStorage.removeItem(k)); } catch (e) { } },
  persist: debounce(function () {
    try { if (!S.user) return; const o = {}; Object.keys(Cache.c).filter(k => !Cache.c[k].dead).sort((a, b) => Cache.c[b].t - Cache.c[a].t).slice(0, 30).forEach(k => { o[k] = Cache.c[k]; }); sessionStorage.setItem('swr_' + S.user.user_id, JSON.stringify(o)); } catch (e) { }
  }, 1200),
  restore(uid) { try { const o = JSON.parse(sessionStorage.getItem('swr_' + uid) || '{}'); Object.keys(o).forEach(k => { o[k].stale = true; Cache.c[k] = o[k]; }); } catch (e) { } },
  network(a, p, opt) {
    const k = this.key(a, p); if (this.inflight[k]) return this.inflight[k].then(d => this.clone(d));
    const ep = this.epoch, self = this;
    const pr = A0(a, p, opt).then(d => { delete self.inflight[k]; if (ep === self.epoch) self.put(a, p, d); return d; }, er => { delete self.inflight[k]; throw er; });
    this.inflight[k] = pr; return pr.then(d => self.clone(d));
  },
  revalidate(a, p) {
    const k = this.key(a, p); if (this.inflight[k] || this.reval[k]) return;
    const old = this.c[k], ep = this.epoch, self = this; this.reval[k] = 1;
    A0(a, p, { quiet: true, silent: true }).then(d => { delete self.reval[k]; if (ep !== self.epoch) return; const h = self.hash(d); self.put(a, p, d); if (!old || old.h !== h) self.refresh(); }).catch(() => { delete self.reval[k]; });
  },
  refresh: debounce(function () {                       // gambar ulang halaman aktif bila AMAN (tanpa menghapus ketikan/pilihan pengguna)
    if (!S.user || !S.page || S.modals.length) return;
    const safe = Cache.AMAN[S.page]; if (!(typeof safe === 'function' ? safe() : safe)) return;
    const ae = document.activeElement; if (ae && /^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName) && $('#view') && $('#view').contains(ae)) return;
    const q = $('#p-q'); if (q && q.value) return;
    const y = window.scrollY; navigateTo(S.page, S.params, { silent: true }).then(() => window.scrollTo(0, y));
  }, 150),
  AMAN: { lab: 1, dashboard: 1, antrean: 1, farmasi: 1, inventaris: 1, jadwal: 1, tindak: 1, dokumen: 1, portal: 1, admin: 1, pasien: 1, kasir: () => !S.ksSel },
  prefetch(list) { (list || []).forEach(x => { const k = Cache.key(x[0], x[1]), e = Cache.c[k]; if (e && !e.dead) return; if (Cache.inflight[k]) return; Cache.network(x[0], x[1], { quiet: true }).catch(() => { }); }); }
};
const PREFETCH = {
  dashboard: () => (S.dash && S.dash.rentang === 'kustom') ? [] : [['dashboard.get', { rentang: (S.dash && S.dash.rentang) || 'hari' }]],
  antrean: () => [['antrean.list', {}]], rme: () => [['antrean.list', {}]], pasien: () => [['pasien.list', { q: '' }]], farmasi: () => [['resep.antrean', {}]],
  kasir: () => [['kasir.antrean', {}]], inventaris: () => [['obat.list', {}]], jadwal: () => [['jadwal.list', {}], ['reservasi.list', { dari: todayStr(), sampai: todayStr(30) }]],
  tindak: () => [['tindak.list', {}]], lab: () => [['lab.antrean', { tampil: 'buka' }]], dokumen: () => [['dokumen.list', {}]], admin: () => [['persetujuan.list', {}]], portal: () => [['antrean.saya', {}]]
};
function prefetchHalaman(id) { const f = PREFETCH[id]; if (f) Cache.prefetch(f()); }
function prefetchIdle() { const ids = navFor().map(n => n.id).slice(0, 5), f = () => ids.forEach(prefetchHalaman); if (window.requestIdleCallback) requestIdleCallback(f, { timeout: 2500 }); else setTimeout(f, 900); }
['mouseover', 'touchstart', 'focusin'].forEach(ev => document.addEventListener(ev, e => { const b = e.target.closest && e.target.closest('.nav-item[data-page]'); if (b) prefetchHalaman(b.dataset.page); }, { passive: true }));
S.lastInput = Date.now();
['pointerdown', 'keydown', 'touchstart', 'wheel'].forEach(ev => document.addEventListener(ev, () => { S.lastInput = Date.now(); }, { passive: true }));
addEventListener('pagehide', () => { try { Cache.persist(); } catch (e) { } });

function rpc(fn, args, quiet) {
  /* Adaptor REST (GitHub Pages) menggantikan pemanggil bawaan Apps Script. POST text/plain = tanpa preflight CORS. */
  const cfg = window.APP_CONFIG || {}, url = cfg.GAS_URL;
  const PRA = fn === 'loginStaf' || fn === 'loginPasien' || fn === 'sessionCheck';
  const post = async (body) => {
    if (!url || /XXXX/.test(url)) throw new Error('GAS_URL belum diisi di js/config.js.');
    const ctl = new AbortController(), tm = setTimeout(() => ctl.abort(), 45000);
    try {
      const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(body), signal: ctl.signal, redirect: 'follow' });
      if (!res.ok) throw new Error('Server membalas ' + res.status + '.');
      const r = await res.json();
      if (r && r.tokenBaru && S.token) { S.token = r.tokenBaru; store('sim_token', r.tokenBaru); }   // sesi geser (token HMAC)
      if (r && r.pre) Cache.prefill(r.pre);
      return r;
    } finally { clearTimeout(tm); }
  };
  const ulang = async (body, boleh) => { try { return await post(body); } catch (e) { if (!boleh) throw e; return await post(body); } };
  const galat = e => new Error(e && e.name === 'AbortError' ? 'Server terlalu lama menjawab. Coba lagi.' : ((e && e.message) || 'Gagal terhubung ke server.'));
  if (fn === 'api' && READ_[args[1]]) {                  // BACA: digabung per tik
    if (!rpc.q) { rpc.q = []; setTimeout(rpc.flush, 0); }
    return new Promise((resolve, reject) => rpc.q.push({ a: args, quiet: quiet, resolve: resolve, reject: reject }));
  }
  return (async () => {
    if (!quiet) loader(true);
    try { return await ulang({ fn: fn, args: args || [], pre: PRA ? 1 : 0 }, fn === 'bootstrap' || fn === 'sessionCheck' || fn === 'hangat'); }
    catch (e) { throw galat(e); }
    finally { if (!quiet) loader(false); }
  })();
  /* flush dipasang di bawah agar memakai closure yang sama */
}
rpc.q = null;
rpc.flush = function () {
  const q = rpc.q; rpc.q = null; if (!q || !q.length) return;
  const cfg = window.APP_CONFIG || {}, url = cfg.GAS_URL;
  const kirim = async (paket) => {
    const diam = paket.every(x => x.quiet); if (!diam) loader(true);
    try {
      if (!url || /XXXX/.test(url)) throw new Error('GAS_URL belum diisi di js/config.js.');
      const body = paket.length === 1 ? { fn: 'api', args: paket[0].a } : { fn: 'apiBatch', args: [paket[0].a[0], paket.map(x => [x.a[1], x.a[2]])] };
      const coba = async () => {
        const ctl = new AbortController(), tm = setTimeout(() => ctl.abort(), 45000);
        try {
          const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(body), signal: ctl.signal, redirect: 'follow' });
          if (!res.ok) throw new Error('Server membalas ' + res.status + '.');
          const r = await res.json();
          if (r && r.tokenBaru && S.token) { S.token = r.tokenBaru; store('sim_token', r.tokenBaru); }
          return r;
        } finally { clearTimeout(tm); }
      };
      let r; try { r = await coba(); } catch (e) { r = await coba(); }       // BACA aman diulang 1x
      if (paket.length === 1) paket[0].resolve(r);
      else if (r && r.success && Array.isArray(r.data)) paket.forEach((x, i) => x.resolve(r.data[i] || { success: false, message: 'Respons batch tidak lengkap.' }));
      else paket.forEach(x => x.resolve(r && r.code === 'AUTH' ? r : { success: false, message: (r && r.message) || 'Gagal memuat.' }));
    } catch (e) {
      const er = new Error(e && e.name === 'AbortError' ? 'Server terlalu lama menjawab. Coba lagi.' : ((e && e.message) || 'Gagal terhubung ke server.'));
      paket.forEach(x => x.reject(er));
    } finally { if (!diam) loader(false); }
  };
  for (let i = 0; i < q.length; i += 10) kirim(q.slice(i, i + 10));
};

/* A(): panggil aksi terproteksi. Sukses → data. Gagal → toast + lempar {handled:true}. */
async function A0(action, payload, opt) {
  opt = opt || {};
  let r;
  try { r = await rpc('api', [S.token, action, payload || {}], opt.quiet); }
  catch (e) { if (!opt.quiet) toast(e.message, 'err'); const er = new Error(e.message); er.handled = true; throw er; }
  if (r && r.success) { if (opt.msg && r.message) toast(r.message, 'ok'); return r.data; }
  if (r && r.code === 'AUTH') { sessionEnd('Sesi berakhir. Silakan masuk kembali.'); const er = new Error('auth'); er.handled = true; throw er; }
  if (!opt.silent && !opt.quiet) toast((r && r.message) || 'Terjadi kesalahan.', 'err');
  const er = new Error((r && r.message) || 'Terjadi kesalahan.'); er.handled = true; er.msg = er.message; throw er;
}
async function A(action, payload, opt) {
  opt = opt || {}; payload = payload || {};
  let fresh = !!opt.fresh, kirim = payload;
  if (payload._fresh) { fresh = true; payload = Object.assign({}, payload); delete payload._fresh; kirim = Object.assign({}, payload, { _fresh: true }); }
  if (!READ_[action]) {                                   // bukan baca-ter-cache: TULIS (atau baca pasif)
    const out = await A0(action, kirim, opt);
    if (!PASIF_[action]) Cache.invalidate();              // setelah tulis: tak ada data basi yang boleh tampil
    return out;
  }
  const k = Cache.key(action, payload), e = Cache.c[k];
  if (e && !e.dead && !fresh) {
    const umur = Date.now() - e.t;
    if (opt.quiet) { if (umur < 5000) return Cache.clone(e.d); }          // polling tetap ambil baru (kecuali baru saja diisi)
    else { if (umur > 30000 || e.stale) Cache.revalidate(action, payload); return Cache.clone(e.d); }
  }
  if (fresh) { const ep = Cache.epoch, d = await A0(action, kirim, opt); if (ep === Cache.epoch) Cache.put(action, payload, d); return d; }
  return Cache.network(action, payload, opt);
}
/* AM(): sama seperti A tetapi mengembalikan pesan server juga */
async function AM(action, payload) {
  const r = await rpc('api', [S.token, action, payload || {}]).catch(e => { toast(e.message, 'err'); const er = new Error(e.message); er.handled = true; throw er; });
  if (r && r.success) { Cache.invalidate(); return { data: r.data, message: r.message }; }
  if (r && r.code === 'AUTH') { sessionEnd('Sesi berakhir. Silakan masuk kembali.'); const er = new Error('auth'); er.handled = true; throw er; }
  toast((r && r.message) || 'Terjadi kesalahan.', 'err'); const er = new Error((r && r.message) || 'x'); er.handled = true; throw er;
}
/* run(): bungkus event handler; tidak pernah melempar tak tertangani */
function run(fn, btn) {
  return async function () {
    if (btn) { if (btn.dataset.busy) return; btn.dataset.busy = 1; btn.disabled = true; btn.insertAdjacentHTML('afterbegin', '<span class="spin"></span>'); }
    try { return await fn.apply(this, arguments); }
    catch (e) { if (!e || !e.handled) toast((e && e.message) || 'Terjadi kesalahan.', 'err'); }
    finally { if (btn) { delete btn.dataset.busy; btn.disabled = false; const s = btn.querySelector('.spin'); if (s) s.remove(); } }
  };
}

/* ---------- UI dasar ---------- */
function toast(msg, tipe) {
  const box = $('#toasts'); if (!box) return;
  const t = document.createElement('div'); t.className = 'toast ' + (tipe || ''); t.textContent = msg; box.appendChild(t);
  setTimeout(() => t.remove(), tipe === 'err' ? 6500 : 3800);
}
function modal(o) {
  const id = 'm' + Date.now() + Math.random().toString(36).slice(2, 5);
  const bg = document.createElement('div'); bg.className = 'modal-bg'; bg.dataset.mid = id;
  bg.innerHTML = '<div class="modal ' + (o.size || '') + '" role="dialog" aria-modal="true" aria-label="' + esc(o.title) + '">' +
    '<div class="modal-h"><h3>' + esc(o.title) + '</h3><button class="btn ghost icon-only sm" data-close aria-label="Tutup">' + ic('x') + '</button></div>' +
    '<div class="modal-b">' + (o.body || '') + '</div>' + (o.footer === false ? '' : '<div class="modal-f"></div>') + '</div>';
  $('#modal-root').appendChild(bg);
  const m = { el: bg, body: $('.modal-b', bg), close: () => { bg.remove(); S.modals = S.modals.filter(x => x !== m); if (o.onClose) o.onClose(); } };
  bg.addEventListener('mousedown', e => { if (e.target === bg && !o.persist) m.close(); });
  $$('[data-close]', bg).forEach(b => b.addEventListener('click', m.close));
  const f = $('.modal-f', bg);
  (o.buttons || []).forEach(b => {
    const el = document.createElement('button'); el.className = 'btn ' + (b.cls || ''); el.innerHTML = (b.icon ? ic(b.icon, 'sm') : '') + esc(b.label);
    el.addEventListener('click', b.close ? m.close : run(() => b.fn(m), el)); f.appendChild(el); b.el = el;
  });
  S.modals.push(m);
  const first = $('input:not([type=hidden]),select,textarea', bg); if (first && !o.noFocus) setTimeout(() => first.focus(), 30);
  return m;
}
function confirmBox(title, text, okLabel, danger) {
  return new Promise(res => {
    const m = modal({ title: title, body: '<p>' + esc(text) + '</p>', size: '', buttons: [{ label: 'Batal', close: true }, { label: okLabel || 'Ya, lanjutkan', cls: danger ? 'danger' : 'primary', fn: async mm => { res(true); mm.close(); } }], onClose: () => res(false) });
  });
}
document.addEventListener('keydown', e => { if (e.key === 'Escape' && S.modals.length) S.modals[S.modals.length - 1].close(); });

const badge = (t, k) => '<span class="badge b-' + (k || 'idle') + '">' + esc(t) + '</span>';
const STATUS_ANTREAN = { menunggu: ['Menunggu', 'warn'], dipanggil: ['Dipanggil', 'info'], diperiksa: ['Diperiksa', 'info'], farmasi: ['Farmasi', 'warn'], kasir: ['Kasir', 'warn'], selesai: ['Selesai', 'ok'], batal: ['Batal', 'err'] };
const stAntrean = s => { const x = STATUS_ANTREAN[s] || [s, 'idle']; return badge(x[0], x[1]); };
const empty = (txt, icon) => '<div class="empty">' + ic(icon || 'inbox') + '<p>' + esc(txt) + '</p></div>';
const skeleton = n => Array.from({ length: n || 4 }, () => '<div class="skel" style="height:44px;margin:10px 0"></div>').join('');
function field(label, inner, hint, id) { return '<div class="field"><label' + (id ? ' for="' + id + '"' : '') + '>' + esc(label) + '</label>' + inner + (hint ? '<span class="hint">' + esc(hint) + '</span>' : '') + '</div>'; }
function opts(arr, sel, ph) { return (ph !== undefined ? '<option value="">' + esc(ph) + '</option>' : '') + arr.map(o => { const v = typeof o === 'object' ? o.v : o, l = typeof o === 'object' ? o.l : o; return '<option value="' + esc(v) + '"' + (String(v) === String(sel) ? ' selected' : '') + '>' + esc(l) + '</option>'; }).join(''); }
function val(root, sel) { const el = $(sel, root); return el ? el.value : ''; }
function formData(root) { const o = {}; $$('[data-f]', root).forEach(el => { o[el.dataset.f] = el.type === 'checkbox' ? (el.checked ? 'ya' : 'tidak') : el.value; }); return o; }
function setErr(root, key, msg) { const el = $('[data-f="' + key + '"]', root); if (el) { el.classList.toggle('err', !!msg); } }
function addTimer(fn, ms) { let n = 0; const t = setInterval(() => { if (document.hidden) return; n++; if (Date.now() - S.lastInput > 120000 && n % 3) return; fn(); }, ms); S.timers.push(t); return t; }   /* adaptif: diam > 2 mnt → 1/3 frekuensi */
function clearTimers() { S.timers.forEach(clearInterval); S.timers = []; S.charts.forEach(c => { try { c.destroy(); } catch (e) { } }); S.charts = []; }
function dl(name, blob) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500); }
function b64blob(b64, type) { const bin = atob(b64), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return new Blob([u], { type: type }); }
function table(cols, rows, o) {
  o = o || {};
  if (!rows.length) return empty(o.empty || 'Belum ada data.');
  return '<div class="tbl-wrap"><table class="tbl ' + (o.stack === false ? '' : 'stack') + '"><thead><tr>' + cols.map(c => '<th class="' + (c.cls || '') + '">' + esc(c.h) + '</th>').join('') + '</tr></thead><tbody>' +
    rows.map((r, i) => '<tr' + (o.rowAttr ? ' ' + o.rowAttr(r, i) : '') + '>' + cols.map(c => '<td data-l="' + esc(c.h) + '" class="' + (c.cls || '') + '"><div class="cell">' + c.f(r, i) + '</div></td>').join('') + '</tr>').join('') + '</tbody></table></div>';
}

/* ---------- tema ---------- */
function applyTheme(t) { document.documentElement.setAttribute('data-theme', t); pref('sim_theme', t); const b = $('#btn-theme'); if (b) { b.innerHTML = ic(t === 'dark' ? 'sun' : 'moon'); b.setAttribute('aria-label', t === 'dark' ? 'Mode terang' : 'Mode gelap'); } }
function initTheme() { let t = pref('sim_theme'); if (!t) t = (window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches) ? 'dark' : 'light'; document.documentElement.setAttribute('data-theme', t); }

/* ---------- delegasi klik ---------- */
const ACT = {};
document.addEventListener('click', e => {
  const t = e.target.closest('[data-act]'); if (!t || t.disabled) return;
  const fn = ACT[t.dataset.act]; if (!fn) return;
  e.preventDefault();
  run(() => fn(t.dataset, t, e), t.classList.contains('btn') ? t : null)();
});
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches('[data-enter]')) { e.preventDefault(); const b = $('[data-act="' + e.target.dataset.enter + '"]'); if (b) b.click(); } });

/* ============================================================
   ROUTER (SPA) + SHELL + LOGIN
   ============================================================ */
const SA = 'super_admin', DR = 'dokter', AP = 'apoteker', PR = 'perawat', PS = 'pasien';
const PAGES = {};
const NAV = [
  { id: 'dashboard', t: 'Dashboard', i: 'chart', r: [SA], g: 'Utama' },
  { id: 'portal', t: 'Beranda Saya', i: 'home', r: [PS], g: 'Utama' },
  { id: 'antrean', t: 'Pendaftaran & Antrean', i: 'list', r: [SA, DR, PR, AP], g: 'Layanan' },
  { id: 'pasien', t: 'Data Pasien', i: 'users', r: [SA, DR, PR, AP], g: 'Layanan' },
  { id: 'rme', t: 'Rekam Medis', i: 'pulse', r: [SA, DR, PR], g: 'Layanan' },
  { id: 'farmasi', t: 'Farmasi & E-Resep', i: 'pill', r: [SA, AP, PR], g: 'Layanan' },
  { id: 'kasir', t: 'Kasir', i: 'wallet', r: [SA, PR], g: 'Layanan' },
  { id: 'inventaris', t: 'Inventaris Obat', i: 'box', r: [SA, AP, DR], g: 'Logistik' },
  { id: 'jadwal', t: 'Jadwal & Reservasi', i: 'calendar', r: [SA, DR, PR, AP], g: 'Penjadwalan' },
  { id: 'tindak', t: 'Tindak Lanjut', i: 'bell', r: [SA, PR], g: 'Penjadwalan' },
  { id: 'dokumen', t: 'Dokumen & Surat', i: 'file', r: [SA, DR, PR], g: 'Administrasi' },
  { id: 'laporan', t: 'Laporan', i: 'chart', r: [SA, AP, PR], g: 'Administrasi' },
  { id: 'audit', t: 'Log Audit', i: 'shield', r: [SA], g: 'Administrasi' },
  { id: 'admin', t: 'Pengaturan & Akun', i: 'settings', r: [SA], g: 'Administrasi' }
];
const PERAN = { super_admin: 'Super Admin', dokter: 'Dokter', apoteker: 'Apoteker', perawat: 'Perawat / Kasir', pasien: 'Pasien' };
const navFor = () => NAV.filter(n => n.r.indexOf(S.user.peran) >= 0);
const defaultPage = () => ({ super_admin: 'dashboard', dokter: 'antrean', apoteker: 'farmasi', perawat: 'antrean', pasien: 'portal' }[S.user.peran]);
function pageTitle(id) { const n = NAV.find(x => x.id === id); if (id === 'rme' && S.user.peran === 'perawat') return 'Tanda Vital Pasien'; return n ? n.t : 'Klinik Pro'; }

/* navigateTo — satu-satunya cara berpindah halaman (tanpa ?page=, aman untuk iframe Blogger) */
async function navigateTo(id, params, opt) {
  if (!S.user) return renderLogin();
  if (!navFor().some(n => n.id === id)) id = defaultPage();
  clearTimers();
  S.page = id; S.params = params || {};
  store('sim_page', id);
  $$('.nav-item').forEach(b => b.classList.toggle('active', b.dataset.page === id));
  const tt = $('#tb-title'); if (tt) tt.textContent = pageTitle(id);
  closeSidebar();
  const v = $('#view'); if (!v) return;
  if (!(opt && opt.silent)) { v.innerHTML = '<div class="card card-b">' + skeleton(5) + '</div>'; window.scrollTo(0, 0); }
  try { await PAGES[id](v, S.params); }
  catch (e) { if (S.page === id && (!e || !e.handled)) v.innerHTML = '<div class="card card-b">' + empty('Gagal memuat halaman: ' + ((e && e.message) || 'kesalahan tidak diketahui'), 'alert') + '<div class="center"><button class="btn" data-act="reload">Coba lagi</button></div></div>'; else if (S.page === id && e && e.handled) v.innerHTML = '<div class="card card-b">' + empty('Halaman tidak dapat dimuat.', 'alert') + '<div class="center"><button class="btn" data-act="reload">Coba lagi</button></div></div>'; }
}
ACT.reload = () => navigateTo(S.page, S.params);
ACT.nav = d => navigateTo(d.page, d.params ? JSON.parse(d.params) : {});
function openSidebar() { $('.sidebar').classList.add('open'); $('.backdrop').classList.add('show'); }
function closeSidebar() { const s = $('.sidebar'); if (s) { s.classList.remove('open'); $('.backdrop').classList.remove('show'); } }
ACT.burger = () => openSidebar(); ACT.backdrop = () => closeSidebar();

/* ---------- shell ---------- */
function buildShell() {
  const groups = {}; navFor().forEach(n => { (groups[n.g] = groups[n.g] || []).push(n); });
  const nav = Object.keys(groups).map(g => '<div class="sb-group">' + esc(g) + '</div>' + groups[g].map(n => '<button class="nav-item" data-act="nav" data-page="' + n.id + '">' + ic(n.i) + '<span>' + esc(n.id === 'rme' && S.user.peran === 'perawat' ? 'Tanda Vital' : n.t) + '</span>' + (n.id === 'admin' ? '<span class="badge-n hidden" id="nb-appr"></span>' : '') + '</button>').join('')).join('');
  const nm = S.info.nama_klinik || 'Klinik Pro';
  $('#app-container').innerHTML =
    '<div class="shell"><aside class="sidebar" aria-label="Navigasi utama"><div class="sb-brand"><div class="sb-logo">' + ic('pulse') + '</div><div><b>' + esc(nm) + '</b><span>' + esc(S.info.tagline || 'Sistem Informasi Klinik') + '</span></div></div>' +
    '<nav class="sb-nav">' + nav + '</nav>' +
    '<div class="sb-foot"><button class="nav-item" data-act="akun"><span class="avatar" style="width:32px;height:32px;font-size:12px">' + esc(initials(S.user.nama)) + '</span><span style="min-width:0"><b style="display:block;font-size:13px;overflow:hidden;text-overflow:ellipsis">' + esc(S.user.nama) + '</b><small class="muted">' + esc(PERAN[S.user.peran]) + '</small></span></button></div></aside>' +
    '<div class="backdrop" data-act="backdrop"></div>' +
    '<div class="main"><header class="topbar"><button class="btn ghost icon-only burger" data-act="burger" aria-label="Buka menu">' + ic('menu') + '</button><div class="title" id="tb-title"></div>' +
    '<div class="tb-live hidden" id="tb-live" title="Antrean yang sedang berjalan"><span class="dot"></span><span class="lbl" id="tb-live-t"></span></div>' +
    (S.user.peran !== 'pasien' ? '<button class="btn ghost icon-only" id="btn-bell" data-act="notif" aria-label="Notifikasi" style="position:relative">' + ic('bell') + '<span class="badge-n hidden" id="bell-n" style="position:absolute;top:4px;right:4px;background:var(--err);color:#fff;border-radius:99px;font-size:10px;min-width:16px;height:16px;display:grid;place-items:center">0</span></button>' : '') +
    '<button class="btn ghost icon-only" id="btn-theme" data-act="theme"></button></header>' +
    '<main class="content" id="view" tabindex="-1"></main></div></div>';
  applyTheme(document.documentElement.getAttribute('data-theme') || 'light');
  if (S.user.peran !== 'pasien') { refreshRing(); S.ringTimer && clearInterval(S.ringTimer); let rn = 0; S.ringTimer = setInterval(() => { if (document.hidden || !S.user) return; rn++; if (Date.now() - S.lastInput > 120000 && rn % 3) return; refreshRing(); }, 30000); prefetchIdle(); }
}
ACT.theme = () => applyTheme(document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
async function refreshRing() {
  try {
    const d = await A('app.ringkasan', {}, { quiet: true }); S.ring = d;
    const live = $('#tb-live'); if (live) { live.classList.toggle('hidden', !d.berjalan.length); $('#tb-live-t').textContent = d.berjalan.slice(0, 4).map(x => x.no).join(' · '); }
    const n = $('#bell-n'); if (n) { n.textContent = d.notif.length; n.classList.toggle('hidden', !d.notif.length); }
  } catch (e) { }
}
ACT.notif = () => {
  const n = S.ring.notif || [];
  modal({ title: 'Notifikasi', size: '', footer: false, body: n.length ? n.map(x => '<div class="insight"><div class="ic" style="background:var(--' + (x.tipe === 'err' ? 'err' : 'warn') + '-bg);color:var(--' + (x.tipe === 'err' ? 'err' : 'warn') + ')">' + ic('alert', 'sm') + '</div><div>' + esc(x.teks) + '</div></div>').join('') : empty('Tidak ada notifikasi.', 'bell') });
};
ACT.akun = () => {
  const m = modal({
    title: 'Akun Saya', body: '<div class="pt-card" style="padding:0 0 14px"><div class="avatar">' + esc(initials(S.user.nama)) + '</div><div><b>' + esc(S.user.nama) + '</b><div class="muted small">' + esc(S.user.email || S.user.no_rm || '') + ' · ' + esc(PERAN[S.user.peran]) + '</div></div></div>' +
      (S.user.peran === 'pasien' ? '' : '<h4 style="margin-bottom:10px">Ganti kata sandi</h4>' + field('Kata sandi lama', '<input class="input" type="password" data-f="lama" autocomplete="current-password">') + field('Kata sandi baru', '<input class="input" type="password" data-f="baru" autocomplete="new-password">', 'Minimal 8 karakter, kombinasi huruf dan angka.') + field('Ulangi kata sandi baru', '<input class="input" type="password" data-f="ulang" autocomplete="new-password">')),
    buttons: [{ label: 'Keluar', icon: 'logout', fn: async mm => { mm.close(); await doLogout(); } }].concat(S.user.peran === 'pasien' ? [] : [{ label: 'Simpan kata sandi', cls: 'primary', fn: async mm => { const f = formData(mm.body); if (f.baru !== f.ulang) { toast('Konfirmasi kata sandi tidak sama.', 'err'); return; } await A('akun.ganti', { lama: f.lama, baru: f.baru }, { msg: true }); mm.close(); } }])
  });
};

/* ---------- sesi ---------- */
function sessionEnd(msg) {
  S.token = null; S.user = null; store('sim_token', null); store('sim_user', null); store('sim_page', null); store('sim_info', null); Cache.clear();
  clearTimers(); S.ringTimer && clearInterval(S.ringTimer); S.modals.slice().forEach(m => m.close());
  renderLogin(); if (msg) toast(msg, 'warn');
}
async function doLogout() { try { await rpc('logout', [S.token]); } catch (e) { } sessionEnd('Anda telah keluar.'); }
function startSession(d) {
  S.token = d.token; S.user = d.user; S.info = d.info || S.info; S.demo = !!d.demo;
  store('sim_token', d.token); store('sim_user', JSON.stringify(d.user)); store('sim_info', JSON.stringify(S.info || {}));
  buildShell(); navigateTo(defaultPage());
}

/* ---------- layar masuk ---------- */
function renderLogin() {
  const nm = S.info.nama_klinik || 'Klinik Pro';
  $('#app-container').innerHTML =
    '<div class="login-wrap"><section class="login-hero"><div class="sb-logo" style="width:52px;height:52px;background:rgba(255,255,255,.18)">' + ic('pulse', 'lg') + '</div>' +
    '<h1>' + esc(nm) + '</h1><p>' + esc(S.info.tagline || 'Satu sistem untuk pendaftaran, rekam medis elektronik, farmasi, kasir, dan stok obat — presisi, aman, dan mudah dipakai.') + '</p>' +
    '<ul><li>' + ic('check') + 'Antrean real-time dan panggilan suara</li><li>' + ic('check') + 'Rekam medis dengan e-resep &amp; pengecekan alergi</li><li>' + ic('check') + 'Stok obat FEFO dan peringatan kedaluwarsa</li><li>' + ic('check') + 'Kasir, kuitansi, dan laporan harian</li></ul></section>' +
    '<section class="login-box"><div class="card" id="login-card" style="max-width:' + (S.loginTab === 'daftar' ? '520px' : '420px') + '"><div class="tabs" role="tablist"><button class="tab ' + (S.loginTab === 'staf' || !S.loginTab ? 'active' : '') + '" data-act="ltab" data-t="staf">Staf</button><button class="tab ' + (S.loginTab === 'pasien' ? 'active' : '') + '" data-act="ltab" data-t="pasien">Pasien</button><button class="tab ' + (S.loginTab === 'daftar' ? 'active' : '') + '" data-act="ltab" data-t="daftar">Daftar Online</button></div><div id="login-body"></div></div></section></div>';
  loginBody();
}
ACT.ltab = d => { S.loginTab = d.t; renderLogin(); };
function loginBody() {
  const b = $('#login-body'); if (!b) return; const t = S.loginTab || 'staf';
  if (t === 'staf') {
    b.innerHTML = '<h2 style="margin-bottom:4px">Masuk Staf</h2><p class="muted small" style="margin-bottom:14px">Gunakan akun yang diberikan administrator klinik.</p>' +
      field('Email', '<input class="input" type="email" data-f="email" data-enter="lstaf" autocomplete="username" inputmode="email">') +
      field('Kata sandi', '<input class="input" type="password" data-f="password" data-enter="lstaf" autocomplete="current-password">') +
      '<button class="btn primary block" data-act="lstaf">Masuk</button>' +
      '<div class="demo-box" id="demo-box">' + (S.info.belumSetup ? '<b>Aplikasi belum disetup.</b> Buka editor Apps Script lalu jalankan <span class="mono">setupAppEnvironment()</span> satu kali.' : 'Data demo: <b>admin@klinik.demo</b> / <b>klinik123</b> (Super Admin). Ganti sandi &amp; kosongkan data demo sebelum dipakai nyata.') + '</div>';
  } else if (t === 'pasien') {
    b.innerHTML = '<h2 style="margin-bottom:4px">Portal Pasien</h2><p class="muted small" style="margin-bottom:14px">Lihat posisi antrean, jadwal kontrol, dan riwayat kunjungan Anda.</p>' +
      field('Nomor RM', '<input class="input" data-f="no_rm" data-enter="lpas" placeholder="RM-2026-0001" autocapitalize="characters">') +
      field('Tanggal lahir', '<input class="input" type="date" data-f="tgl" data-enter="lpas">') +
      field('PIN (6 digit)', '<input class="input" type="password" inputmode="numeric" maxlength="6" data-f="pin" data-enter="lpas" autocomplete="off">') +
      '<button class="btn primary block" data-act="lpas">Masuk</button><div class="demo-box">Demo: RM-2026-0891 · lahir 1988-03-14 · PIN 123456</div>';
  } else { daftarOnline(b); }
}
ACT.lstaf = async (d, btn) => {
  const f = formData($('#login-body')); if (!f.email || !f.password) { toast('Email dan kata sandi wajib diisi.', 'err'); return; }
  const r = await rpc('loginStaf', [f.email, f.password]); if (!r.success) { toast(r.message, 'err'); return; } startSession(r.data);
};
ACT.lpas = async () => {
  const f = formData($('#login-body')); if (!f.no_rm || !f.tgl || !f.pin) { toast('Lengkapi nomor RM, tanggal lahir, dan PIN.', 'err'); return; }
  const r = await rpc('loginPasien', [f.no_rm.trim().toUpperCase(), f.tgl, f.pin]); if (!r.success) { toast(r.message, 'err'); return; } startSession(r.data);
};

/* ---------- pendaftaran online (publik) ---------- */
async function daftarOnline(b) {
  b.innerHTML = '<div class="skel" style="height:120px"></div>';
  const r = await rpc('publicApi', ['dokter', {}]); if (!r.success) { b.innerHTML = empty(r.message, 'alert'); return; }
  const dok = r.data || []; S.pubDok = dok;
  if (!dok.length) { b.innerHTML = empty('Belum ada jadwal dokter yang dibuka.', 'calendar'); return; }
  b.innerHTML = '<h2 style="margin-bottom:4px">Daftar Online</h2><p class="muted small" style="margin-bottom:12px">Pilih dokter dan jadwal. Hari ini = nomor antrean; hari lain = reservasi.</p>' +
    '<div class="seg" style="margin-bottom:12px"><button class="active" data-act="dmode" data-m="lama">Pasien Lama</button><button data-act="dmode" data-m="baru">Pasien Baru</button></div>' +
    '<div id="d-ident"></div>' + field('Dokter', '<select class="select" data-f="dok" id="d-dok">' + opts(dok.map(x => ({ v: x.user_id, l: x.nama + ' — ' + x.poli })), '', 'Pilih dokter') + '</select>') +
    field('Jadwal', '<select class="select" data-f="slot" id="d-slot"><option value="">Pilih dokter dahulu</option></select>') +
    '<div id="d-jam"></div>' + field('Keluhan (opsional)', '<textarea class="textarea" data-f="keluhan" maxlength="300" style="min-height:64px"></textarea>') +
    '<button class="btn primary block" data-act="dkirim">Daftar</button>';
  S.dmode = 'lama'; drawIdent();
  $('#d-dok').addEventListener('change', e => {
    const d = S.pubDok.find(x => x.user_id === e.target.value);
    $('#d-slot').innerHTML = d ? opts((d.jadwal || []).map((j, i) => ({ v: i, l: (j.tanggal === todayStr() ? 'Hari ini' : j.hari + ', ' + tglId(j.tanggal)) + ' · ' + j.jam_mulai + '–' + j.jam_selesai + ' · sisa ' + j.sisa })), '', 'Pilih jadwal') : '<option value="">Pilih dokter dahulu</option>';
    $('#d-jam').innerHTML = '';
  });
  $('#d-slot').addEventListener('change', e => {
    const d = S.pubDok.find(x => x.user_id === $('#d-dok').value), j = d && d.jadwal[+e.target.value];
    $('#d-jam').innerHTML = j && j.tanggal !== todayStr() ? field('Jam kunjungan', '<input class="input" type="time" step="900" data-f="jam" min="' + j.jam_mulai + '" max="' + j.jam_selesai + '" value="' + j.jam_mulai + '">', 'Dalam rentang ' + j.jam_mulai + '–' + j.jam_selesai) : '';
  });
}
function drawIdent() {
  $('#d-ident').innerHTML = S.dmode === 'lama'
    ? '<div class="row">' + field('Nomor RM', '<input class="input" data-f="no_rm" placeholder="RM-2026-0001">') + field('Tanggal lahir', '<input class="input" type="date" data-f="tgl">') + '</div>'
    : field('Nama lengkap', '<input class="input" data-f="nama" maxlength="100">') + '<div class="row">' + field('Tanggal lahir', '<input class="input" type="date" data-f="tgl">') + field('Jenis kelamin', '<select class="select" data-f="jk">' + opts([{ v: 'L', l: 'Laki-laki' }, { v: 'P', l: 'Perempuan' }], '') + '</select>') + '</div>' + field('No. HP / WhatsApp', '<input class="input" inputmode="tel" data-f="hp" placeholder="0812…">') + '<label class="chk"><input type="checkbox" data-f="consent" checked> Saya bersedia dihubungi via WhatsApp untuk informasi antrean/jadwal.</label>';
}
ACT.dmode = d => { S.dmode = d.m; $$('.seg button').forEach(b => b.classList.toggle('active', b.dataset.m === d.m)); drawIdent(); };
ACT.dkirim = async () => {
  const f = formData($('#login-body')), dok = S.pubDok.find(x => x.user_id === f.dok), j = dok && dok.jadwal[+f.slot];
  if (!dok || !j) { toast('Pilih dokter dan jadwal.', 'err'); return; }
  const pay = { mode: S.dmode, id_dokter: dok.user_id, tanggal: j.tanggal, keluhan: f.keluhan, jam: f.jam || '' };
  if (S.dmode === 'lama') { pay.no_rm = (f.no_rm || '').trim().toUpperCase(); pay.tgl_lahir = f.tgl; if (!pay.no_rm || !pay.tgl_lahir) { toast('Isi nomor RM dan tanggal lahir.', 'err'); return; } }
  else { if (!f.nama || !f.tgl || !f.hp) { toast('Lengkapi nama, tanggal lahir, dan nomor HP.', 'err'); return; } pay.pasien = { nama: f.nama, tgl_lahir: f.tgl, jenis_kelamin: f.jk, no_hp: f.hp, consent_wa: f.consent }; }
  const r = await rpc('publicApi', ['daftar', pay]); if (!r.success) { toast(r.message, 'err'); return; }
  const d = r.data || {};
  modal({
    title: 'Pendaftaran Berhasil', footer: false, body: '<div class="alert ok" style="margin-bottom:12px">' + ic('check') + '<span>' + esc(r.message || 'Berhasil') + '</span></div><div class="center">' + (d.no_antrean ? '<div class="muted small">Nomor antrean Anda</div><div style="font-size:44px;font-weight:800;color:var(--primary)">' + esc(d.no_antrean) + '</div>' : '') +
      '<p>' + esc(d.dokter || dok.nama) + '<br>' + tglId(d.tanggal || j.tanggal) + (d.jam ? ' · ' + esc(d.jam) : '') + '</p>' + (d.no_rm ? '<p class="mono" style="margin-top:8px">No. RM: <b>' + esc(d.no_rm) + '</b></p>' : '') + (d.pin ? '<div class="alert warn" style="margin-top:10px;text-align:left">' + ic('alert') + '<span>PIN portal pasien: <b class="mono">' + esc(d.pin) + '</b>. Catat — hanya ditampilkan sekali.</span></div>' : '') + '</div>',
    onClose: () => { S.loginTab = 'staf'; renderLogin(); }
  });
};

/* ============================================================
   DASHBOARD PEMILIK
   ============================================================ */
const CPAL = ['#0369a1', '#0d9488', '#b45309', '#7c3aed', '#be185d'];
function chartDefaults() { if (!window.Chart) return; Chart.defaults.font.family = "'Plus Jakarta Sans',system-ui,sans-serif"; Chart.defaults.color = cssv('--text-3'); Chart.defaults.borderColor = cssv('--border'); }
PAGES.dashboard = async function (v) {
  S.dash = S.dash || { rentang: 'hari', dari: todayStr(-7), sampai: todayStr() };
  const draw = async () => {
    const q = { rentang: S.dash.rentang }; if (S.dash.rentang === 'kustom') { q.dari = S.dash.dari; q.sampai = S.dash.sampai; }
    if (S.dashFresh) { q._fresh = true; S.dashFresh = false; }
    const d = await A('dashboard.get', q);
    if (S.page !== 'dashboard') return;
    $('#dash-body').innerHTML = dashHtml(d); dashCharts(d);
  };
  v.innerHTML = '<div class="page-head"><div><h1>Dashboard</h1><div class="sub">Ringkasan operasional klinik · ' + tglId(todayStr()) + '</div></div><div class="inline">' +
    '<div class="seg" id="dash-seg">' + [['hari', 'Hari ini'], ['minggu', '7 hari'], ['bulan', 'Bulan ini'], ['kustom', 'Kustom']].map(r => '<button data-act="drange" data-r="' + r[0] + '" class="' + (S.dash.rentang === r[0] ? 'active' : '') + '">' + r[1] + '</button>').join('') + '</div>' +
    '<button class="btn icon-only" data-act="dreload" aria-label="Muat ulang">' + ic('refresh') + '</button></div></div>' +
    '<div id="dash-custom" class="inline ' + (S.dash.rentang === 'kustom' ? '' : 'hidden') + '" style="margin-bottom:12px"><input type="date" class="input" style="width:auto" id="dd-dari" value="' + S.dash.dari + '"><span class="muted">s/d</span><input type="date" class="input" style="width:auto" id="dd-sampai" value="' + S.dash.sampai + '"><button class="btn primary" data-act="dterap">Terapkan</button></div>' +
    '<div id="dash-body">' + skeleton(6) + '</div>';
  S.dashDraw = draw; await draw();
  addTimer(() => { if (S.page === 'dashboard') draw().catch(() => { }); }, 60000);
};
ACT.drange = d => { S.dash.rentang = d.r; $$('#dash-seg button').forEach(b => b.classList.toggle('active', b.dataset.r === d.r)); $('#dash-custom').classList.toggle('hidden', d.r !== 'kustom'); if (d.r !== 'kustom') return S.dashDraw(); };
ACT.dterap = () => { S.dash.dari = $('#dd-dari').value; S.dash.sampai = $('#dd-sampai').value; return S.dashDraw(); };
ACT.dreload = () => { S.dashFresh = true; return S.dashDraw(); };
const delta = p => (p === null || p === undefined) ? '' : '<span class="delta ' + (p >= 0 ? 'up' : 'down') + '">' + (p >= 0 ? '▲ ' : '▼ ') + Math.abs(p) + '% vs periode sebelumnya</span>';
function dashHtml(d) {
  const k = d.kunjungan, o = d.omzet, t = d.tunggu, f = d.farmasi, pct = k.target ? Math.min(100, Math.round(k.total / k.target * 100)) : 0;
  const kpi = (lbl, icon, val, sub) => '<div class="card kpi"><div class="lbl">' + ic(icon, 'sm') + lbl + '</div><div class="val">' + val + '</div>' + sub + '</div>';
  let h = '<div class="grid g-kpi">' +
    kpi('Total kunjungan', 'users', num(k.total), '<div class="progress" role="progressbar" aria-valuenow="' + pct + '" aria-valuemin="0" aria-valuemax="100" aria-label="Capaian target"><i style="width:' + pct + '%"></i></div><span class="small muted">' + pct + '% dari target ' + num(k.target) + ' · ' + delta(k.perubahan) + '</span>') +
    kpi('Pendapatan', 'wallet', rp(o.total), '<span class="small muted">Kasir ' + rp(o.kasir) + ' · Klaim ' + rp(o.klaim) + '</span>' + delta(o.perubahan)) +
    kpi('Rata-rata tunggu', 'clock', num(t.rata_tunggu) + ' <small class="muted" style="font-size:13px">menit</small>', '<span class="small muted">Total layanan ' + num(t.rata_total) + ' mnt · ' + num(t.n) + ' pasien</span>') +
    kpi('Stok perlu perhatian', 'box', num(f.menipis + f.exp30), '<span class="small muted">' + f.menipis + ' menipis · ' + f.exp30 + ' kedaluwarsa ≤30 hr · ' + f.exp90 + ' ≤90 hr</span>') + '</div>';
  h += '<div class="grid g-21" style="margin-top:14px"><div class="card"><div class="card-h"><h3>Tren pasien &amp; pendapatan</h3><span class="small muted">' + tglId(d.rentang.dari) + (d.rentang.n_hari > 1 ? ' – ' + tglId(d.rentang.sampai) : '') + '</span></div><div class="card-b"><div class="chart-box"><canvas id="ch-tren" role="img" aria-label="Grafik tren pasien dan pendapatan"></canvas></div></div></div>' +
    '<div class="card"><div class="card-h"><h3>Pendapatan per layanan</h3></div><div class="card-b"><div class="chart-box" style="height:170px"><canvas id="ch-lay" role="img" aria-label="Komposisi pendapatan per layanan"></canvas></div><div style="margin-top:10px">' +
    d.layanan.map((l, i) => '<div class="inline small" style="justify-content:space-between;padding:3px 0"><span><i class="legend-dot" style="background:' + CPAL[i % 5] + '"></i>' + esc(l.label) + '</span><span class="mono"><b>' + rp(l.rp) + '</b> · ' + l.persen + '%</span></div>').join('') + '</div></div></div></div>';
  h += '<div class="grid g-2" style="margin-top:14px"><div class="card"><div class="card-h"><h3>Produktivitas dokter</h3></div><div class="card-b flush">' +
    table([{ h: 'Dokter', f: r => '<b>' + esc(r.nama) + '</b><div class="small muted">' + esc(r.poli) + '</div>' }, { h: 'Selesai', cls: 'right mono', f: r => num(r.selesai) }, { h: 'Rata konsul', cls: 'right mono', f: r => num(r.rata_konsul) + ' mnt' }, { h: 'Status', f: r => badge(r.status, /Aktif/.test(r.status) ? 'ok' : /Memanggil|Menunggu/.test(r.status) ? 'info' : /Cuti|Libur/.test(r.status) ? 'err' : 'idle') }], d.dokter) + '</div></div>' +
    '<div class="card"><div class="card-h"><h3>Peringatan obat</h3><button class="btn sm" data-act="nav" data-page="inventaris">Buka inventaris</button></div><div class="card-b flush">' +
    table([{ h: 'Obat', f: r => '<b>' + esc(r.nama) + '</b>' + (r.tipe === 'fefo' ? '<div class="small muted mono">Batch ' + esc(r.no_batch) + ' · exp ' + tglId(r.exp) + '</div>' : '') }, { h: 'Stok', cls: 'right mono', f: r => r.tipe === 'fefo' ? num(r.sisa) + ' ' + esc(r.satuan) : num(r.stok) + ' ' + esc(r.satuan) + ' <span class="muted small">/ min ' + num(r.stok_minimum) + '</span>' }, { h: 'Status', f: r => r.tipe === 'fefo' ? badge('Exp ' + r.hari + ' hari', r.hari <= 7 ? 'err' : 'warn') : badge(r.status, r.status === 'HABIS' || r.status === 'KRITIS' ? 'err' : 'warn') }], d.peringatan_obat, { empty: 'Semua stok aman.' }) + '</div></div></div>';
  const integ = d.integrasi; integ.wa = integ.wa || { status: 'belum ada kiriman' };
  h += '<div class="grid g-2" style="margin-top:14px"><div class="card"><div class="card-h"><h3>' + ic('sparkles', 'sm') + ' Insight otomatis</h3><span class="badge b-info">Dihitung dari data</span></div><div class="card-b">' +
    (d.insight.length ? d.insight.map(s => '<div class="insight"><div class="ic" style="background:var(--info-bg);color:var(--info)">' + ic('sparkles', 'sm') + '</div><div>' + esc(s) + '</div></div>').join('') : empty('Belum ada insight.')) + '</div></div>' +
    '<div class="grid" style="align-content:start"><div class="card"><div class="card-h"><h3>Status integrasi</h3></div><div class="card-b"><div class="inline" style="justify-content:space-between;padding:4px 0"><span>WhatsApp</span>' + badge(integ.wa.status === 'aktif' ? 'Aktif' : integ.wa.status === 'simulasi' ? 'Mode simulasi' : esc(integ.wa.status), integ.wa.status === 'aktif' ? 'ok' : integ.wa.status === 'simulasi' ? 'warn' : 'err') + '</div>' +
    '<div class="inline" style="justify-content:space-between;padding:4px 0"><span>Backup terakhir</span><span class="small">' + esc(integ.backup || 'Belum pernah') + ' ' + (integ.backup_status ? badge(integ.backup_status, integ.backup_status === 'sukses' ? 'ok' : 'err') : '') + '</span></div></div></div>' +
    '<div class="card"><div class="card-h"><h3>Aktivitas terbaru</h3><button class="btn sm" data-act="nav" data-page="audit">Semua log</button></div><div class="card-b flush">' + (d.audit.length ? d.audit.map(a => '<div class="qrow" style="padding:8px 16px"><span class="muted small mono nowrap">' + esc(String(a.waktu).slice(11, 16)) + '</span><div style="min-width:0"><b class="small">' + esc(a.aksi) + '</b><div class="small muted" style="overflow:hidden;text-overflow:ellipsis">' + esc(a.user) + (a.id ? ' · ' + esc(a.id) : '') + '</div></div></div>').join('') : empty('Belum ada aktivitas.')) + '</div></div></div></div>';
  return h;
}
function dashCharts(d) {
  if (!window.Chart) return; chartDefaults();
  const c1 = $('#ch-tren'), c2 = $('#ch-lay');
  if (c1) S.charts.push(new Chart(c1, { data: { labels: d.tren.labels, datasets: [{ type: 'bar', label: 'Pasien', data: d.tren.pasien, backgroundColor: CPAL[0], borderRadius: 4, yAxisID: 'y', order: 2 }, { type: 'line', label: 'Pendapatan (Rp)', data: d.tren.omzet, borderColor: CPAL[2], backgroundColor: CPAL[2], tension: .3, pointRadius: 3, yAxisID: 'y1', order: 1 }] }, options: { responsive: true, maintainAspectRatio: false, interaction: { mode: 'index', intersect: false }, plugins: { legend: { position: 'bottom', labels: { usePointStyle: true, boxWidth: 8 } }, tooltip: { callbacks: { label: c => c.dataset.yAxisID === 'y1' ? ' ' + rp(c.parsed.y) : ' ' + c.parsed.y + ' pasien' } } }, scales: { y: { beginAtZero: true, ticks: { precision: 0 }, grid: { color: cssv('--border') } }, y1: { position: 'right', beginAtZero: true, grid: { display: false }, ticks: { callback: v => v >= 1e6 ? (v / 1e6) + ' jt' : v >= 1e3 ? (v / 1e3) + ' rb' : v } }, x: { grid: { display: false } } } } }));
  if (c2) S.charts.push(new Chart(c2, { type: 'doughnut', data: { labels: d.layanan.map(l => l.label), datasets: [{ data: d.layanan.map(l => l.rp), backgroundColor: CPAL, borderWidth: 2, borderColor: cssv('--surface') }] }, options: { responsive: true, maintainAspectRatio: false, cutout: '64%', plugins: { legend: { display: false }, tooltip: { callbacks: { label: c => ' ' + c.label + ': ' + rp(c.parsed) } } } } }));
}

/* ============================================================
   PASIEN (form bersama + daftar)
   ============================================================ */
function pasienForm(p) {
  p = p || {};
  return '<div class="row">' + field('Nama lengkap *', '<input class="input" data-f="nama" maxlength="100" value="' + esc(p.nama) + '">') + field('NIK (16 digit)', '<input class="input" data-f="nik" inputmode="numeric" maxlength="16" placeholder="' + esc(p.nik || '') + '">', p.no_rm ? 'Kosongkan bila tidak diubah.' : '') + '</div>' +
    '<div class="row">' + field('Tanggal lahir *', '<input class="input" type="date" data-f="tgl_lahir" max="' + todayStr() + '" value="' + esc(p.tgl_lahir) + '">') + field('Jenis kelamin *', '<select class="select" data-f="jenis_kelamin">' + opts([{ v: 'L', l: 'Laki-laki' }, { v: 'P', l: 'Perempuan' }], p.jenis_kelamin) + '</select>') + '</div>' +
    '<div class="row">' + field('No. HP / WhatsApp *', '<input class="input" inputmode="tel" data-f="no_hp" value="' + esc(p.no_hp) + '">') + field('Penjamin', '<select class="select" data-f="penjamin">' + opts([{ v: 'umum', l: 'Umum' }, { v: 'bpjs', l: 'BPJS' }, { v: 'asuransi', l: 'Asuransi' }], p.penjamin || 'umum') + '</select>') + '</div>' +
    field('Alamat', '<input class="input" data-f="alamat" maxlength="250" value="' + esc(p.alamat) + '">') +
    '<div class="row">' + field('Golongan darah', '<select class="select" data-f="gol_darah">' + opts(['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'], p.gol_darah, '—') + '</select>') + field('Alergi', '<input class="input" data-f="alergi" maxlength="250" placeholder="mis. Penisilin, Udang" value="' + esc(p.alergi) + '">', 'Dipakai untuk peringatan saat e-resep.') + '</div>' +
    '<label class="chk"><input type="checkbox" data-f="consent_wa" ' + (p.consent_wa !== 'tidak' ? 'checked' : '') + '> Pasien setuju menerima pesan WhatsApp (antrean/pengingat).</label>';
}
function pasienModal(p, after) {
  return modal({
    title: p ? 'Ubah Data Pasien — ' + p.no_rm : 'Pasien Baru', size: 'lg', body: pasienForm(p), buttons: [{ label: 'Batal', close: true }, {
      label: 'Simpan', cls: 'primary', fn: async m => {
        const f = formData(m.body); if (p) f.no_rm = p.no_rm; if (p && !f.nik) delete f.nik;
        const r = await AM('pasien.simpan', f); m.close(); toast(r.message || 'Tersimpan.', 'ok');
        if (r.data && r.data.pin) modal({ title: 'PIN Portal Pasien', footer: false, body: '<p>No. RM <b class="mono">' + esc(r.data.pasien.no_rm) + '</b></p><div class="center" style="font-size:36px;font-weight:800;letter-spacing:.2em;color:var(--primary);margin:12px 0">' + esc(r.data.pin) + '</div><div class="alert warn">' + ic('alert') + '<span>Sampaikan PIN ini kepada pasien. PIN tidak dapat dilihat lagi (hanya bisa direset).</span></div>' });
        if (after) after(r.data.pasien);
      }
    }]
  });
}
PAGES.pasien = async function (v) {
  const can = S.user.peran === SA || S.user.peran === PR;
  v.innerHTML = '<div class="page-head"><div><h1>Data Pasien</h1><div class="sub">Cari berdasarkan nama, nomor RM, atau NIK.</div></div>' + (can ? '<button class="btn primary" data-act="pbaru">' + ic('plus', 'sm') + 'Pasien baru</button>' : '') + '</div>' +
    '<div class="card"><div class="card-b"><div class="field" style="margin:0"><input class="input" id="p-q" type="search" placeholder="Ketik nama / No. RM / NIK…" aria-label="Cari pasien"></div></div><div class="card-b flush" id="p-list"></div></div>';
  const load = async () => {
    const q = $('#p-q').value.trim(), d = /^\d{16}$/.test(q) ? null : await A('pasien.list', { q: q }, { quiet: true });
    let rows = d ? d.rows : null;
    if (!rows) rows = await A('pasien.cari', { q: q }, { quiet: true });
    S.pasienRows = rows;
    $('#p-list').innerHTML = table([
      { h: 'Pasien', f: r => '<b>' + esc(r.nama) + '</b><div class="small muted mono">' + esc(r.no_rm) + '</div>' }, { h: 'Umur / JK', f: r => esc(r.umur) + ' th · ' + esc(r.jenis_kelamin) }, { h: 'Kontak', f: r => esc(r.no_hp) + '<div class="small muted">' + esc(r.alamat || '') + '</div>' },
      { h: 'Penjamin', f: r => badge(String(r.penjamin).toUpperCase(), r.penjamin === 'bpjs' ? 'info' : 'idle') }, { h: 'Alergi', f: r => r.alergi ? '<span class="chip err">' + ic('alert', 'sm') + esc(r.alergi) + '</span>' : '<span class="muted">—</span>' },
      { h: '', cls: 'right nowrap', f: (r, i) => '<button class="btn sm" data-act="pdaftar" data-i="' + i + '">' + ic('plus', 'sm') + 'Antrean</button> ' + (can ? '<button class="btn sm icon-only" data-act="pedit" data-i="' + i + '" aria-label="Ubah">' + ic('edit', 'sm') + '</button> <button class="btn sm icon-only" data-act="ppin" data-i="' + i + '" aria-label="Reset PIN">' + ic('key', 'sm') + '</button>' : '') }
    ].filter(c => c.h !== '' || S.user.peran !== AP && S.user.peran !== DR), rows, { empty: 'Pasien tidak ditemukan.' });
  };
  S.pasienLoad = load; $('#p-q').addEventListener('input', debounce(() => load().catch(() => { }), 300)); await load();
};
ACT.pbaru = () => pasienModal(null, () => S.pasienLoad());
ACT.pedit = d => pasienModal(S.pasienRows[+d.i], () => S.pasienLoad());
ACT.ppin = async d => { const p = S.pasienRows[+d.i]; if (!(await confirmBox('Reset PIN', 'Buat PIN baru untuk ' + p.nama + '? PIN lama tidak berlaku lagi.', 'Reset PIN'))) return; const r = await A('pasien.resetPin', { no_rm: p.no_rm }); modal({ title: 'PIN Baru', footer: false, body: '<div class="center" style="font-size:36px;font-weight:800;letter-spacing:.2em;color:var(--primary)">' + esc(r.pin) + '</div><p class="muted small center" style="margin-top:8px">Sampaikan ke ' + esc(p.nama) + '.</p>' }); };
ACT.pdaftar = d => formDaftar(S.pasienRows[+d.i]);

/* ============================================================
   ANTREAN & PENDAFTARAN
   ============================================================ */
function speak(text) { try { const u = new SpeechSynthesisUtterance(text); u.lang = 'id-ID'; u.rate = .9; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch (e) { } }
function sebutNo(no) { return String(no).replace('-', ' ').split('').join(' ').replace(/ 0/g, ' nol'); }
function panggilSuara(no, poli) { speak('Nomor antrean ' + sebutNo(no) + ', silakan menuju ' + (poli || 'ruang pemeriksaan')); }
const VT_LBL = { td: 'TD', suhu: 'Suhu', nadi: 'Nadi', spo2: 'SpO₂', bb: 'BB', tb: 'TB' };
function vitalIsi(v) { v = v || {}; return Object.keys(v).some(k => v[k] !== '' && v[k] !== null && v[k] !== undefined); }
PAGES.antrean = async function (v) {
  const peran = S.user.peran, canReg = peran === SA || peran === PR;
  S.aq = S.aq || { dokter: '', status: '' }; if (peran === DR) S.aq.dokter = S.user.user_id;
  v.innerHTML = '<div class="page-head"><div><h1>Pendaftaran &amp; Antrean</h1><div class="sub" id="aq-sub">Memuat…</div></div><div class="inline">' +
    (peran === DR || peran === SA ? '<button class="btn primary" data-act="apanggil">' + ic('volume', 'sm') + 'Panggil berikut</button>' : '') + (canReg ? '<button class="btn primary" data-act="adaftar">' + ic('plus', 'sm') + 'Daftarkan pasien</button>' : '') + '</div></div>' +
    '<div class="grid g-kpi" id="aq-stats" style="margin-bottom:14px"></div><div class="card" style="margin-bottom:14px"><div class="card-h"><h3>Monitor panggilan</h3><span class="small muted" id="aq-upd"></span></div><div class="card-b"><div class="monitor" id="aq-mon"></div></div></div>' +
    '<div class="card"><div class="card-h"><h3>Daftar antrean hari ini</h3><div class="inline"><select class="select" style="width:auto;min-height:36px" id="aq-dok" aria-label="Filter dokter"></select><select class="select" style="width:auto;min-height:36px" id="aq-st" aria-label="Filter status">' + opts([{ v: '', l: 'Semua status' }, 'menunggu', 'dipanggil', 'diperiksa', 'farmasi', 'kasir', 'selesai', 'batal'], S.aq.status) + '</select></div></div><div class="card-b flush" id="aq-list"></div></div>';
  const draw = () => {
    const d = S.aqData, st = d.stats;
    $('#aq-sub').textContent = tglId(d.tanggal) + ' · ' + st.total + ' pasien terdaftar';
    $('#aq-upd').textContent = 'Diperbarui ' + new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', timeZone: TZ });
    $('#aq-stats').innerHTML = [['Menunggu', st.menunggu, 'warn'], ['Dipanggil/Diperiksa', st.dipanggil + st.diperiksa, 'info'], ['Farmasi/Kasir', st.farmasi + st.kasir, 'warn'], ['Selesai', st.selesai, 'ok'], ['Rata tunggu', num(st.rataTunggu) + ' mnt', 'idle']].map(x => '<div class="card kpi" style="padding:12px 16px"><div class="lbl">' + x[0] + '</div><div class="val" style="font-size:24px">' + x[1] + '</div></div>').join('');
    $('#aq-mon').innerHTML = d.monitor.map(m => '<div class="mon"><div class="poli">' + esc(m.poli) + ' · ' + esc(m.dokter) + '</div>' + (m.aktif ? '<div class="no">' + esc(m.aktif.no_antrean) + '</div><div class="small">' + esc(m.aktif.nama) + '</div>' + stAntrean(m.aktif.status) : '<div class="no muted">—</div><div class="small muted">Belum ada panggilan</div>') + '</div>').join('');
    const dk = $('#aq-dok'); if (!dk.options.length) dk.innerHTML = opts(d.dokter.map(x => ({ v: x.user_id, l: x.nama })), S.aq.dokter, 'Semua dokter');
    let rows = d.rows.filter(r => (!S.aq.dokter || r.id_dokter === S.aq.dokter) && (!S.aq.status || r.status === S.aq.status));
    $('#aq-list').innerHTML = table([
      { h: 'No.', f: r => '<span class="qno">' + esc(r.no_antrean) + '</span>' },
      { h: 'Pasien', f: r => '<b>' + esc(r.nama) + '</b> <span class="muted small">' + esc(r.umur) + ' th · ' + esc(r.jk) + '</span><div class="small muted mono">' + esc(r.no_rm) + ' · ' + esc(String(r.penjamin).toUpperCase()) + '</div>' + (r.alergi ? '<span class="chip err" style="margin-top:4px">' + ic('alert', 'sm') + 'Alergi: ' + esc(r.alergi) + '</span>' : '') + (r.keluhan ? '<div class="small muted">' + esc(r.keluhan) + '</div>' : '') },
      { h: 'Dokter / Layanan', f: r => esc(r.dokter) + '<div class="small muted">' + esc(r.poli) + ' · ' + esc(r.layanan_nama) + '</div>' },
      { h: 'Daftar', cls: 'mono nowrap', f: r => esc(jam(r.waktu_daftar)) + '<div class="small muted">' + (r.sumber === 'online' ? 'Online' : 'Loket') + '</div>' },
      { h: 'Vital', f: r => r.vital_lengkap ? badge('Lengkap', 'ok') : (vitalIsi(r.vital) ? badge('Sebagian', 'warn') : badge('Belum', 'idle')) },
      { h: 'Status', f: r => stAntrean(r.status) + (r.terkunci ? '<div class="small muted">' + ic('lock', 'sm') + ' RME terkunci</div>' : '') },
      { h: 'Aksi', cls: 'right nowrap', f: r => aksiAntrean(r) }
    ], rows, { empty: 'Tidak ada antrean yang sesuai.', rowAttr: r => r.status === 'dipanggil' || r.status === 'diperiksa' ? 'class="sel"' : '' });
  };
  const load = async q => { S.aqData = await A('antrean.list', {}, { quiet: !!q }); if (S.page === 'antrean') draw(); };
  S.aqDraw = draw; S.aqLoad = load;
  await load(); $('#aq-dok').addEventListener('change', e => { S.aq.dokter = e.target.value; draw(); }); $('#aq-st').addEventListener('change', e => { S.aq.status = e.target.value; draw(); });
  addTimer(() => load(true).catch(() => { }), 12000);
};
function aksiAntrean(r) {
  const p = S.user.peran, b = [], aktif = r.status !== 'selesai' && r.status !== 'batal';
  if (p === DR && r.id_dokter !== S.user.user_id) return '';
  if (p === DR || p === SA) { if (r.status === 'menunggu' || r.status === 'dipanggil') b.push('<button class="btn sm primary" data-act="aperiksa" data-id="' + r.id_antrean + '" data-k="' + r.id_kunjungan + '">Periksa</button>'); if (r.status === 'diperiksa') b.push('<button class="btn sm primary" data-act="abuka" data-k="' + r.id_kunjungan + '">Buka RME</button>'); }
  if (p === PR && aktif && (r.status === 'menunggu' || r.status === 'dipanggil')) b.push('<button class="btn sm" data-act="abuka" data-k="' + r.id_kunjungan + '">' + ic('pulse', 'sm') + 'Vital</button>');
  if ((p === DR || p === PR || p === SA) && r.status === 'menunggu') b.push('<button class="btn sm icon-only" data-act="ahalo" data-id="' + r.id_antrean + '" data-no="' + esc(r.no_antrean) + '" data-poli="' + esc(r.poli) + '" aria-label="Panggil ' + esc(r.no_antrean) + '">' + ic('volume', 'sm') + '</button>');
  if ((p === DR || p === PR || p === SA) && r.status === 'dipanggil') b.push('<button class="btn sm icon-only" data-act="asuara" data-no="' + esc(r.no_antrean) + '" data-poli="' + esc(r.poli) + '" aria-label="Ulangi panggilan">' + ic('volume', 'sm') + '</button>');
  if ((p === PR || p === SA) && aktif && r.status !== 'farmasi' && r.status !== 'kasir') b.push('<button class="btn sm icon-only" data-act="abatal" data-id="' + r.id_antrean + '" data-no="' + esc(r.no_antrean) + '" aria-label="Batalkan">' + ic('x', 'sm') + '</button>');
  return b.join(' ');
}
ACT.abuka = d => navigateTo('rme', { id: d.k });
ACT.aperiksa = async d => { await A('antrean.ubah', { id_antrean: d.id, status: 'diperiksa' }); navigateTo('rme', { id: d.k }); };
ACT.ahalo = async d => { await A('antrean.ubah', { id_antrean: d.id, status: 'dipanggil' }, { msg: true }); panggilSuara(d.no, d.poli); S.aqLoad(true); };
ACT.asuara = d => panggilSuara(d.no, d.poli);
ACT.abatal = async d => { if (!(await confirmBox('Batalkan antrean', 'Batalkan antrean ' + d.no + '? Tindakan ini dicatat di log audit.', 'Batalkan antrean', true))) return; await A('antrean.ubah', { id_antrean: d.id, status: 'batal' }, { msg: true }); S.aqLoad(true); };
ACT.apanggil = async () => {
  let idDok = '';
  if (S.user.peran === SA) { const dk = S.aqData.dokter, pick = $('#aq-dok').value; if (!pick) { toast('Pilih dokter pada filter terlebih dahulu.', 'warn'); return; } idDok = pick; }
  const r = await AM('antrean.panggil', { id_dokter: idDok }); toast(r.message, 'ok'); panggilSuara(r.data.no_antrean, (S.aqData.rows.find(x => x.no_antrean === r.data.no_antrean) || {}).poli); S.aqLoad(true);
};
ACT.adaftar = () => formDaftar(null);

function formDaftar(pas) {
  const dokter = (S.aqData && S.aqData.dokter) || [];
  const run1 = async () => { if (!dokter.length) { const d = await A('antrean.list', {}); S.aqData = d; return d.dokter; } return dokter; };
  run1().then(dok => {
    let pilih = pas || null;
    const m = modal({
      title: 'Daftarkan Pasien ke Antrean', size: 'lg', body:
        '<div id="df-pas"></div>' + '<div class="row">' + field('Dokter / Poli *', '<select class="select" data-f="id_dokter">' + opts(dok.map(x => ({ v: x.user_id, l: x.nama + ' — ' + x.poli })), '', 'Pilih dokter') + '</select>') + field('Keluhan utama', '<input class="input" data-f="keluhan" maxlength="300">') + '</div>' +
        '<h4 style="margin:6px 0 8px">Tanda vital awal <span class="muted small">(opsional — dapat diisi perawat kemudian)</span></h4><div class="row" style="grid-template-columns:repeat(auto-fit,minmax(110px,1fr))">' +
        [['td_sis', 'Sistolik', 'mmHg'], ['td_dia', 'Diastolik', 'mmHg'], ['suhu', 'Suhu', '°C'], ['nadi', 'Nadi', 'x/mnt'], ['spo2', 'SpO₂', '%'], ['bb', 'BB', 'kg'], ['tb', 'TB', 'cm']].map(x => field(x[1] + ' (' + x[2] + ')', '<input class="input" inputmode="decimal" data-v="' + x[0] + '">')).join('') + '</div>',
      buttons: [{ label: 'Batal', close: true }, {
        label: 'Buat antrean', cls: 'primary', fn: async mm => {
          if (!pilih) { toast('Pilih pasien terlebih dahulu.', 'err'); return; }
          const f = formData(mm.body), vit = {}; $$('[data-v]', mm.body).forEach(el => { if (el.value !== '') vit[el.dataset.v] = el.value.replace(',', '.'); });
          if (!f.id_dokter) { toast('Pilih dokter.', 'err'); return; }
          const r = await AM('antrean.daftar', { no_rm: pilih.no_rm, id_dokter: f.id_dokter, keluhan: f.keluhan, vital: vit }); mm.close();
          const d = r.data; modal({ title: 'Antrean Dibuat', footer: false, body: '<div class="center"><div class="muted small">Nomor antrean</div><div style="font-size:52px;font-weight:800;color:var(--primary);line-height:1.1">' + esc(d.no_antrean) + '</div><p><b>' + esc(d.nama) + '</b><br>' + esc(d.dokter) + ' · ' + esc(d.poli) + '<br><span class="muted small">Perkiraan ' + esc(d.estimasi_menunggu) + ' pasien di depan</span></p>' + (d.wa === 'terkirim' ? badge('WhatsApp terkirim', 'ok') : d.wa === 'simulasi' ? badge('WhatsApp: mode simulasi', 'warn') : '') + '</div>' + (d.peringatan && d.peringatan.length ? '<div class="alert warn" style="margin-top:12px">' + ic('alert') + '<span>' + d.peringatan.map(esc).join('<br>') + '</span></div>' : '') });
          if (S.page === 'antrean') S.aqLoad(true);
        }
      }]
    });
    const dr = () => {
      $('#df-pas', m.body).innerHTML = pilih ? '<div class="card pt-card" style="margin-bottom:12px;background:var(--surface-2)"><div class="avatar">' + esc(initials(pilih.nama)) + '</div><div style="flex:1"><b>' + esc(pilih.nama) + '</b> <span class="muted small">' + esc(pilih.umur) + ' th · ' + esc(pilih.jenis_kelamin) + '</span><div class="small muted mono">' + esc(pilih.no_rm) + ' · ' + esc(String(pilih.penjamin).toUpperCase()) + '</div>' + (pilih.alergi ? '<span class="chip err">' + ic('alert', 'sm') + 'Alergi: ' + esc(pilih.alergi) + '</span>' : '') + '</div><button class="btn sm" data-ubahpas>Ganti</button></div>'
        : '<div class="field"><label for="df-q">Cari pasien (nama / No. RM / NIK)</label><div class="inline" style="flex-wrap:nowrap"><input class="input" id="df-q" type="search" autocomplete="off"><button class="btn" data-baru>' + ic('plus', 'sm') + 'Baru</button></div></div><div id="df-res"></div>';
      const ub = $('[data-ubahpas]', m.body); if (ub) ub.onclick = () => { pilih = null; dr(); };
      const bb = $('[data-baru]', m.body); if (bb) bb.onclick = () => pasienModal(null, p => { pilih = p; dr(); });
      const q = $('#df-q', m.body); if (q) { q.focus(); q.addEventListener('input', debounce(async () => { const t = q.value.trim(); if (t.length < 2) { $('#df-res', m.body).innerHTML = ''; return; } const rs = await A('pasien.cari', { q: t }, { quiet: true }).catch(() => []); m.res = rs; $('#df-res', m.body).innerHTML = rs.length ? rs.map((p, i) => '<button class="btn block" style="justify-content:flex-start;margin-bottom:6px" data-pick="' + i + '"><b>' + esc(p.nama) + '</b><span class="muted small mono">' + esc(p.no_rm) + ' · ' + esc(p.umur) + ' th</span></button>').join('') : '<p class="muted small">Tidak ditemukan. Klik “Baru” untuk mendaftarkan pasien baru.</p>'; $$('[data-pick]', m.body).forEach(b => b.onclick = () => { pilih = m.res[+b.dataset.pick]; dr(); }); }, 250)); }
    };
    dr();
  }).catch(() => { });
}

/* ============================================================
   PRATINJAU DOKUMEN (modal + iframe srcdoc — tidak pernah tab baru)
   ============================================================ */
async function previewDok(tipe, id, opt) {
  opt = opt || {};
  const d = await A('dokumen.preview', { tipe: tipe, id: id });
  const m = modal({
    title: d.judul || 'Pratinjau', size: 'xl', body: (d.salinan ? '<div class="alert info" style="margin-bottom:10px">' + ic('alert') + '<span>Ini adalah <b>SALINAN</b> (cetak ulang) dan dicatat di log audit.</span></div>' : '') + '<iframe class="preview-frame" id="pv-frame" sandbox="allow-same-origin allow-modals" title="Pratinjau dokumen"></iframe>',
    buttons: [{ label: 'Tutup', close: true }, {
      label: 'Unduh PDF', icon: 'download', fn: async () => { const p = await A('dokumen.pdf', { tipe: tipe, id: id }); dl(p.nama_file || d.nama_file || 'dokumen.pdf', b64blob(p.base64, 'application/pdf')); }
    }, {
      label: 'Cetak', icon: 'print', cls: 'primary', fn: async () => { if (opt.tandai) { await A('dokumen.cetak', { id: id }); } const f = $('#pv-frame'); f.contentWindow.focus(); f.contentWindow.print(); }
    }]
  });
  $('#pv-frame', m.body).srcdoc = d.html;
  return m;
}

/* ============================================================
   REKAM MEDIS ELEKTRONIK
   ============================================================ */
const ICD10 = [['A09', 'Diare dan gastroenteritis, diduga infeksi'], ['A01.0', 'Demam tifoid'], ['A90', 'Demam dengue'], ['A91', 'Demam berdarah dengue'], ['B34.9', 'Infeksi virus, tidak spesifik'], ['B35.4', 'Tinea corporis'], ['E11.9', 'Diabetes melitus tipe 2 tanpa komplikasi'], ['E78.5', 'Hiperlipidemia'], ['E66.9', 'Obesitas'], ['I10', 'Hipertensi esensial (primer)'], ['I25.9', 'Penyakit jantung iskemik kronik'], ['J00', 'Nasofaringitis akut (common cold)'], ['J02.9', 'Faringitis akut'], ['J03.9', 'Tonsilitis akut'], ['J06.9', 'ISPA akut'], ['J18.9', 'Pneumonia'], ['J20.9', 'Bronkitis akut'], ['J30.4', 'Rinitis alergi'], ['J45.9', 'Asma'], ['K02.1', 'Karies dentin'], ['K04.0', 'Pulpitis'], ['K05.1', 'Gingivitis kronis'], ['K08.1', 'Kehilangan gigi akibat kecelakaan/ekstraksi'], ['K21.9', 'GERD'], ['K29.7', 'Gastritis'], ['K30', 'Dispepsia'], ['K59.0', 'Konstipasi'], ['L20.9', 'Dermatitis atopik'], ['L23.9', 'Dermatitis kontak alergi'], ['L30.9', 'Dermatitis'], ['L02.9', 'Abses kulit'], ['L70.0', 'Akne vulgaris'], ['M54.5', 'Nyeri punggung bawah'], ['M79.1', 'Mialgia'], ['M10.9', 'Gout'], ['M19.9', 'Osteoartritis'], ['N39.0', 'Infeksi saluran kemih'], ['R05', 'Batuk'], ['R10.4', 'Nyeri perut'], ['R50.9', 'Demam, tidak spesifik'], ['R51', 'Sakit kepala'], ['R42', 'Pusing'], ['R11', 'Mual dan muntah'], ['S01.9', 'Luka terbuka kepala'], ['S61.9', 'Luka terbuka pergelangan tangan/tangan'], ['T14.1', 'Luka terbuka'], ['K35.8', 'Apendisitis akut'], ['K40.9', 'Hernia inguinalis'], ['H10.9', 'Konjungtivitis'], ['H66.9', 'Otitis media'], ['G43.9', 'Migrain'], ['D50.9', 'Anemia defisiensi besi'], ['Z00.0', 'Pemeriksaan kesehatan umum'], ['Z23', 'Imunisasi'], ['O80', 'Persalinan spontan'], ['Z34.9', 'Pengawasan kehamilan normal']];
const VITAL_FIELDS = [['td_sis', 'Sistolik', 'mmHg'], ['td_dia', 'Diastolik', 'mmHg'], ['suhu', 'Suhu', '°C'], ['nadi', 'Nadi', 'x/mnt'], ['spo2', 'SpO₂', '%'], ['bb', 'BB', 'kg'], ['tb', 'TB', 'cm']];
function vAbn(k, x) { x = parseFloat(x); if (isNaN(x)) return false; return { td_sis: x >= 140 || x < 90, td_dia: x >= 90 || x < 60, suhu: x >= 37.8 || x < 35.5, nadi: x > 100 || x < 60, spo2: x < 95 }[k] || false; }
function vitalTiles(v, editable) {
  v = v || {};
  return '<div class="vitals">' + VITAL_FIELDS.map(f => { const x = v[f[0]]; const abn = vAbn(f[0], x);
    return '<div class="vtile ' + (abn ? 'abn' : '') + '" data-vt="' + f[0] + '"><div class="l">' + f[1] + '</div>' + (editable ? '<input class="input" style="min-height:36px;padding:4px 8px;font-weight:700" inputmode="decimal" data-v="' + f[0] + '" value="' + esc(x === undefined || x === null ? '' : x) + '" aria-label="' + f[1] + ' (' + f[2] + ')">' : '<span class="v">' + (x === undefined || x === null || x === '' ? '—' : esc(x)) + '</span>') + '<span class="u">' + f[2] + '</span></div>'; }).join('') + '</div>';
}
function bmi(v) { v = v || {}; const bb = parseFloat(v.bb), tb = parseFloat(v.tb) / 100; return bb > 0 && tb > 0 ? (bb / (tb * tb)).toFixed(1) : null; }

PAGES.rme = async function (v, p) {
  const peran = S.user.peran;
  if (!p.id) {
    const d = await A('antrean.list', {});
    const rows = d.rows.filter(r => r.status !== 'selesai' && r.status !== 'batal' && (peran === PR ? r.status === 'menunggu' || r.status === 'dipanggil' : true) && (peran !== DR || r.id_dokter === S.user.user_id));
    v.innerHTML = '<div class="page-head"><div><h1>' + (peran === PR ? 'Tanda Vital Pasien' : 'Rekam Medis Elektronik') + '</h1><div class="sub">Pilih pasien dari antrean aktif.</div></div></div><div class="card"><div class="card-b flush">' +
      table([{ h: 'No.', f: r => '<span class="qno">' + esc(r.no_antrean) + '</span>' }, { h: 'Pasien', f: r => '<b>' + esc(r.nama) + '</b><div class="small muted">' + esc(r.dokter) + ' · ' + esc(r.keluhan || '') + '</div>' }, { h: 'Status', f: r => stAntrean(r.status) }, { h: 'Vital', f: r => r.vital_lengkap ? badge('Lengkap', 'ok') : badge('Belum', 'idle') }, { h: '', cls: 'right', f: r => '<button class="btn sm primary" data-act="abuka" data-k="' + r.id_kunjungan + '">' + (peran === PR ? 'Input vital' : 'Buka RME') + '</button>' }], rows, { empty: 'Tidak ada pasien aktif.' }) + '</div></div>';
    return;
  }
  const d = await A('rme.get', { id_kunjungan: p.id });
  S.rme = { d: d, dx: (d.pemeriksaan.diagnosis || []).map(x => ({ kode: x.kode, nama: x.nama })), rows: [], dirty: false, locked: !!d.pemeriksaan.terkunci };
  const ps = d.pasien, pm = d.pemeriksaan, locked = S.rme.locked, dok = peran === DR || peran === SA;
  S.rme.rows = (d.resep ? d.resep.items : []).map(i => ({ id_obat: i.id_obat, jumlah: i.jumlah, dosis: i.dosis, aturan_pakai: i.aturan_pakai }));
  const left = '<div class="card pt-card" style="flex-direction:column;align-items:flex-start"><div class="inline" style="flex-wrap:nowrap"><div class="avatar">' + esc(initials(ps.nama)) + '</div><div><b style="font-size:16px">' + esc(ps.nama) + '</b><div class="small muted mono">' + esc(ps.no_rm) + '</div></div></div>' +
    '<div class="small">' + esc(ps.umur) + ' th · ' + (ps.jenis_kelamin === 'L' ? 'Laki-laki' : 'Perempuan') + ' · Gol. darah ' + esc(ps.gol_darah || '—') + '</div><div class="small">' + badge(String(ps.penjamin).toUpperCase(), ps.penjamin === 'bpjs' ? 'info' : 'idle') + ' Kunjungan ke-' + esc(d.kunjungan_ke) + ' · Antrean <b>' + esc(d.antrean.no_antrean) + '</b></div>' +
    (ps.alergi ? '<div class="alert err" style="width:100%">' + ic('alert') + '<span><b>Alergi:</b> ' + esc(ps.alergi) + '</span></div>' : '<div class="small muted">Tidak ada alergi tercatat.</div>') + '<div class="small muted">' + esc(d.dokter.nama) + ' · ' + esc(d.dokter.poli) + '</div></div>' +
    '<div class="card" style="margin-top:14px"><div class="card-h"><h3>Tanda vital</h3>' + (pm.vital_oleh ? '<span class="small muted">oleh ' + esc(pm.vital_oleh) + '</span>' : '') + '</div><div class="card-b" id="vit-box">' + vitalTiles(pm.tanda_vital, !locked) + '<div class="small muted" style="margin-top:8px" id="vit-bmi">' + (bmi(pm.tanda_vital) ? 'IMT ' + bmi(pm.tanda_vital) + ' kg/m²' : '') + '</div>' + (locked ? '' : '<button class="btn block" style="margin-top:10px" data-act="rvital">' + ic('check', 'sm') + 'Simpan tanda vital</button>') + '</div></div>' +
    '<div class="card" style="margin-top:14px"><div class="card-h"><h3>Riwayat kunjungan</h3></div><div class="card-b flush">' + (d.riwayat.length ? d.riwayat.map(r => '<div class="qrow" style="display:block"><b class="small">' + tglId(r.tanggal) + '</b> <span class="muted small">' + esc(r.dokter) + '</span><div class="small">' + esc(r.diagnosis || r.keluhan || '—') + '</div></div>').join('') : empty('Belum ada riwayat.')) + '</div></div>';
  let right = '';
  if (dok) {
    const tin = (S.tarifTin = S.tarifTin || null);
    right = (locked ? '<div class="lockbar" style="margin-bottom:12px">' + ic('lock') + 'RME terkunci pada ' + esc(pm.updated_at || '') + '. Koreksi hanya melalui addendum.</div>' : '<div class="inline small muted" style="margin-bottom:8px"><span id="rme-save">Belum ada perubahan</span></div>') +
      '<div class="card"><div class="card-b" id="rme-form">' +
      field('Keluhan utama', '<input class="input" data-r="keluhan" maxlength="800" value="' + esc(pm.keluhan) + '"' + (locked ? ' disabled' : '') + '>') +
      '<div class="soap-h">S — Subjektif (anamnesis)</div>' + field('', '<textarea class="textarea" data-r="anamnesis" placeholder="Riwayat penyakit sekarang, riwayat penyakit dahulu, obat yang dikonsumsi…"' + (locked ? ' disabled' : '') + '>' + esc(pm.anamnesis) + '</textarea>') +
      '<div class="soap-h">O — Objektif (pemeriksaan fisik)</div>' + field('', '<textarea class="textarea" data-r="pemeriksaan_fisik"' + (locked ? ' disabled' : '') + '>' + esc(pm.pemeriksaan_fisik) + '</textarea>') +
      '<div class="soap-h">A — Asesmen (diagnosis ICD-10)</div><div class="field rel"><div class="inline" id="dx-chips" style="margin-bottom:6px"></div>' + (locked ? '' : '<input class="input" id="dx-q" placeholder="Cari kode atau nama diagnosis, mis. J06 / ISPA…" autocomplete="off" aria-label="Cari diagnosis"><div class="sugg hidden" id="dx-sugg"></div>') + '</div>' +
      '<div class="soap-h">P — Rencana</div>' + field('', '<textarea class="textarea" data-r="rencana" style="min-height:70px"' + (locked ? ' disabled' : '') + '>' + esc(pm.rencana) + '</textarea>') +
      field('Catatan dokter', '<textarea class="textarea" data-r="catatan_dokter" style="min-height:60px"' + (locked ? ' disabled' : '') + '>' + esc(pm.catatan_dokter) + '</textarea>') +
      '<div class="soap-h">Tindakan / layanan</div><div id="tin-box" class="inline"></div></div></div>' +
      '<div class="card" style="margin-top:14px"><div class="card-h"><h3>' + ic('pill', 'sm') + ' E-Resep</h3><span id="rx-st"></span></div><div class="card-b" id="rx-box"></div></div>' +
      '<div id="odc-box"></div>' +
      '<div class="card" style="margin-top:14px"><div class="card-h"><h3>Addendum &amp; surat</h3><div class="inline">' + '<button class="btn sm" data-act="rsurat">' + ic('file', 'sm') + 'Buat surat</button>' + '<button class="btn sm" data-act="rresume">' + ic('print', 'sm') + 'Resume medis</button>' + (locked ? '<button class="btn sm" data-act="radd">' + ic('edit', 'sm') + 'Tambah addendum</button>' : '') + '</div></div><div class="card-b" id="add-box"></div></div>' +
      (locked ? '' : '<div class="inline" style="margin-top:14px;justify-content:flex-end"><button class="btn" data-act="rdraf">Simpan draf</button><button class="btn primary" data-act="rkunci">' + ic('lock', 'sm') + 'Selesai &amp; kunci RME</button></div>');
  } else {
    right = '<div class="card"><div class="card-b"><h3 style="margin-bottom:8px">Keluhan</h3><p>' + esc(pm.keluhan || '—') + '</p><div class="alert info" style="margin-top:12px">' + ic('pulse') + '<span>Isi tanda vital di panel kiri lalu simpan. Dokter akan melihatnya saat pemeriksaan.</span></div></div></div>';
  }
  v.innerHTML = '<div class="page-head"><div><h1>' + (peran === PR ? 'Tanda Vital' : 'Rekam Medis') + ' — ' + esc(ps.nama) + '</h1><div class="sub">Kunjungan ' + tglId(d.kunjungan.tanggal) + ' · status ' + esc(d.kunjungan.status) + '</div></div><button class="btn" data-act="nav" data-page="' + (peran === PR ? 'antrean' : 'antrean') + '">Kembali ke antrean</button></div><div class="rme"><div>' + left + '</div><div>' + right + '</div></div>';
  $('#vit-box').addEventListener('input', e => { if (!e.target.dataset.v) return; const t = e.target.closest('.vtile'); t.classList.toggle('abn', vAbn(e.target.dataset.v, e.target.value)); const vv = {}; $$('[data-v]', v).forEach(x => vv[x.dataset.v] = x.value); const b = bmi(vv); $('#vit-bmi').textContent = b ? 'IMT ' + b + ' kg/m²' : ''; });
  if (!dok) return;
  drawDx(); drawResep(); drawAdd(); drawOdc();
  const tar = await A('tarif.list', {}, { quiet: true }).catch(() => []);
  const tinSel = (pm.tindakan || []).map(String);
  $('#tin-box').innerHTML = tar.filter(t => t.aktif === 'ya' && t.kategori !== 'rawat jalan').map(t => '<label class="chk chip" style="min-height:36px;cursor:pointer"><input type="checkbox" data-tin="' + esc(t.id_layanan) + '" ' + (tinSel.indexOf(t.id_layanan) >= 0 ? 'checked' : '') + (locked ? ' disabled' : '') + '>' + esc(t.nama_layanan) + ' <span class="muted">' + rp(t.tarif) + '</span></label>').join('') || '<span class="muted small">Tidak ada tarif tindakan.</span>';
  if (!locked) {
    $('#rme-form').addEventListener('input', () => { S.rme.dirty = true; $('#rme-save').textContent = 'Perubahan belum disimpan…'; });
    $('#tin-box').addEventListener('change', () => { S.rme.dirty = true; });
    const q = $('#dx-q'), sg = $('#dx-sugg');
    q.addEventListener('input', () => { const t = q.value.trim().toLowerCase(); if (t.length < 2) { sg.classList.add('hidden'); return; } const hit = ICD10.filter(x => x[0].toLowerCase().indexOf(t) >= 0 || x[1].toLowerCase().indexOf(t) >= 0).slice(0, 8); sg.innerHTML = hit.map((x, i) => '<button type="button" data-dx="' + i + '"><b class="mono">' + esc(x[0]) + '</b> ' + esc(x[1]) + '</button>').join('') + '<button type="button" data-dxfree="1">Gunakan teks bebas: “' + esc(q.value.trim()) + '”</button>'; sg._hit = hit; sg.classList.remove('hidden'); });
    sg.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const x = b.dataset.dx !== undefined ? sg._hit[+b.dataset.dx] : ['', q.value.trim()]; if (!S.rme.dx.some(y => y.kode === x[0] && y.nama === x[1])) { S.rme.dx.push({ kode: x[0], nama: x[1] }); S.rme.dirty = true; } q.value = ''; sg.classList.add('hidden'); drawDx(); });
    addTimer(autosaveRme, 25000);
  }
};
function drawDx() {
  $('#dx-chips').innerHTML = S.rme.dx.length ? S.rme.dx.map((x, i) => '<span class="chip">' + (i === 0 ? '<b>Primer</b> ' : '') + (x.kode ? '<b class="mono">' + esc(x.kode) + '</b> ' : '') + esc(x.nama) + (S.rme.locked ? '' : ' <button type="button" data-act="rdxdel" data-i="' + i + '" aria-label="Hapus diagnosis">' + ic('x', 'sm') + '</button>') + '</span>').join('') : '<span class="muted small">Belum ada diagnosis.</span>';
}
ACT.rdxdel = d => { S.rme.dx.splice(+d.i, 1); S.rme.dirty = true; drawDx(); };
function rmePayload(final) {
  const f = {}; $$('[data-r]', $('#rme-form')).forEach(el => f[el.dataset.r] = el.value);
  f.id_kunjungan = S.params.id; f.diagnosis = S.rme.dx; f.tindakan = $$('[data-tin]:checked').map(x => x.dataset.tin); if (final) f.final = true; return f;
}
async function autosaveRme() {
  if (S.page !== 'rme' || !S.rme || S.rme.locked || !S.rme.dirty || !$('#rme-form')) return;
  try { await A('rme.simpan', rmePayload(false), { quiet: true }); S.rme.dirty = false; $('#rme-save').textContent = 'Draf tersimpan otomatis ' + new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', timeZone: TZ }); } catch (e) { $('#rme-save').textContent = 'Gagal menyimpan otomatis — periksa koneksi.'; }
}
ACT.rdraf = async () => { await A('rme.simpan', rmePayload(false), { msg: true }); S.rme.dirty = false; $('#rme-save').textContent = 'Draf tersimpan.'; };
ACT.rvital = async () => { const vv = {}; $$('[data-v]', $('#vit-box')).forEach(x => { if (x.value !== '') vv[x.dataset.v] = x.value.replace(',', '.'); }); await A('rme.vital', { id_kunjungan: S.params.id, vital: vv }, { msg: true }); };
ACT.rkunci = async () => {
  if (!(await confirmBox('Kunci RME', 'Setelah dikunci, catatan tidak dapat diubah (hanya addendum). Pastikan diagnosis, anamnesis, dan resep sudah benar.', 'Ya, kunci RME'))) return;
  if (S.rme.rxDirty) { toast('Resep belum disimpan. Klik “Simpan resep” dahulu.', 'warn'); return; }
  const r = await AM('rme.simpan', rmePayload(true)); toast(r.message || 'RME terkunci.', 'ok'); navigateTo('rme', S.params);
};

/* e-resep */
async function obatList() { if (!S.obat || Date.now() - S.obat.t > 60000) { const d = await A('obat.list', {}, { quiet: true }); S.obat = { t: Date.now(), list: d.obat }; } return S.obat.list; }
async function drawResep() {
  const box = $('#rx-box'); if (!box) return; const list = await obatList().catch(() => []); const d = S.rme.d, lock = S.rme.locked || (d.resep && d.resep.status === 'diserahkan');
  $('#rx-st').innerHTML = d.resep ? badge(d.resep.no_resep + ' · ' + d.resep.status, d.resep.status === 'diserahkan' ? 'ok' : 'info') : '';
  const rows = S.rme.rows;
  box.innerHTML = (rows.length ? '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Obat</th><th style="width:90px">Jumlah</th><th>Dosis</th><th>Aturan pakai</th><th></th></tr></thead><tbody>' + rows.map((r, i) => { const o = list.find(x => x.id_obat === r.id_obat) || {};
    return '<tr><td><select class="select" data-rx="id_obat" data-i="' + i + '"' + (lock ? ' disabled' : '') + '>' + opts(list.map(x => ({ v: x.id_obat, l: x.nama + ' — stok ' + x.stok + ' ' + x.satuan })), r.id_obat, 'Pilih obat') + '</select></td><td><input class="input" type="number" min="1" data-rx="jumlah" data-i="' + i + '" value="' + esc(r.jumlah) + '"' + (lock ? ' disabled' : '') + '></td><td><input class="input" data-rx="dosis" data-i="' + i + '" value="' + esc(r.dosis) + '" placeholder="1 tablet"' + (lock ? ' disabled' : '') + '></td><td><input class="input" data-rx="aturan_pakai" data-i="' + i + '" value="' + esc(r.aturan_pakai) + '" placeholder="3 x 1 sesudah makan"' + (lock ? ' disabled' : '') + '></td><td>' + (lock ? '' : '<button class="btn sm icon-only" data-act="rxdel" data-i="' + i + '" aria-label="Hapus baris">' + ic('trash', 'sm') + '</button>') + '</td></tr>'; }).join('') + '</tbody></table></div>' : '<p class="muted small">Belum ada obat pada resep.</p>') +
    (lock ? (d.resep && d.resep.status === 'diserahkan' ? '<div class="small muted" style="margin-top:8px">Resep sudah diserahkan farmasi.</div>' : '') : '<div class="inline" style="margin-top:10px"><button class="btn sm" data-act="rxadd">' + ic('plus', 'sm') + 'Tambah obat</button><button class="btn sm primary" data-act="rxsave">Simpan resep</button></div>');
  $$('[data-rx]', box).forEach(el => el.addEventListener('change', () => { S.rme.rows[+el.dataset.i][el.dataset.rx] = el.value; S.rme.rxDirty = true; }));
  $$('[data-rx]', box).forEach(el => el.addEventListener('input', () => { S.rme.rows[+el.dataset.i][el.dataset.rx] = el.value; S.rme.rxDirty = true; }));
}
ACT.rxadd = () => { S.rme.rows.push({ id_obat: '', jumlah: 1, dosis: '', aturan_pakai: '' }); S.rme.rxDirty = true; drawResep(); };
ACT.rxdel = d => { S.rme.rows.splice(+d.i, 1); S.rme.rxDirty = true; drawResep(); };
ACT.rxsave = async () => {
  const items = S.rme.rows.filter(r => r.id_obat).map(r => ({ id_obat: r.id_obat, jumlah: parseInt(r.jumlah, 10), dosis: r.dosis, aturan_pakai: r.aturan_pakai }));
  let r = await AM('resep.simpan', { id_kunjungan: S.params.id, items: items });
  if (r.data && r.data.perlu_konfirmasi) {
    const ok = await confirmBox('Peringatan alergi / interaksi', r.data.peringatan.join(' • ') + ' — Tetap simpan resep ini?', 'Tetap simpan', true); if (!ok) return;
    r = await AM('resep.simpan', { id_kunjungan: S.params.id, items: items, konfirmasi: true });
  }
  toast(r.message, 'ok'); S.rme.rxDirty = false; const g = await A('rme.get', { id_kunjungan: S.params.id }, { quiet: true }); S.rme.d.resep = g.resep; drawResep();
};
function drawAdd() {
  const d = S.rme.d, b = $('#add-box'); if (!b) return;
  b.innerHTML = (d.addendum.length ? d.addendum.map(a => '<div class="addendum"><div class="small muted">' + esc(a.timestamp) + ' · ' + esc(a.oleh) + ' · alasan: ' + esc(a.alasan) + '</div><div>' + esc(a.isi) + '</div></div>').join('') : '<span class="muted small">Belum ada addendum.</span>') +
    (d.surat.length ? '<div style="margin-top:10px">' + d.surat.map(s => '<button class="btn sm" style="margin:2px" data-act="rsuratv" data-id="' + esc(s.id_surat) + '">' + ic('file', 'sm') + esc(s.nomor_surat) + '</button>').join('') + '</div>' : '');
}
ACT.rsuratv = d => previewDok('surat', d.id);
ACT.rresume = () => previewDok('resume', S.params.id);
ACT.rsurat = () => suratModal(S.params.id, async () => { const g = await A('rme.get', { id_kunjungan: S.params.id }, { quiet: true }); S.rme.d.surat = g.surat; drawAdd(); });
ACT.radd = () => modal({ title: 'Tambah Addendum', body: '<div class="alert info" style="margin-bottom:12px">' + ic('lock') + '<span>RME terkunci. Addendum menambahkan catatan tanpa mengubah isi asli.</span></div>' + field('Isi addendum *', '<textarea class="textarea" data-f="isi"></textarea>') + field('Alasan koreksi *', '<input class="input" data-f="alasan" maxlength="200">'), buttons: [{ label: 'Batal', close: true }, { label: 'Simpan addendum', cls: 'primary', fn: async m => { const f = formData(m.body); await A('rme.addendum', { id_kunjungan: S.params.id, isi: f.isi, alasan: f.alasan }, { msg: true }); m.close(); navigateTo('rme', S.params); } }] });
function drawOdc() {
  const d = S.rme.d, box = $('#odc-box'); if (!box) return;
  if (!(d.odc || /ODC/i.test(d.kunjungan.layanan || '') || S.user.kode_antrean === 'O')) { box.innerHTML = ''; return; }
  const o = d.odc || {}, lock = S.rme.locked;
  box.innerHTML = '<div class="card" style="margin-top:14px"><div class="card-h"><h3>Rawat inap sehari (ODC)</h3></div><div class="card-b"><div class="row">' + field('Jam masuk', '<input class="input" type="time" data-o="jam_masuk" value="' + esc(o.jam_masuk) + '">') + field('Jam keluar', '<input class="input" type="time" data-o="jam_keluar" value="' + esc(o.jam_keluar) + '">') + '</div>' + field('Catatan observasi', '<textarea class="textarea" data-o="catatan_observasi">' + esc(o.catatan_observasi) + '</textarea>') + '<button class="btn sm" data-act="odcsave">Simpan catatan ODC</button></div></div>';
}
ACT.odcsave = async () => { const f = { id_kunjungan: S.params.id }; $$('[data-o]').forEach(x => f[x.dataset.o] = x.value); await A('rme.odc', f, { msg: true }); };

/* ============================================================
   FARMASI
   ============================================================ */
PAGES.farmasi = async function (v) {
  const can = S.user.peran === AP || S.user.peran === SA;
  v.innerHTML = '<div class="page-head"><div><h1>Farmasi &amp; E-Resep</h1><div class="sub">Resep masuk dari dokter. Stok dipotong otomatis dengan metode FEFO saat diserahkan.</div></div></div><div id="rx-list"></div>';
  const draw = async q => {
    const d = await A('resep.antrean', {}, { quiet: !!q }); if (S.page !== 'farmasi') return; S.rxData = d;
    $('#rx-list').innerHTML = d.length ? '<div class="grid g-2">' + d.map((r, i) => {
      const kurang = r.items.some(x => !x.cukup);
      return '<div class="card"><div class="card-h"><div><b style="font-size:16px;color:var(--primary)">' + esc(r.no_antrean) + '</b> · <b>' + esc(r.nama) + '</b><div class="small muted mono">' + esc(r.no_resep) + ' · ' + esc(r.dokter) + '</div></div>' + badge(r.status === 'dibuat' ? 'Baru' : r.status === 'disiapkan' ? 'Disiapkan' : r.status, r.status === 'dibuat' ? 'warn' : 'info') + '</div><div class="card-b">' +
        (r.alergi ? '<div class="alert err" style="margin-bottom:10px">' + ic('alert') + '<span><b>Alergi:</b> ' + esc(r.alergi) + '</span></div>' : '') +
        table([{ h: 'Obat', f: x => '<b>' + esc(x.nama) + '</b><div class="small muted">' + esc(x.dosis) + ' · ' + esc(x.aturan_pakai) + '</div>' }, { h: 'Jml', cls: 'right mono', f: x => esc(x.jumlah) + ' ' + esc(x.satuan) }, { h: 'Stok', cls: 'right mono', f: x => x.cukup ? esc(x.stok) : '<span class="badge b-err">Kurang (' + esc(x.stok) + ')</span>' }, { h: 'Batch FEFO', f: x => '<span class="small mono">' + esc(x.batch || '—') + '</span>' }], r.items, { stack: false }) +
        (r.catatan_apoteker ? '<p class="small muted" style="margin-top:8px">Catatan: ' + esc(r.catatan_apoteker) + '</p>' : '') +
        '<div class="inline" style="margin-top:12px;justify-content:flex-end"><button class="btn sm" data-act="rxprint" data-i="' + i + '">' + ic('print', 'sm') + 'Cetak resep</button>' + (can && r.status !== 'diserahkan' ? (r.status === 'dibuat' ? '<button class="btn sm" data-act="rxprep" data-i="' + i + '">Siapkan</button>' : '') + '<button class="btn sm primary" data-act="rxgive" data-i="' + i + '"' + (kurang ? ' disabled title="Stok tidak mencukupi"' : '') + '>' + ic('check', 'sm') + 'Serahkan ke pasien</button>' : '') + '</div></div></div>';
    }).join('') + '</div>' : '<div class="card">' + empty('Tidak ada resep yang menunggu.', 'pill') + '</div>';
  };
  S.rxDraw = draw; await draw(); addTimer(() => draw(true).catch(() => { }), 12000);
};
ACT.rxprint = d => previewDok('resep', S.rxData[+d.i].id_resep);
ACT.rxprep = async d => { await A('resep.status', { id_resep: S.rxData[+d.i].id_resep, status: 'disiapkan' }, { msg: true }); S.rxDraw(true); };
ACT.rxgive = async d => { const r = S.rxData[+d.i]; if (!(await confirmBox('Serahkan resep ' + r.no_resep, 'Stok ' + r.items.length + ' obat akan dipotong (FEFO) dan pasien diteruskan ke kasir. Pastikan etiket dan edukasi sudah diberikan.', 'Serahkan'))) return; await A('resep.serahkan', { id_resep: r.id_resep }, { msg: true }); S.obat = null; S.rxDraw(true); };

/* ============================================================
   KASIR
   ============================================================ */
const METODE = { tunai: 'Tunai', qris: 'QRIS', transfer: 'Transfer', kartu: 'Kartu', klaim: 'Klaim' };
PAGES.kasir = async function (v) {
  v.innerHTML = '<div class="page-head"><div><h1>Kasir</h1><div class="sub" id="ks-sub"></div></div></div><div class="grid g-21" style="align-items:start"><div><div class="card"><div class="card-h"><h3>Menunggu pembayaran</h3><span class="small muted" id="ks-far"></span></div><div class="card-b flush" id="ks-q"></div></div><div class="card" style="margin-top:14px"><div class="card-h"><h3>Transaksi hari ini</h3></div><div class="card-b flush" id="ks-h"></div></div></div><div class="card" id="ks-det"><div class="card-b">' + empty('Pilih pasien dari daftar untuk menampilkan tagihan.', 'wallet') + '</div></div></div>';
  const draw = async q => {
    const d = await A('kasir.antrean', {}, { quiet: !!q }); if (S.page !== 'kasir') return; S.ks = d;
    $('#ks-sub').textContent = d.ringkasan.nota + ' nota · Tunai ' + rp(d.ringkasan.tunai) + ' · Non-tunai ' + rp(d.ringkasan.non_tunai);
    $('#ks-far').textContent = d.farmasi_menunggu ? d.farmasi_menunggu + ' masih di farmasi' : '';
    $('#ks-q').innerHTML = d.antrean.length ? d.antrean.map((a, i) => '<button class="qrow btn" style="width:100%;border:0;border-bottom:1px solid var(--border);border-radius:0;justify-content:flex-start;text-align:left;min-height:56px;background:' + (S.ksSel === a.id_kunjungan ? 'var(--primary-50)' : 'transparent') + '" data-act="kspilih" data-k="' + a.id_kunjungan + '"><span class="qno">' + esc(a.no_antrean) + '</span><span><b>' + esc(a.nama) + '</b><div class="small muted">' + esc(a.dokter) + ' · ' + esc(String(a.penjamin).toUpperCase()) + '</div></span></button>').join('') : empty('Tidak ada tagihan menunggu.', 'check');
    $('#ks-h').innerHTML = table([{ h: 'Kuitansi', f: r => '<span class="mono small">' + esc(r.no_kuitansi) + '</span><div class="small muted">' + esc(jam(r.waktu)) + ' · ' + esc(r.nama) + '</div>' }, { h: 'Total', cls: 'right mono', f: r => rp(r.total) }, { h: 'Metode', f: r => esc(METODE[r.metode_bayar] || r.metode_bayar) + (r.status === 'batal' ? ' ' + badge('Batal', 'err') : '') }, { h: '', cls: 'right nowrap', f: (r, i) => '<button class="btn sm icon-only" data-act="kskuit" data-i="' + i + '" aria-label="Kuitansi">' + ic('print', 'sm') + '</button>' + (r.status !== 'batal' ? ' <button class="btn sm icon-only" data-act="ksvoid" data-i="' + i + '" aria-label="Batalkan transaksi">' + ic('x', 'sm') + '</button>' : '') }], d.riwayat, { empty: 'Belum ada transaksi.', stack: false });
  };
  S.ksDraw = draw; await draw(); addTimer(() => draw(true).catch(() => { }), 15000);
};
ACT.kspilih = async d => {
  S.ksSel = d.k; const t = await A('kasir.tagihan', { id_kunjungan: d.k }); S.ksT = t; S.ksM = 'tunai'; S.ksDraw(true); drawTagihan();
};
function drawTagihan() {
  const t = S.ksT, box = $('#ks-det'); if (!box) return;
  const blok = t.pending_resep || !t.terkunci || t.transaksi;
  box.innerHTML = '<div class="card-h"><div><h3>' + esc(t.pasien.nama) + '</h3><div class="small muted">' + esc(t.no_antrean) + ' · ' + esc(t.dokter) + ' · ' + esc(String(t.pasien.penjamin).toUpperCase()) + '</div></div></div><div class="card-b">' +
    (t.pending_resep ? '<div class="alert warn" style="margin-bottom:10px">' + ic('alert') + '<span>Resep belum diserahkan farmasi — tagihan belum final.</span></div>' : '') + (!t.terkunci ? '<div class="alert warn" style="margin-bottom:10px">' + ic('alert') + '<span>RME belum dikunci dokter.</span></div>' : '') + (t.transaksi ? '<div class="alert ok" style="margin-bottom:10px">' + ic('check') + '<span>Sudah dibayar (' + esc(t.transaksi.no_kuitansi || '') + ').</span></div>' : '') +
    table([{ h: 'Item', f: i => '<b>' + esc(i.nama) + '</b>' + (i.ket ? '<div class="small muted">' + esc(i.ket) + '</div>' : '') }, { h: 'Qty', cls: 'right mono', f: i => esc(i.qty) }, { h: 'Harga', cls: 'right mono', f: i => rp(i.harga) }, { h: 'Subtotal', cls: 'right mono', f: i => rp(i.subtotal) }], t.items, { stack: false }) +
    '<div class="inline" style="justify-content:space-between;margin:12px 0"><span class="muted">Subtotal</span><b class="mono">' + rp(t.subtotal) + '</b></div>' +
    '<div class="row">' + field('Diskon (Rp)', '<input class="input" id="ks-dis" type="number" min="0" value="0">') + field('Alasan diskon', '<input class="input" id="ks-alasan" maxlength="120">', 'Wajib bila ada diskon.') + '</div>' +
    '<div class="field"><label>Metode pembayaran</label><div class="seg" id="ks-met" style="flex-wrap:wrap">' + Object.keys(METODE).map(m => '<button data-act="ksmet" data-m="' + m + '" class="' + (S.ksM === m ? 'active' : '') + '">' + METODE[m] + '</button>').join('') + '</div></div>' +
    '<div id="ks-cash">' + field('Uang diterima (Rp)', '<input class="input" id="ks-uang" type="number" min="0">') + '</div>' +
    '<div class="card" style="background:var(--surface-2);padding:14px;margin:6px 0 14px"><div class="inline" style="justify-content:space-between"><span class="muted">Total bayar</span><b class="mono" style="font-size:24px" id="ks-total">' + rp(t.subtotal) + '</b></div><div class="inline" style="justify-content:space-between"><span class="muted" id="ks-kl-l">Kembalian</span><b class="mono" id="ks-kl">Rp 0</b></div></div>' +
    '<button class="btn primary block" data-act="ksbayar"' + (blok ? ' disabled' : '') + '>' + ic('check', 'sm') + 'Proses pembayaran</button></div>';
  const upd = () => { const dis = Math.max(0, parseInt($('#ks-dis').value, 10) || 0), tot = Math.max(0, t.subtotal - dis), uang = parseInt(($('#ks-uang') || {}).value, 10) || 0; $('#ks-total').textContent = rp(tot); const kl = uang - tot; $('#ks-kl').textContent = rp(Math.max(0, kl)); $('#ks-kl').style.color = S.ksM === 'tunai' && uang && kl < 0 ? 'var(--err)' : ''; $('#ks-kl-l').textContent = S.ksM === 'tunai' && uang && kl < 0 ? 'Kurang' : 'Kembalian'; if (S.ksM === 'tunai' && uang && kl < 0) $('#ks-kl').textContent = rp(-kl); $('#ks-cash').classList.toggle('hidden', S.ksM !== 'tunai'); };
  box.addEventListener('input', upd); S.ksUpd = upd; upd();
}
ACT.ksmet = d => { S.ksM = d.m; $$('#ks-met button').forEach(b => b.classList.toggle('active', b.dataset.m === d.m)); S.ksUpd(); };
ACT.ksbayar = async () => {
  const t = S.ksT, dis = parseInt($('#ks-dis').value, 10) || 0, tot = t.subtotal - dis;
  const pay = { id_kunjungan: S.ksSel, metode: S.ksM, diskon: dis, alasan_diskon: $('#ks-alasan').value };
  if (dis > 0 && !pay.alasan_diskon.trim()) { toast('Isi alasan diskon.', 'err'); return; }
  if (S.ksM === 'tunai') { pay.uang_diterima = parseInt($('#ks-uang').value, 10) || 0; if (pay.uang_diterima < tot) { toast('Uang diterima kurang dari total.', 'err'); return; } }
  const r = await AM('kasir.bayar', pay); toast(r.message || 'Pembayaran berhasil.', 'ok'); S.ksSel = null;
  $('#ks-det').innerHTML = '<div class="card-b">' + empty('Pilih pasien dari daftar untuk menampilkan tagihan.', 'wallet') + '</div>'; S.ksDraw(true);
  if (r.data && r.data.id_transaksi) previewDok('kuitansi', r.data.id_transaksi, { tandai: false });
};
ACT.kskuit = d => previewDok('kuitansi', S.ks.riwayat[+d.i].id_transaksi, { tandai: true });
ACT.ksvoid = d => { const r = S.ks.riwayat[+d.i]; modal({ title: 'Batalkan transaksi ' + r.no_kuitansi, body: '<div class="alert warn" style="margin-bottom:12px">' + ic('alert') + '<span>Pembatalan oleh kasir memerlukan persetujuan Super Admin. Super Admin membatalkan langsung.</span></div>' + field('Alasan pembatalan *', '<textarea class="textarea" data-f="alasan"></textarea>'), buttons: [{ label: 'Tutup', close: true }, { label: 'Ajukan pembatalan', cls: 'danger', fn: async m => { const f = formData(m.body); const x = await AM('kasir.void', { id_transaksi: r.id_transaksi, alasan: f.alasan }); toast(x.message, 'ok'); m.close(); S.ksDraw(true); } }] }); };

/* ============================================================
   INVENTARIS OBAT (FEFO)
   ============================================================ */
const ST_OBAT = { HABIS: 'err', KRITIS: 'err', MENIPIS: 'warn', AMAN: 'ok' };
const WARNA = { merah: 'err', kuning: 'warn', hijau: 'ok' };
PAGES.inventaris = async function (v) {
  const can = S.user.peran === SA || S.user.peran === AP; S.inv = S.inv || { q: '', kat: '', st: '', tab: 'stok', open: {} };
  v.innerHTML = '<div class="page-head"><div><h1>Inventaris Obat</h1><div class="sub">Stok per batch dengan urutan FEFO (First Expired, First Out).</div></div><div class="inline">' + (can ? '<button class="btn" data-act="obbaru">' + ic('plus', 'sm') + 'Obat baru</button><button class="btn primary" data-act="obmasuk">' + ic('download', 'sm') + 'Stok masuk</button>' : '') + '<button class="btn" data-act="obxls">' + ic('download', 'sm') + 'Ekspor Excel</button></div></div>' +
    '<div class="grid g-kpi" id="inv-k" style="margin-bottom:14px"></div><div class="tabs"><button class="tab ' + (S.inv.tab === 'stok' ? 'active' : '') + '" data-act="invtab" data-t="stok">Stok &amp; batch</button>' + (can ? '<button class="tab ' + (S.inv.tab === 'mutasi' ? 'active' : '') + '" data-act="invtab" data-t="mutasi">Riwayat mutasi</button>' : '') + '</div><div id="inv-body"></div>';
  await invLoad();
};
async function invLoad() {
  S.obat = null; const d = await A('obat.list', {}); S.obat = { t: Date.now(), list: d.obat }; S.invD = d; const r = d.ringkasan;
  $('#inv-k').innerHTML = [['SKU aktif', r.sku, 'box', ''], ['Stok menipis', r.menipis, 'alert', r.menipis ? 'var(--warn)' : ''], ['Kedaluwarsa ≤30 hari', r.exp30, 'clock', r.exp30 ? 'var(--err)' : ''], ['Kedaluwarsa ≤90 hari', r.exp90, 'clock', ''], ['Sudah kedaluwarsa', r.kadaluwarsa, 'alert', r.kadaluwarsa ? 'var(--err)' : ''], ['Valuasi stok', r.valuasi === null || r.valuasi === undefined ? '—' : rp(r.valuasi), 'wallet', '']].map(x => '<div class="card kpi" style="padding:12px 16px"><div class="lbl">' + ic(x[2], 'sm') + x[0] + '</div><div class="val" style="font-size:22px;color:' + (x[3] || 'inherit') + '">' + (typeof x[1] === 'number' ? num(x[1]) : x[1]) + '</div></div>').join('');
  invBody();
}
ACT.invtab = d => { S.inv.tab = d.t; $$('.tabs .tab').forEach(b => b.classList.toggle('active', b.dataset.t === d.t)); invBody(); };
async function invBody() {
  const b = $('#inv-body'); if (!b) return;
  if (S.inv.tab === 'mutasi') {
    b.innerHTML = '<div class="card"><div class="card-h"><h3>Mutasi stok 30 hari terakhir</h3></div><div class="card-b flush">' + skeleton(4) + '</div></div>';
    const m = await A('stok.mutasi', {}); if (S.inv.tab !== 'mutasi') return;
    $('#inv-body .card-b').innerHTML = table([{ h: 'Waktu', cls: 'mono nowrap', f: r => esc(String(r.tanggal).slice(0, 16)) }, { h: 'Obat', f: r => '<b>' + esc(r.obat) + '</b><div class="small muted mono">' + esc(r.no_batch) + '</div>' }, { h: 'Jenis', f: r => badge(r.jenis, r.jenis === 'masuk' ? 'ok' : r.jenis === 'keluar' ? 'info' : 'warn') }, { h: 'Qty', cls: 'right mono', f: r => (r.jenis === 'keluar' ? '−' : r.jenis === 'masuk' ? '+' : '') + esc(r.qty) }, { h: 'Referensi', f: r => esc(r.referensi || '') + '<div class="small muted">' + esc(r.alasan || '') + '</div>' }, { h: 'Oleh', f: r => esc(r.oleh) }], m, { empty: 'Belum ada mutasi.' });
    return;
  }
  const d = S.invD, can = S.user.peran === SA || S.user.peran === AP;
  b.innerHTML = '<div class="card"><div class="card-b"><div class="row"><input class="input" id="inv-q" type="search" placeholder="Cari nama obat…" value="' + esc(S.inv.q) + '" aria-label="Cari obat"><select class="select" id="inv-kat" aria-label="Kategori">' + opts(d.kategori, S.inv.kat, 'Semua kategori') + '</select><select class="select" id="inv-st" aria-label="Status stok">' + opts(['HABIS', 'KRITIS', 'MENIPIS', 'AMAN'], S.inv.st, 'Semua status') + '</select></div></div><div class="card-b flush" id="inv-t"></div></div>';
  const draw = () => {
    S.inv.q = $('#inv-q').value; S.inv.kat = $('#inv-kat').value; S.inv.st = $('#inv-st').value;
    const q = S.inv.q.toLowerCase(); S.invRows = d.obat.filter(o => (!q || o.nama.toLowerCase().indexOf(q) >= 0) && (!S.inv.kat || o.kategori === S.inv.kat) && (!S.inv.st || o.status === S.inv.st));
    $('#inv-t').innerHTML = table([
      { h: 'Obat', f: r => '<b>' + esc(r.nama) + '</b><div class="small muted">' + esc(r.kategori) + ' · ' + esc(r.bentuk || '') + (r.lokasi ? ' · ' + esc(r.lokasi) : '') + '</div>' },
      { h: 'Stok', cls: 'mono', f: r => '<b>' + num(r.stok) + '</b> ' + esc(r.satuan) + '<div class="small muted">min ' + num(r.stok_minimum) + '</div><div class="progress" style="width:90px;margin-top:4px"><i style="width:' + Math.min(100, r.stok_minimum ? Math.round(r.stok / (r.stok_minimum * 2) * 100) : 100) + '%;background:var(--' + (ST_OBAT[r.status] || 'ok') + ')"></i></div>' },
      { h: 'Status', f: r => badge(r.status, ST_OBAT[r.status]) },
      { h: 'Harga jual', cls: 'right mono', f: r => rp(r.harga_jual) },
      { h: 'Batch (FEFO)', f: (r, i) => r.batch.length ? '<button class="btn sm" data-act="obopen" data-id="' + esc(r.id_obat) + '" aria-expanded="' + !!S.inv.open[r.id_obat] + '">' + r.batch.length + ' batch ' + (S.inv.open[r.id_obat] ? '▲' : '▼') + '</button>' + (S.inv.open[r.id_obat] ? '<div style="margin-top:8px">' + r.batch.map(bt => '<div class="inline small" style="padding:6px 0;border-top:1px solid var(--border);justify-content:space-between"><span class="mono">' + esc(bt.no_batch) + '</span><span>' + badge(tglId(bt.exp) + ' · ' + bt.hari + ' hr', WARNA[bt.warna] || 'idle') + '</span><span class="mono"><b>' + esc(bt.sisa) + '</b></span>' + (can ? '<button class="btn sm" data-act="oprow" data-b="' + esc(bt.id_batch) + '" data-n="' + esc(r.nama + ' · ' + bt.no_batch) + '" data-s="' + esc(bt.sisa) + '">Opname</button>' : '') + '</div>').join('') + '</div>' : '') : '<span class="muted small">Tanpa batch</span>' },
      can ? { h: '', cls: 'right', f: (r, i) => '<button class="btn sm icon-only" data-act="obedit" data-i="' + i + '" aria-label="Ubah obat">' + ic('edit', 'sm') + '</button>' } : null
    ].filter(Boolean), S.invRows, { empty: 'Tidak ada obat yang sesuai.' });
  };
  draw(); $('#inv-q').addEventListener('input', debounce(draw, 200)); $('#inv-kat').addEventListener('change', draw); $('#inv-st').addEventListener('change', draw); S.invDraw = draw;
}
ACT.obopen = d => { S.inv.open[d.id] = !S.inv.open[d.id]; S.invDraw(); };
function obatModal(o) {
  o = o || {};
  modal({
    title: o.id_obat ? 'Ubah Obat' : 'Obat Baru', size: 'lg', body: '<div class="row">' + field('Nama obat *', '<input class="input" data-f="nama" maxlength="120" value="' + esc(o.nama) + '">') + field('Satuan *', '<input class="input" data-f="satuan" maxlength="20" placeholder="Tablet / Botol" value="' + esc(o.satuan) + '">') + '</div><div class="row">' + field('Kategori', '<input class="input" data-f="kategori" list="dl-kat" value="' + esc(o.kategori) + '"><datalist id="dl-kat">' + (S.invD.kategori || []).map(k => '<option value="' + esc(k) + '">').join('') + '</datalist>') + field('Bentuk sediaan', '<input class="input" data-f="bentuk" value="' + esc(o.bentuk) + '">') + '</div><div class="row">' + field('Stok minimum *', '<input class="input" type="number" min="0" data-f="stok_minimum" value="' + esc(o.stok_minimum === undefined ? 10 : o.stok_minimum) + '">') + field('Harga jual (Rp) *', '<input class="input" type="number" min="0" data-f="harga_jual" value="' + esc(o.harga_jual || 0) + '">') + '</div><div class="row">' + field('PBF / pemasok', '<input class="input" data-f="pbf" value="' + esc(o.pbf) + '">') + field('Lokasi rak', '<input class="input" data-f="lokasi" value="' + esc(o.lokasi) + '">') + '</div>',
    buttons: [{ label: 'Batal', close: true }, { label: 'Simpan', cls: 'primary', fn: async m => { const f = formData(m.body); if (o.id_obat) f.id_obat = o.id_obat; await A('obat.simpan', f, { msg: true }); m.close(); invLoad(); } }]
  });
}
ACT.obbaru = () => obatModal(null); ACT.obedit = d => obatModal(S.invRows[+d.i]);
ACT.obmasuk = () => {
  modal({
    title: 'Stok Masuk (Penerimaan Barang)', size: 'lg', body: field('Obat *', '<select class="select" data-f="id_obat">' + opts(S.invD.obat.map(o => ({ v: o.id_obat, l: o.nama + ' (' + o.satuan + ')' })), '', 'Pilih obat') + '</select>') + '<div class="row">' + field('No. batch *', '<input class="input" data-f="no_batch" maxlength="40">') + field('Tgl kedaluwarsa *', '<input class="input" type="date" data-f="tgl_kedaluwarsa" min="' + todayStr(1) + '">') + '</div><div class="row">' + field('Jumlah *', '<input class="input" type="number" min="1" data-f="qty">') + field('Harga beli /satuan (Rp)', '<input class="input" type="number" min="0" data-f="harga_beli">') + '</div>',
    buttons: [{ label: 'Batal', close: true }, { label: 'Simpan penerimaan', cls: 'primary', fn: async m => { const f = formData(m.body); await A('stok.masuk', f, { msg: true }); m.close(); invLoad(); } }]
  });
};
ACT.oprow = d => {
  const alasan = ['Pecah / Rusak saat penyiapan', 'Hilang', 'Kedaluwarsa dimusnahkan', 'Salah hitung sebelumnya', 'Selisih input penerimaan', 'Lainnya'];
  modal({
    title: 'Stok Opname', body: '<p class="muted small" style="margin-bottom:10px">' + esc(d.n) + ' · stok sistem <b>' + esc(d.s) + '</b></p>' + field('Stok fisik hasil hitung *', '<input class="input" type="number" min="0" data-f="stok_fisik">') + field('Alasan selisih *', '<select class="select" data-f="alasan">' + opts(alasan, '', 'Pilih alasan') + '</select>') + field('Catatan', '<input class="input" data-f="catatan" maxlength="200">') + '<div class="alert info">' + ic('shield') + '<span>Selisih besar (lebih dari 10% atau 5 unit) memerlukan persetujuan Super Admin sebelum stok berubah.</span></div>',
    buttons: [{ label: 'Batal', close: true }, { label: 'Simpan opname', cls: 'primary', fn: async m => { const f = formData(m.body); const r = await AM('stok.opname', { id_batch: d.b, stok_fisik: f.stok_fisik, alasan: f.alasan, catatan: f.catatan }); toast(r.message, r.data && r.data.diterapkan ? 'ok' : 'warn'); m.close(); invLoad(); } }]
  });
};
ACT.obxls = async () => {
  if (!window.XLSX) { toast('Pustaka Excel belum termuat. Periksa koneksi internet.', 'err'); return; }
  const rows = (S.invRows || S.invD.obat).map(o => ({ Obat: o.nama, Kategori: o.kategori, Satuan: o.satuan, Stok: o.stok, 'Stok minimum': o.stok_minimum, Status: o.status, 'Harga jual': o.harga_jual, Batch: o.batch.map(b => b.no_batch + ' (' + b.exp + '): ' + b.sisa).join('; ') }));
  const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(rows), 'Stok Obat'); dl('stok-obat-' + todayStr() + '.xlsx', new Blob([XLSX.write(wb, { bookType: 'xlsx', type: 'array' })], { type: 'application/octet-stream' }));
};

/* ============================================================
   JADWAL, CUTI, RESERVASI
   ============================================================ */
const HARI = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];
const ST_RES = { dijadwalkan: ['Dijadwalkan', 'info'], hadir: ['Hadir', 'ok'], batal: ['Batal', 'err'], tidak_hadir: ['Tidak hadir', 'warn'], terdampak: ['Terdampak jadwal', 'warn'] };
PAGES.jadwal = async function (v) {
  const can = S.user.peran === SA || S.user.peran === PR, isDr = S.user.peran === DR; S.jd = S.jd || { tab: 'jadwal' };
  v.innerHTML = '<div class="page-head"><div><h1>Jadwal &amp; Reservasi</h1><div class="sub">Jadwal praktik dokter, libur/cuti, dan reservasi pasien.</div></div></div><div class="tabs"><button class="tab" data-act="jtab" data-t="jadwal">Jadwal praktik</button><button class="tab" data-act="jtab" data-t="cuti">Libur &amp; cuti</button><button class="tab" data-act="jtab" data-t="reservasi">Reservasi</button></div><div id="jd-body"></div>';
  await jdLoad();
};
ACT.jtab = d => { S.jd.tab = d.t; jdDraw(); };
async function jdLoad() { S.jdD = await A('jadwal.list', {}); S.jdR = await A('reservasi.list', { dari: todayStr(), sampai: todayStr(30) }); jdDraw(); }
function jdDraw() {
  const b = $('#jd-body'); if (!b) return; const d = S.jdD, t = S.jd.tab, can = S.user.peran === SA || S.user.peran === PR, isDr = S.user.peran === DR;
  $$('.tabs .tab').forEach(x => x.classList.toggle('active', x.dataset.t === t));
  if (t === 'jadwal') {
    const rows = d.jadwal.slice().sort((a, c) => String(a.dokter).localeCompare(c.dokter) || HARI.indexOf(a.hari) - HARI.indexOf(c.hari)); S.jdRows = rows;
    b.innerHTML = '<div class="card"><div class="card-h"><h3>Jadwal mingguan</h3>' + (can || isDr ? '<button class="btn sm primary" data-act="jnew">' + ic('plus', 'sm') + (isDr ? 'Usulkan jadwal' : 'Tambah jadwal') + '</button>' : '') + '</div><div class="card-b flush">' + table([{ h: 'Dokter', f: r => '<b>' + esc(r.dokter) + '</b><div class="small muted">' + esc(r.poli) + '</div>' }, { h: 'Hari', f: r => esc(r.hari) }, { h: 'Jam', cls: 'mono', f: r => esc(r.jam_mulai) + '–' + esc(r.jam_selesai) }, { h: 'Kuota', cls: 'right mono', f: r => esc(r.kuota) }, { h: 'Status', f: r => badge(r.status === 'aktif' ? 'Aktif' : r.status === 'usulan' ? 'Menunggu persetujuan' : 'Nonaktif', r.status === 'aktif' ? 'ok' : r.status === 'usulan' ? 'warn' : 'idle') }, can ? { h: '', cls: 'right nowrap', f: (r, i) => '<button class="btn sm icon-only" data-act="jedit" data-i="' + i + '" aria-label="Ubah">' + ic('edit', 'sm') + '</button>' + (S.user.peran === SA ? ' <button class="btn sm icon-only" data-act="jdel" data-i="' + i + '" aria-label="Hapus">' + ic('trash', 'sm') + '</button>' : '') } : null].filter(Boolean), rows, { empty: 'Belum ada jadwal.' }) + '</div></div>';
  } else if (t === 'cuti') {
    b.innerHTML = '<div class="card"><div class="card-h"><h3>Libur / cuti dokter</h3>' + (can ? '<button class="btn sm primary" data-act="cnew">' + ic('plus', 'sm') + 'Catat cuti</button>' : '') + '</div><div class="card-b flush">' + table([{ h: 'Tanggal', f: r => tglId(r.tanggal) }, { h: 'Dokter', f: r => esc(r.dokter) }, { h: 'Alasan', f: r => esc(r.alasan) }, can ? { h: '', cls: 'right', f: (r, i) => '<button class="btn sm icon-only" data-act="cdel" data-i="' + i + '" aria-label="Hapus">' + ic('trash', 'sm') + '</button>' } : null].filter(Boolean), d.pengecualian, { empty: 'Tidak ada cuti terjadwal.' }) + '</div></div>';
  } else {
    b.innerHTML = '<div class="card"><div class="card-h"><h3>Reservasi 30 hari ke depan</h3>' + (can ? '<button class="btn sm primary" data-act="rnew">' + ic('plus', 'sm') + 'Reservasi baru</button>' : '') + '</div><div class="card-b flush">' + table([{ h: 'Waktu', cls: 'nowrap', f: r => tglId(r.tanggal) + '<div class="small muted mono">' + esc(r.jam) + '</div>' }, { h: 'Pasien', f: r => '<b>' + esc(r.nama) + '</b><div class="small muted mono">' + esc(r.no_rm) + '</div>' }, { h: 'Dokter', f: r => esc(r.dokter) + '<div class="small muted">' + esc(r.poli) + '</div>' }, { h: 'Jenis', f: r => esc(r.jenis) }, { h: 'Status', f: r => badge((ST_RES[r.status] || [r.status])[0], (ST_RES[r.status] || [0, 'idle'])[1]) }, can ? { h: '', cls: 'right', f: (r, i) => '<select class="select" style="min-height:36px;width:auto" data-act-change="rstat" data-i="' + i + '" aria-label="Ubah status">' + opts([{ v: '', l: 'Ubah…' }, { v: 'dijadwalkan', l: 'Dijadwalkan' }, { v: 'hadir', l: 'Hadir' }, { v: 'tidak_hadir', l: 'Tidak hadir' }, { v: 'batal', l: 'Batal' }], '') + '</select>' } : null].filter(Boolean), S.jdR, { empty: 'Belum ada reservasi.' }) + '</div></div>';
    $$('[data-act-change="rstat"]', b).forEach(sel => sel.addEventListener('change', run(async () => { if (!sel.value) return; await A('reservasi.status', { id_reservasi: S.jdR[+sel.dataset.i].id_reservasi, status: sel.value }, { msg: true }); await jdLoad(); })));
  }
}
function jadwalModal(j) {
  j = j || {}; const isDr = S.user.peran === DR, dok = S.jdD.dokter;
  modal({
    title: j.id_jadwal ? 'Ubah Jadwal' : (isDr ? 'Usulkan Jadwal' : 'Tambah Jadwal'), body: (isDr ? '' : field('Dokter *', '<select class="select" data-f="id_dokter">' + opts(dok.map(x => ({ v: x.user_id, l: x.nama })), j.id_dokter, 'Pilih dokter') + '</select>')) + '<div class="row">' + field('Hari *', '<select class="select" data-f="hari">' + opts(HARI, j.hari) + '</select>') + field('Kuota pasien *', '<input class="input" type="number" min="1" data-f="kuota" value="' + esc(j.kuota || 20) + '">') + '</div><div class="row">' + field('Jam mulai *', '<input class="input" type="time" data-f="jam_mulai" value="' + esc(j.jam_mulai || '08:00') + '">') + field('Jam selesai *', '<input class="input" type="time" data-f="jam_selesai" value="' + esc(j.jam_selesai || '12:00') + '">') + '</div>' + (isDr ? '<div class="alert info">' + ic('shield') + '<span>Usulan jadwal akan menunggu persetujuan admin.</span></div>' : field('Status', '<select class="select" data-f="status">' + opts([{ v: 'aktif', l: 'Aktif' }, { v: 'nonaktif', l: 'Nonaktif' }], j.status === 'nonaktif' ? 'nonaktif' : 'aktif') + '</select>')),
    buttons: [{ label: 'Batal', close: true }, { label: 'Simpan', cls: 'primary', fn: async m => { const f = formData(m.body); if (j.id_jadwal) f.id_jadwal = j.id_jadwal; await A('jadwal.simpan', f, { msg: true }); m.close(); jdLoad(); } }]
  });
}
ACT.jnew = () => jadwalModal(null); ACT.jedit = d => jadwalModal(S.jdRows[+d.i]);
ACT.jdel = async d => { const j = S.jdRows[+d.i]; if (!(await confirmBox('Hapus jadwal', 'Hapus jadwal ' + j.dokter + ' hari ' + j.hari + '?', 'Hapus', true))) return; await A('jadwal.hapus', { id_jadwal: j.id_jadwal }, { msg: true }); jdLoad(); };
ACT.cnew = () => modal({ title: 'Catat Libur / Cuti Dokter', body: field('Dokter *', '<select class="select" data-f="id_dokter">' + opts(S.jdD.dokter.map(x => ({ v: x.user_id, l: x.nama })), '', 'Pilih dokter') + '</select>') + field('Tanggal *', '<input class="input" type="date" data-f="tanggal" min="' + todayStr() + '">') + field('Alasan *', '<input class="input" data-f="alasan" maxlength="160">'), buttons: [{ label: 'Batal', close: true }, { label: 'Simpan', cls: 'primary', fn: async m => { await A('cuti.simpan', formData(m.body), { msg: true }); m.close(); jdLoad(); } }] });
ACT.cdel = async d => { await A('cuti.hapus', { id_pengecualian: S.jdD.pengecualian[+d.i].id_pengecualian }, { msg: true }); jdLoad(); };
ACT.rnew = () => {
  let pilih = null;
  const m = modal({
    title: 'Reservasi Baru', size: 'lg', body: '<div id="rs-pas"></div><div class="row">' + field('Dokter *', '<select class="select" data-f="id_dokter">' + opts(S.jdD.dokter.map(x => ({ v: x.user_id, l: x.nama + ' — ' + x.poli })), '', 'Pilih dokter') + '</select>') + field('Jenis', '<select class="select" data-f="jenis">' + opts([{ v: 'kontrol', l: 'Kontrol' }, { v: 'janji', l: 'Janji temu' }]) + '</select>') + '</div><div class="row">' + field('Tanggal *', '<input class="input" type="date" data-f="tanggal" min="' + todayStr() + '" value="' + todayStr(1) + '">') + field('Jam *', '<input class="input" type="time" data-f="jam" value="09:00">') + '</div>' + field('Catatan', '<input class="input" data-f="catatan" maxlength="160">'),
    buttons: [{ label: 'Batal', close: true }, { label: 'Simpan reservasi', cls: 'primary', fn: async mm => { if (!pilih) { toast('Pilih pasien.', 'err'); return; } const f = formData(mm.body); f.no_rm = pilih.no_rm; await A('reservasi.simpan', f, { msg: true }); mm.close(); jdLoad(); } }]
  });
  pasienPicker($('#rs-pas', m.body), p => { pilih = p; });
};
function pasienPicker(root, onPick) {
  let sel = null; const draw = () => {
    root.innerHTML = sel ? '<div class="card pt-card" style="margin-bottom:12px;background:var(--surface-2)"><div class="avatar">' + esc(initials(sel.nama)) + '</div><div style="flex:1"><b>' + esc(sel.nama) + '</b><div class="small muted mono">' + esc(sel.no_rm) + ' · ' + esc(sel.umur) + ' th</div></div><button class="btn sm" data-chg>Ganti</button></div>' : '<div class="field"><label>Cari pasien (nama / No. RM)</label><input class="input" type="search" data-q autocomplete="off"></div><div data-res></div>';
    const c = $('[data-chg]', root); if (c) c.onclick = () => { sel = null; onPick(null); draw(); };
    const q = $('[data-q]', root); if (q) q.addEventListener('input', debounce(async () => { const t = q.value.trim(); if (t.length < 2) return; const rs = await A('pasien.cari', { q: t }, { quiet: true }).catch(() => []); $('[data-res]', root).innerHTML = rs.map((p, i) => '<button class="btn block" style="justify-content:flex-start;margin-bottom:6px" data-i="' + i + '"><b>' + esc(p.nama) + '</b><span class="muted small mono">' + esc(p.no_rm) + '</span></button>').join('') || '<p class="muted small">Tidak ditemukan.</p>'; $$('[data-i]', root).forEach(b => b.onclick = () => { sel = rs[+b.dataset.i]; onPick(sel); draw(); }); }, 250));
  }; draw();
}

/* ============================================================
   TINDAK LANJUT PASIEN
   ============================================================ */
PAGES.tindak = async function (v) {
  const draw = async () => {
    const d = await A('tindak.list', {}); S.tl = d;
    const row = (r, k) => '<div class="qrow"><div style="flex:1;min-width:0"><b>' + esc(r.nama) + '</b> <span class="muted small mono">' + esc(r.no_rm) + '</span><div class="small muted">' + tglId(r.tanggal) + ' · ' + esc(r.jam) + ' · ' + esc(r.dokter) + (r.alasan ? ' · <b style="color:var(--warn)">' + esc(r.alasan) + '</b>' : '') + '</div></div>' + (r.pengingat_terkirim === 'ya' ? badge('Terkirim', 'ok') : '') +
      '<a class="btn sm icon-only" href="tel:' + esc(r.no_hp) + '" aria-label="Telepon">' + ic('phone', 'sm') + '</a><button class="btn sm" data-act="twa" data-k="' + k + '" data-id="' + esc(r.id_reservasi) + '"' + (r.consent === false ? ' disabled title="Pasien belum menyetujui WhatsApp"' : '') + '>' + ic('send', 'sm') + 'WhatsApp</button></div>';
    $('#tl-body').innerHTML = '<div class="grid g-2" style="align-items:start"><div class="card"><div class="card-h"><h3>Perlu tindak lanjut</h3><span class="badge b-warn">' + d.perlu.length + '</span></div><div class="card-b flush">' + (d.perlu.length ? d.perlu.map(r => row(r, 'perlu')).join('') : empty('Tidak ada yang perlu ditindaklanjuti.', 'check')) + '</div></div><div class="card"><div class="card-h"><h3>Kontrol besok (pengingat H-1)</h3><span class="badge b-info">' + d.besok.length + '</span></div><div class="card-b flush">' + (d.besok.length ? d.besok.map(r => row(r, 'besok')).join('') : empty('Tidak ada reservasi besok.', 'calendar')) + '</div></div></div>';
  };
  v.innerHTML = '<div class="page-head"><div><h1>Tindak Lanjut Pasien</h1><div class="sub">Reservasi terdampak perubahan jadwal dan pengingat kontrol. Pengingat otomatis dikirim pukul 16.00 WIB.</div></div></div><div id="tl-body">' + skeleton(4) + '</div>';
  S.tlDraw = draw; await draw();
};
ACT.twa = async d => { const r = await AM('wa.kirim', { id_reservasi: d.id }); toast(r.message || 'Diproses.', 'ok'); S.tlDraw(); };

/* ============================================================
   DOKUMEN & SURAT
   ============================================================ */
const JENIS_SURAT = { keterangan_sakit: 'Surat Keterangan Sakit', keterangan_sehat: 'Surat Keterangan Sehat', rujukan: 'Surat Rujukan' };
function suratModal(idK, after) {
  const body = '<div class="field"><label>Jenis surat</label><select class="select" data-f="jenis" id="sr-j">' + opts(Object.keys(JENIS_SURAT).map(k => ({ v: k, l: JENIS_SURAT[k] })), 'keterangan_sakit') + '</select></div><div id="sr-f"></div>';
  const forms = {
    keterangan_sakit: field('Lama istirahat (hari) *', '<input class="input" type="number" min="1" max="14" data-i="hari" value="2">') + field('Mulai tanggal *', '<input class="input" type="date" data-i="mulai" value="' + todayStr() + '">') + field('Diagnosis (opsional)', '<input class="input" data-i="diagnosis">') + '<label class="chk"><input type="checkbox" data-i="tampil_diagnosis"> Tampilkan diagnosis pada surat</label>' + field('Catatan', '<input class="input" data-i="catatan" maxlength="300">'),
    keterangan_sehat: field('Keperluan', '<input class="input" data-i="keperluan" placeholder="mis. melamar pekerjaan">') + field('Catatan', '<input class="input" data-i="catatan" maxlength="300">'),
    rujukan: field('Tujuan rujukan (RS/Faskes) *', '<input class="input" data-i="tujuan">') + field('Poli tujuan', '<input class="input" data-i="poli_tujuan">') + field('Diagnosis', '<input class="input" data-i="diagnosis">') + field('Alasan merujuk', '<input class="input" data-i="alasan">') + field('Ringkasan klinis', '<textarea class="textarea" data-i="ringkasan" style="min-height:64px"></textarea>') + field('Terapi yang sudah diberikan', '<input class="input" data-i="terapi">')
  };
  const m = modal({
    title: 'Buat Surat', size: 'lg', body: body, buttons: [{ label: 'Batal', close: true }, {
      label: 'Terbitkan', cls: 'primary', fn: async mm => {
        const jenis = $('#sr-j', mm.body).value, isi = {}; $$('[data-i]', mm.body).forEach(el => isi[el.dataset.i] = el.type === 'checkbox' ? el.checked : el.value);
        const r = await AM('dokumen.buat', { jenis: jenis, id_kunjungan: idK, isi: isi }); mm.close(); toast(r.message, 'ok'); if (after) after(); previewDok('surat', r.data.id_surat);
      }
    }]
  });
  const dr = () => { $('#sr-f', m.body).innerHTML = forms[$('#sr-j', m.body).value]; }; $('#sr-j', m.body).addEventListener('change', dr); dr();
}
PAGES.dokumen = async function (v) {
  v.innerHTML = '<div class="page-head"><div><h1>Dokumen &amp; Surat</h1><div class="sub">Surat keterangan, rujukan, resume medis, dan kuitansi.</div></div>' + (S.user.peran !== PR ? '<button class="btn primary" data-act="dnew">' + ic('plus', 'sm') + 'Buat surat</button>' : '') + '</div><div class="card"><div class="card-b flush" id="dk-list"></div></div>';
  const d = await A('dokumen.list', {}); S.dkRows = d;
  $('#dk-list').innerHTML = table([{ h: 'Nomor', cls: 'mono', f: r => esc(r.nomor_surat) }, { h: 'Jenis', f: r => esc(JENIS_SURAT[r.jenis] || r.jenis) }, { h: 'Pasien', f: r => '<b>' + esc(r.nama) + '</b>' }, { h: 'Dokter', f: r => esc(r.dokter) }, { h: 'Terbit', f: r => tglId(r.tgl_terbit) }, { h: '', cls: 'right', f: (r, i) => '<button class="btn sm" data-act="dview" data-i="' + i + '">' + ic('eye', 'sm') + 'Lihat / cetak</button>' }], d, { empty: 'Belum ada surat diterbitkan.' });
};
ACT.dview = d => previewDok('surat', S.dkRows[+d.i].id_surat);
ACT.dnew = () => {
  const m = modal({ title: 'Pilih Kunjungan', body: field('Cari pasien', '<input class="input" type="search" id="dk-q" placeholder="Nama pasien / No. RM">') + '<div id="dk-res"></div>', footer: false });
  const load = async q => { const rs = await A('dokumen.kunjungan', { q: q }, { quiet: true }).catch(() => []); $('#dk-res', m.body).innerHTML = rs.map((r, i) => '<button class="btn block" style="justify-content:flex-start;margin-bottom:6px" data-i="' + i + '"><b>' + esc(r.nama) + '</b><span class="muted small">' + tglId(r.tanggal) + ' · ' + esc(r.dokter) + '</span></button>').join('') || '<p class="muted small">Tidak ada kunjungan.</p>'; $$('[data-i]', m.body).forEach(b => b.onclick = () => { m.close(); suratModal(rs[+b.dataset.i].id_kunjungan, () => ACT.reload()); }); };
  $('#dk-q', m.body).addEventListener('input', debounce(e => load(e.target.value.trim()), 250)); load('');
};

/* ============================================================
   LAPORAN
   ============================================================ */
const JENIS_LAP = { kunjungan: 'Kunjungan pasien', pendapatan: 'Pendapatan', belum_lunas: 'Tagihan belum lunas', stok: 'Stok obat', kedaluwarsa: 'Obat kedaluwarsa / hampir', mutasi_stok: 'Mutasi stok', kasir_harian: 'Rekap kasir harian' };
const LAP_ROLE = { super_admin: Object.keys(JENIS_LAP), apoteker: ['stok', 'kedaluwarsa', 'mutasi_stok'], perawat: ['kasir_harian'] };
function fmtCell(k, v) { if (k.tipe === 'rp') return rp(v); if (k.tipe === 'num') return num(v); return esc(v); }
PAGES.laporan = async function (v) {
  const js = LAP_ROLE[S.user.peran]; S.lap = S.lap || { jenis: js[0], dari: todayStr(-6), sampai: todayStr() }; if (js.indexOf(S.lap.jenis) < 0) S.lap.jenis = js[0];
  v.innerHTML = '<div class="page-head"><div><h1>Laporan</h1><div class="sub">Pilih jenis laporan dan periode, lalu ekspor ke Excel atau PDF.</div></div></div><div class="card" style="margin-bottom:14px"><div class="card-b"><div class="row" style="align-items:end">' + field('Jenis laporan', '<select class="select" id="lp-j">' + opts(js.map(k => ({ v: k, l: JENIS_LAP[k] })), S.lap.jenis) + '</select>') + field('Dari', '<input class="input" type="date" id="lp-d" value="' + S.lap.dari + '">') + field('Sampai', '<input class="input" type="date" id="lp-s" value="' + S.lap.sampai + '">') + '<div class="field"><button class="btn primary block" data-act="lpgo">' + ic('search', 'sm') + 'Tampilkan</button></div></div></div></div><div id="lp-out"></div>';
  await ACT.lpgo();
};
ACT.lpgo = async () => {
  S.lap = { jenis: $('#lp-j').value, dari: $('#lp-d').value, sampai: $('#lp-s').value };
  $('#lp-out').innerHTML = '<div class="card card-b">' + skeleton(4) + '</div>';
  const d = await A('laporan.get', S.lap); S.lapD = d;
  $('#lp-out').innerHTML = '<div class="grid g-kpi" style="margin-bottom:14px">' + d.ringkasan.map(x => '<div class="card kpi" style="padding:12px 16px"><div class="lbl">' + esc(x.label) + '</div><div class="val" style="font-size:20px">' + (x.tipe === 'rp' ? rp(x.nilai) : num(x.nilai)) + '</div></div>').join('') + '</div>' +
    '<div class="card"><div class="card-h"><h3>' + esc(d.judul) + '</h3><div class="inline"><button class="btn sm" data-act="lpxls">' + ic('download', 'sm') + 'Excel</button><button class="btn sm" data-act="lppdf">' + ic('file', 'sm') + 'PDF</button></div></div><div class="card-b flush">' + table(d.kolom.map(k => ({ h: k.label, cls: k.tipe ? 'right mono' : '', f: r => fmtCell(k, r[k.key]) })), d.baris, { empty: 'Tidak ada data pada periode ini.' }) + '</div></div>';
};
ACT.lpxls = async () => {
  if (!window.XLSX) { toast('Pustaka Excel belum termuat. Periksa koneksi internet.', 'err'); return; }
  const d = S.lapD, aoa = [[d.judul], ['Periode', d.dari + ' s.d. ' + d.sampai], [], d.kolom.map(k => k.label)].concat(d.baris.map(r => d.kolom.map(k => r[k.key] === undefined ? '' : r[k.key]))).concat([[]], d.ringkasan.map(x => [x.label, x.nilai]));
  const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(aoa), 'Laporan');
  dl('laporan-' + d.jenis + '-' + d.dari + '.xlsx', new Blob([XLSX.write(wb, { bookType: 'xlsx', type: 'array' })], { type: 'application/octet-stream' })); await A('laporan.catat', { jenis: d.jenis }, { quiet: true });
};
ACT.lppdf = async () => { const p = await A('laporan.pdf', S.lap); dl(p.nama_file, b64blob(p.base64, 'application/pdf')); };

/* ============================================================
   LOG AUDIT
   ============================================================ */
PAGES.audit = async function (v) {
  v.innerHTML = '<div class="page-head"><div><h1>Log Audit</h1><div class="sub">Rekam jejak aksi pengguna — hanya dapat dibaca.</div></div></div><div class="card"><div class="card-b"><input class="input" type="search" id="au-q" placeholder="Filter aksi / pengguna / data…" aria-label="Filter log"></div><div class="card-b flush" id="au-l"></div></div>';
  const load = async () => { const d = await A('audit.list', { q: $('#au-q').value.trim() }, { quiet: true }); $('#au-l').innerHTML = table([{ h: 'Waktu', cls: 'mono nowrap', f: r => esc(String(r.timestamp).slice(0, 19)) }, { h: 'Pengguna', cls: 'small', f: r => esc(r.user_id || '—') }, { h: 'Aksi', f: r => badge(r.aksi, /DITOLAK|GAGAL|VOID|BATAL/.test(r.aksi) ? 'err' : /KUNCI|BAYAR|SERAHKAN/.test(r.aksi) ? 'ok' : 'info') }, { h: 'Data', f: r => '<span class="mono small">' + esc(r.sheet) + ' · ' + esc(r.id_record) + '</span>' }, { h: 'Perubahan', f: r => '<span class="small muted">' + esc(String(r.nilai_lama || '').slice(0, 80)) + (r.nilai_baru ? ' → ' + esc(String(r.nilai_baru).slice(0, 80)) : '') + '</span>' }], d, { empty: 'Tidak ada catatan.' }); };
  $('#au-q').addEventListener('input', debounce(() => load().catch(() => { }), 300)); await load();
};

/* ============================================================
   ADMIN: akun, tarif, pengaturan, persetujuan, backup
   ============================================================ */
PAGES.admin = async function (v) {
  S.ad = S.ad || { tab: 'persetujuan' };
  v.innerHTML = '<div class="page-head"><div><h1>Pengaturan &amp; Akun</h1><div class="sub">Pengguna, tarif layanan, integrasi WhatsApp, persetujuan, dan backup.</div></div></div><div class="tabs">' + [['persetujuan', 'Persetujuan'], ['user', 'Pengguna'], ['tarif', 'Tarif layanan'], ['pengaturan', 'Pengaturan klinik'], ['backup', 'Backup & data demo']].map(t => '<button class="tab" data-act="adtab" data-t="' + t[0] + '">' + t[1] + '</button>').join('') + '</div><div id="ad-body"></div>';
  await adDraw();
};
ACT.adtab = d => { S.ad.tab = d.t; adDraw(); };
async function adDraw() {
  const b = $('#ad-body'); if (!b) return; $$('.tabs .tab').forEach(x => x.classList.toggle('active', x.dataset.t === S.ad.tab)); b.innerHTML = '<div class="card card-b">' + skeleton(3) + '</div>';
  const t = S.ad.tab;
  if (t === 'persetujuan') {
    const d = await A('persetujuan.list', {}); S.apRows = d; const wait = d.filter(x => x.status === 'menunggu').length; const nb = $('#nb-appr'); if (nb) { nb.textContent = wait; nb.classList.toggle('hidden', !wait); }
    b.innerHTML = '<div class="card"><div class="card-b flush">' + table([{ h: 'Diajukan', cls: 'nowrap', f: r => esc(String(r.tgl_ajuan).slice(0, 16)) + '<div class="small muted">' + esc(r.pengaju) + '</div>' }, { h: 'Jenis', f: r => badge(r.jenis === 'void_transaksi' ? 'Pembatalan transaksi' : r.jenis === 'opname' ? 'Opname stok' : r.jenis, 'info') + '<div class="small muted mono">' + esc(r.ref) + '</div>' }, { h: 'Alasan', f: r => esc(r.alasan) + (r.jenis === 'opname' && r.payload ? '<div class="small muted">Fisik: ' + esc(r.payload.stok_fisik) + ' · selisih ' + esc(r.payload.selisih) + '</div>' : '') }, { h: 'Status', f: r => badge(r.status, r.status === 'menunggu' ? 'warn' : r.status === 'disetujui' ? 'ok' : 'err') + (r.pemroses ? '<div class="small muted">' + esc(r.pemroses) + '</div>' : '') }, { h: '', cls: 'right nowrap', f: (r, i) => r.status === 'menunggu' ? '<button class="btn sm primary" data-act="apset" data-i="' + i + '" data-k="setuju">Setujui</button> <button class="btn sm danger" data-act="apset" data-i="' + i + '" data-k="tolak">Tolak</button>' : '' }], d, { empty: 'Tidak ada pengajuan.' }) + '</div></div>';
  } else if (t === 'user') {
    const d = await A('user.list', {}); S.usRows = d;
    b.innerHTML = '<div class="card"><div class="card-h"><h3>Akun staf</h3><button class="btn sm primary" data-act="usnew">' + ic('plus', 'sm') + 'Akun baru</button></div><div class="card-b flush">' + table([{ h: 'Nama', f: r => '<b>' + esc(r.nama) + '</b><div class="small muted">' + esc(r.email) + '</div>' }, { h: 'Peran', f: r => esc(PERAN[r.peran]) + (r.kode_antrean ? ' <span class="chip">Kode ' + esc(r.kode_antrean) + '</span>' : '') + '<div class="small muted">' + esc(r.poli || '') + '</div>' }, { h: 'Status', f: r => badge(r.status_aktif === 'ya' ? 'Aktif' : 'Nonaktif', r.status_aktif === 'ya' ? 'ok' : 'idle') }, { h: 'Login terakhir', cls: 'small', f: r => esc(String(r.last_login || '—').slice(0, 16)) }, { h: '', cls: 'right nowrap', f: (r, i) => '<button class="btn sm icon-only" data-act="usedit" data-i="' + i + '" aria-label="Ubah">' + ic('edit', 'sm') + '</button> <button class="btn sm icon-only" data-act="usreset" data-i="' + i + '" aria-label="Reset sandi">' + ic('key', 'sm') + '</button>' }], d) + '</div></div>';
  } else if (t === 'tarif') {
    const d = await A('tarif.list', {}); S.trRows = d;
    b.innerHTML = '<div class="card"><div class="card-h"><h3>Tarif layanan &amp; tindakan</h3><button class="btn sm primary" data-act="trnew">' + ic('plus', 'sm') + 'Layanan baru</button></div><div class="card-b flush">' + table([{ h: 'Layanan', f: r => '<b>' + esc(r.nama_layanan) + '</b>' }, { h: 'Kategori', f: r => esc(r.kategori) }, { h: 'Tarif', cls: 'right mono', f: r => rp(r.tarif) }, { h: 'Status', f: r => badge(r.aktif === 'ya' ? 'Aktif' : 'Nonaktif', r.aktif === 'ya' ? 'ok' : 'idle') }, { h: '', cls: 'right', f: (r, i) => '<button class="btn sm icon-only" data-act="tredit" data-i="' + i + '" aria-label="Ubah">' + ic('edit', 'sm') + '</button>' }], d) + '</div></div>';
  } else if (t === 'pengaturan') {
    const c = await A('pengaturan.get', {}); S.cfg = c;
    b.innerHTML = '<div class="grid g-2" style="align-items:start"><div class="card"><div class="card-h"><h3>Identitas klinik</h3></div><div class="card-b" id="cfg-a">' + field('Nama klinik', '<input class="input" data-f="nama_klinik" value="' + esc(c.nama_klinik) + '">') + field('Tagline', '<input class="input" data-f="tagline" value="' + esc(c.tagline) + '">') + field('Alamat', '<input class="input" data-f="alamat" value="' + esc(c.alamat) + '">') + '<div class="row">' + field('Telepon', '<input class="input" data-f="telp" value="' + esc(c.telp) + '">') + field('Email notifikasi', '<input class="input" type="email" data-f="email_notif" value="' + esc(c.email_notif) + '">', 'Backup & rekap harian dikirim ke sini.') + '</div><div class="row">' + field('Target kunjungan/hari', '<input class="input" type="number" min="1" data-f="kunjungan_target" value="' + esc(c.kunjungan_target) + '">') + field('Ambang kedaluwarsa (hari)', '<input class="input" type="number" min="1" data-f="ambang_exp_hari" value="' + esc(c.ambang_exp_hari) + '">') + '</div></div></div>' +
      '<div class="card"><div class="card-h"><h3>Integrasi WhatsApp</h3>' + (c.wa_token_set ? badge('Token tersimpan (…' + esc(c.wa_token_akhir) + ')', 'ok') : badge('Mode simulasi', 'warn')) + '</div><div class="card-b" id="cfg-b">' + field('URL API penyedia (https)', '<input class="input" data-f="wa_api_url" placeholder="https://api.penyedia.com/send" value="' + esc(c.wa_api_url) + '">') + field('Token API', '<input class="input" type="password" data-f="wa_token" autocomplete="off" placeholder="' + (c.wa_token_set ? 'Biarkan kosong untuk tidak mengubah' : 'Tempel token') + '">', 'Disimpan di Script Properties, tidak pernah ditampilkan lagi.') + field('Nama header otorisasi', '<input class="input" data-f="wa_header" placeholder="Authorization" value="' + esc(c.wa_header) + '">') + field('Template antrean', '<textarea class="textarea" data-f="tpl_antrean" style="min-height:64px">' + esc(c.tpl_antrean) + '</textarea>', 'Variabel: {nama} {no_antrean} {dokter} {poli}') + field('Template pengingat', '<textarea class="textarea" data-f="tpl_pengingat" style="min-height:64px">' + esc(c.tpl_pengingat) + '</textarea>', 'Variabel: {nama} {tanggal} {jam} {dokter}') + '</div></div></div><div class="inline" style="justify-content:flex-end;margin-top:14px"><button class="btn primary" data-act="cfgsave">Simpan pengaturan</button></div>';
  } else {
    const d = await A('backup.daftar', {}); const c = S.cfg || {};
    b.innerHTML = '<div class="grid g-2" style="align-items:start"><div class="card"><div class="card-h"><h3>Backup</h3><button class="btn sm primary" data-act="bkrun">' + ic('download', 'sm') + 'Backup sekarang</button></div><div class="card-b flush">' + table([{ h: 'Berkas', f: r => esc(r.nama || r.name) }, { h: 'Waktu', f: r => esc(String(r.tanggal || r.waktu || '').slice(0, 16)) }], d, { empty: 'Belum ada backup. Backup otomatis berjalan pukul 02.00 WIB.' }) + '</div></div><div class="card"><div class="card-h"><h3>Data demo</h3></div><div class="card-b"><div class="alert warn">' + ic('alert') + '<span>Data awal berisi pasien dan transaksi fiktif. Sebelum dipakai nyata: ganti sandi semua akun demo, lalu jalankan fungsi <span class="mono">kosongkanDataDemo()</span> dari editor Apps Script untuk menghapus data contoh (akun admin tetap).</span></div></div></div></div>';
  }
}
ACT.apset = async d => { const r = S.apRows[+d.i]; const ok = await confirmBox(d.k === 'setuju' ? 'Setujui pengajuan' : 'Tolak pengajuan', r.alasan, d.k === 'setuju' ? 'Setujui' : 'Tolak', d.k !== 'setuju'); if (!ok) return; await A('persetujuan.proses', { id_persetujuan: r.id_persetujuan, keputusan: d.k }, { msg: true }); adDraw(); };
function userModal(u) {
  u = u || {};
  modal({
    title: u.user_id ? 'Ubah Akun' : 'Akun Baru', size: 'lg', body: '<div class="row">' + field('Nama *', '<input class="input" data-f="nama" value="' + esc(u.nama) + '">') + field('Email *', '<input class="input" type="email" data-f="email" value="' + esc(u.email) + '">') + '</div><div class="row">' + field('Peran *', '<select class="select" data-f="peran">' + opts(['super_admin', 'dokter', 'apoteker', 'perawat'].map(k => ({ v: k, l: PERAN[k] })), u.peran) + '</select>') + field('Status', '<select class="select" data-f="status_aktif">' + opts([{ v: 'ya', l: 'Aktif' }, { v: 'tidak', l: 'Nonaktif' }], u.status_aktif || 'ya') + '</select>') + '</div><h4 style="margin:6px 0 8px">Khusus dokter</h4><div class="row">' + field('Kode antrean (1 huruf)', '<input class="input" data-f="kode_antrean" maxlength="1" value="' + esc(u.kode_antrean) + '">') + field('Poli', '<input class="input" data-f="poli" value="' + esc(u.poli) + '">') + field('No. SIP', '<input class="input" data-f="sip" value="' + esc(u.sip) + '">') + field('Spesialis', '<input class="input" data-f="spesialis" value="' + esc(u.spesialis) + '">') + '</div>',
    buttons: [{ label: 'Batal', close: true }, { label: 'Simpan', cls: 'primary', fn: async m => { const f = formData(m.body); if (u.user_id) f.user_id = u.user_id; const r = await AM('user.simpan', f); m.close(); toast(r.message, 'ok'); if (r.data && r.data.password_sementara) modal({ title: 'Kata Sandi Sementara', footer: false, body: '<div class="center mono" style="font-size:26px;font-weight:800;color:var(--primary);margin:10px 0">' + esc(r.data.password_sementara) + '</div><div class="alert warn">' + ic('alert') + '<span>Catat sekarang — hanya ditampilkan sekali. Minta pengguna menggantinya setelah masuk.</span></div>' }); adDraw(); } }]
  });
}
ACT.usnew = () => userModal(null); ACT.usedit = d => userModal(S.usRows[+d.i]);
ACT.usreset = async d => { const u = S.usRows[+d.i]; if (!(await confirmBox('Reset kata sandi', 'Buat kata sandi sementara baru untuk ' + u.nama + '?', 'Reset'))) return; const r = await A('user.resetPass', { user_id: u.user_id }); modal({ title: 'Kata Sandi Sementara', footer: false, body: '<div class="center mono" style="font-size:26px;font-weight:800;color:var(--primary);margin:10px 0">' + esc(r.password_sementara) + '</div><p class="muted small center">Catat sekarang — hanya ditampilkan sekali.</p>' }); };
function tarifModal(t) {
  t = t || {};
  modal({ title: t.id_layanan ? 'Ubah Layanan' : 'Layanan Baru', body: field('Nama layanan *', '<input class="input" data-f="nama_layanan" value="' + esc(t.nama_layanan) + '">') + '<div class="row">' + field('Kategori *', '<select class="select" data-f="kategori">' + opts(['rawat jalan', 'tindakan', 'ODC', 'lain'], t.kategori) + '</select>') + field('Tarif (Rp) *', '<input class="input" type="number" min="0" data-f="tarif" value="' + esc(t.tarif || 0) + '">') + '</div>' + field('Status', '<select class="select" data-f="aktif">' + opts([{ v: 'ya', l: 'Aktif' }, { v: 'tidak', l: 'Nonaktif' }], t.aktif || 'ya') + '</select>'), buttons: [{ label: 'Batal', close: true }, { label: 'Simpan', cls: 'primary', fn: async m => { const f = formData(m.body); if (t.id_layanan) f.id_layanan = t.id_layanan; await A('tarif.simpan', f, { msg: true }); m.close(); S.tarifTin = null; adDraw(); } }] });
}
ACT.trnew = () => tarifModal(null); ACT.tredit = d => tarifModal(S.trRows[+d.i]);
ACT.cfgsave = async () => { const f = Object.assign(formData($('#cfg-a')), formData($('#cfg-b'))); if (!f.wa_token) delete f.wa_token; await A('pengaturan.simpan', f, { msg: true }); adDraw(); };
ACT.bkrun = async () => { await A('backup.jalankan', {}, { msg: true }); adDraw(); };

/* ============================================================
   PORTAL PASIEN
   ============================================================ */
PAGES.portal = async function (v) {
  const draw = async q => {
    const [a, r] = await Promise.all([A('antrean.saya', {}, { quiet: !!q }), q ? Promise.resolve(S.portalR) : A('rme.saya', {})]); S.portalR = r; if (S.page !== 'portal') return;
    v.innerHTML = '<div class="page-head"><div><h1>Halo, ' + esc(S.user.nama.split(' ')[0]) + '</h1><div class="sub">No. RM <span class="mono">' + esc(S.user.no_rm || '') + '</span> · diperbarui ' + esc(a.diperbarui || '') + '</div></div><button class="btn icon-only" data-act="reload" aria-label="Muat ulang">' + ic('refresh') + '</button></div>' +
      '<div class="grid g-2" style="align-items:start"><div class="card"><div class="card-h"><h3>Antrean hari ini</h3></div><div class="card-b">' + (a.antrean.length ? a.antrean.map(x => '<div class="card" style="padding:16px;margin-bottom:10px;text-align:center"><div class="muted small">Nomor antrean Anda</div><div style="font-size:48px;font-weight:800;color:var(--primary);line-height:1.1">' + esc(x.no_antrean) + '</div>' + stAntrean(x.status) + '<p style="margin-top:8px">' + esc(x.dokter) + ' · ' + esc(x.poli) + '</p><div class="inline small muted" style="justify-content:center">' + (x.sedang_dipanggil ? 'Sedang dipanggil: <b>' + esc(x.sedang_dipanggil) + '</b> · ' : '') + (x.status === 'menunggu' ? 'Di depan Anda: <b>' + esc(x.di_depan) + '</b>' : '') + '</div></div>').join('') : empty('Tidak ada antrean aktif hari ini.', 'list')) + '</div></div>' +
      '<div class="card"><div class="card-h"><h3>Jadwal kontrol</h3></div><div class="card-b flush">' + (a.reservasi.length ? a.reservasi.map(x => '<div class="qrow"><div class="avatar" style="border-radius:12px">' + ic('calendar') + '</div><div><b>' + tglId(x.tanggal) + ' · ' + esc(x.jam) + '</b><div class="small muted">' + esc(x.dokter) + ' · ' + esc(x.jenis) + '</div></div></div>').join('') : empty('Belum ada jadwal kontrol.', 'calendar')) + '</div></div></div>' +
      '<div class="card" style="margin-top:14px"><div class="card-h"><h3>Riwayat kunjungan</h3></div><div class="card-b flush">' + (r.length ? r.map(x => '<div class="qrow" style="display:block"><b>' + tglId(x.tanggal) + '</b> <span class="muted small">' + esc(x.dokter) + '</span><div class="small">Keluhan: ' + esc(x.keluhan || '—') + '</div><div class="small">Diagnosis: ' + (x.diagnosis.length ? x.diagnosis.map(d => esc(d.nama)).join(', ') : '—') + '</div>' + (x.rencana ? '<div class="small muted">Anjuran: ' + esc(x.rencana) + '</div>' : '') + (x.resep.length ? '<div class="small muted">Obat: ' + x.resep.map(o => esc(o.nama) + ' ' + esc(o.jumlah) + ' ' + esc(o.satuan)).join(', ') + '</div>' : '') + '</div>').join('') : empty('Belum ada riwayat.', 'file')) + '</div></div>';
  };
  await draw(); addTimer(() => draw(true).catch(() => { }), 10000);
};

/* ============================================================
   MODUL LABORATORIUM (Fase 4) — ditambahkan tanpa mengubah halaman lama:
   menu baru (setelah RME, sebelum Farmasi), panel "Order lab" di RME, peringatan di Kasir.
   ============================================================ */
NAV.splice(NAV.findIndex(n => n.id === 'farmasi'), 0, { id: 'lab', t: 'Laboratorium', i: 'flask', r: [SA, DR, PR], g: 'Layanan' });
const LAB_STATUS = { menunggu: ['Menunggu', 'warn'], sampel_diambil: ['Sampel diambil', 'info'], selesai: ['Selesai', 'ok'], batal: ['Batal', 'err'] };
const labSt = s => { const x = LAB_STATUS[s] || [s, 'idle']; return badge(x[0], x[1]); };
const labFlagB = f => f === 'H' ? '<span class="badge b-err" title="Di atas rujukan">H ▲</span>' : f === 'L' ? '<span class="badge b-info" title="Di bawah rujukan">L ▼</span>' : f === 'A' ? '<span class="badge b-err">Abnormal</span>' : f === 'N' ? '<span class="badge b-ok">N</span>' : '';
function labFlagLokal(p, v) {                       // sorotan langsung saat mengetik (penentu akhir tetap server)
  if (v === '' || v === null || v === undefined) return '';
  if (p.tipe === 'angka') { const n = parseFloat(String(v).replace(',', '.')); if (isNaN(n)) return ''; if (p.lo !== '' && n < p.lo) return 'L'; if (p.hi !== '' && n > p.hi) return 'H'; return (p.lo === '' && p.hi === '') ? '' : 'N'; }
  const ref = String(p.normal || '').trim().toLowerCase(); if (!ref) return ''; return String(v).trim().toLowerCase() === ref ? 'N' : 'A';
}

PAGES.lab = async function (v) {
  const peran = S.user.peran, kerja = peran === PR || peran === SA, admin = peran === SA;
  S.lbTimer = false; S.lb = S.lb || { tab: 'buka' }; if (S.lb.tab === 'master' && !admin) S.lb.tab = 'buka';
  v.innerHTML = '<div class="page-head"><div><h1>Laboratorium</h1><div class="sub">Daftar kerja pemeriksaan: ambil sampel → isi hasil → hasil muncul di RME dokter dan tercetak di resume.</div></div></div>' +
    '<div class="grid g-kpi" id="lb-k" style="margin-bottom:14px"></div>' +
    '<div class="tabs"><button class="tab" data-act="lbtab" data-t="buka">Daftar kerja</button><button class="tab" data-act="lbtab" data-t="selesai">Selesai</button>' + (admin ? '<button class="tab" data-act="lbtab" data-t="master">Master pemeriksaan</button>' : '') + '</div><div id="lb-body"></div>';
  await labDraw();
};
ACT.lbtab = d => { S.lb.tab = d.t; labDraw(); };
async function labDraw(quiet) {
  const b = $('#lb-body'); if (!b) return;
  $$('.tabs .tab').forEach(x => x.classList.toggle('active', x.dataset.t === S.lb.tab));
  if (S.lb.tab === 'master') { $('#lb-k').innerHTML = ''; return labMaster(b); }
  const d = await A('lab.antrean', { tampil: S.lb.tab }, { quiet: !!quiet }); if (S.page !== 'lab') return; S.labD = d;
  const st = d.stats;
  $('#lb-k').innerHTML = [['Menunggu sampel', st.menunggu, 'warn'], ['Sampel diambil (isi hasil)', st.sampel_diambil, 'info'], ['Selesai hari ini', st.selesai_hari_ini, 'ok']].map(x => '<div class="card kpi" style="padding:12px 16px"><div class="lbl">' + x[0] + '</div><div class="val" style="font-size:24px">' + x[1] + '</div></div>').join('');
  const peran = S.user.peran, kerja = peran === PR || peran === SA;
  b.innerHTML = '<div class="card"><div class="card-b flush">' + table([
    { h: 'No. order', cls: 'mono nowrap', f: r => esc(r.no_order) + '<div class="small muted">' + esc(String(r.waktu_order).slice(11, 16)) + '</div>' },
    { h: 'Pasien', f: r => '<b>' + esc(r.nama) + '</b> <span class="muted small">' + esc(r.umur) + ' th · ' + esc(r.jk) + '</span><div class="small muted mono">' + esc(r.no_rm) + '</div>' },
    { h: 'Pemeriksaan', f: r => '<b>' + esc(r.pemeriksaan) + '</b><div class="small muted">' + esc(r.kelompok) + ' · sampel: ' + esc(r.jenis_sampel || r.sampel) + '</div>' + (r.catatan_klinis ? '<div class="small muted">Klinis: ' + esc(r.catatan_klinis) + '</div>' : '') },
    { h: 'Dokter', f: r => esc(r.dokter) },
    { h: 'Status', f: r => labSt(r.status) },
    { h: 'Aksi', cls: 'right nowrap', f: (r, i) => {
      const a = [];
      if (kerja && r.status === 'menunggu') a.push('<button class="btn sm primary" data-act="lbsampel" data-i="' + i + '">Ambil sampel</button>');
      if (kerja && r.status === 'sampel_diambil') a.push('<button class="btn sm primary" data-act="lbhasil" data-i="' + i + '">Isi hasil</button>');
      if (r.status === 'selesai') { a.push('<button class="btn sm" data-act="lbhasil" data-i="' + i + '">' + ic('eye', 'sm') + 'Lihat</button>'); a.push('<button class="btn sm icon-only" data-act="lbcetak" data-i="' + i + '" aria-label="Cetak hasil">' + ic('print', 'sm') + '</button>'); if (peran === SA) a.push('<button class="btn sm" data-act="lbbuka" data-i="' + i + '">Buka kembali</button>'); }
      if ((r.status === 'menunggu' && (peran === SA || peran === DR)) || (r.status === 'sampel_diambil' && peran === SA)) a.push('<button class="btn sm icon-only" data-act="lbbatal" data-i="' + i + '" aria-label="Batalkan order">' + ic('x', 'sm') + '</button>');
      return a.join(' ');
    } }
  ], d.rows, { empty: S.lb.tab === 'buka' ? 'Tidak ada pemeriksaan yang menunggu.' : 'Belum ada hasil selesai pada periode ini.' }) + '</div></div>';
  if (S.lb.tab === 'buka' && !S.lbTimer) { S.lbTimer = true; addTimer(() => { if (S.page === 'lab' && S.lb.tab === 'buka' && !S.modals.length) labDraw(true).catch(() => { }); }, 15000); }
}
ACT.lbsampel = d => {
  const r = S.labD.rows[+d.i];
  modal({ title: 'Ambil Sampel — ' + r.no_order, body: '<p style="margin-bottom:10px"><b>' + esc(r.nama) + '</b> · ' + esc(r.pemeriksaan) + '</p>' + field('Jenis sampel', '<select class="select" data-f="jenis_sampel">' + opts(['Darah EDTA', 'Darah Utuh', 'Serum', 'Plasma', 'Urin', 'Tinja', 'Sputum', 'Swab / Kerokan', 'Lainnya'], r.sampel) + '</select>'),
    buttons: [{ label: 'Batal', close: true }, { label: 'Catat sampel diambil', cls: 'primary', fn: async m => { await A('lab.sampel', { id_order: r.id_order, jenis_sampel: formData(m.body).jenis_sampel }, { msg: true }); m.close(); labDraw(); } }] });
};
ACT.lbhasil = async d => {
  const r = S.labD.rows[+d.i], det = await A('lab.detail', { id_order: r.id_order }), selesai = det.order.status === 'selesai', kerja = (S.user.peran === PR || S.user.peran === SA) && !selesai;
  const P = det.parameter, jk = det.pasien.jenis_kelamin;
  const row = (p, i) => {
    let inp;
    if (!kerja) inp = '<b>' + esc(p.nilai || '—') + '</b>';
    else if (p.tipe === 'pilihan') inp = '<select class="select" data-p="' + esc(p.id_param) + '" data-i="' + i + '">' + opts(p.pilihan, p.nilai, '— pilih —') + '</select>';
    else inp = '<input class="input" data-p="' + esc(p.id_param) + '" data-i="' + i + '" ' + (p.tipe === 'angka' ? 'inputmode="decimal"' : '') + ' value="' + esc(p.nilai) + '" autocomplete="off">';
    return '<tr><td><b>' + esc(p.nama) + '</b>' + (p.kode_loinc ? '<div class="small muted mono">LOINC ' + esc(p.kode_loinc) + '</div>' : '') + '</td><td style="min-width:150px">' + inp + '</td><td>' + esc(p.satuan) + '</td><td class="small">' + esc(p.ref) + '</td><td data-fl="' + i + '">' + labFlagB(p.flag || '') + '</td></tr>';
  };
  const m = modal({
    title: (selesai ? 'Hasil — ' : 'Isi Hasil — ') + det.order.no_order, size: 'lg', body:
      '<div class="pt-card" style="padding:0 0 12px"><div class="avatar">' + esc(initials(det.pasien.nama)) + '</div><div><b>' + esc(det.pasien.nama) + '</b> <span class="muted small">' + esc(det.pasien.umur) + ' th · ' + (jk === 'L' ? 'Laki-laki' : 'Perempuan') + '</span><div class="small muted">' + esc(det.pemeriksaan.nama) + ' · sampel ' + esc(det.order.jenis_sampel || '-') + ' ' + esc(String(det.order.waktu_sampel).slice(11, 16)) + '</div></div></div>' +
      (det.order.catatan_klinis ? '<div class="alert info" style="margin-bottom:10px">' + ic('pulse') + '<span>Catatan klinis: ' + esc(det.order.catatan_klinis) + '</span></div>' : '') +
      '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Parameter</th><th>Hasil</th><th>Satuan</th><th>Rujukan' + (selesai ? '' : ' (' + (jk === 'L' ? 'L' : 'P') + ')') + '</th><th>Ket.</th></tr></thead><tbody>' + P.map(row).join('') + '</tbody></table></div>' +
      (kerja ? field('Catatan hasil (opsional)', '<input class="input" data-f="catatan" maxlength="500" value="' + esc(det.order.catatan_hasil) + '">') : (det.order.catatan_hasil ? '<p class="small muted">Catatan: ' + esc(det.order.catatan_hasil) + '</p>' : '')),
    buttons: kerja ? [{ label: 'Tutup', close: true }, { label: 'Simpan draf', fn: async mm => { await simpan(mm, false); } }, { label: 'Selesaikan & finalkan', cls: 'primary', icon: 'check', fn: async mm => { await simpan(mm, true); } }] : [{ label: 'Tutup', close: true }, { label: 'Cetak', icon: 'print', fn: async () => { previewDok('lab', det.order.id_kunjungan); } }]
  });
  const ambil = () => { const o = {}; $$('[data-p]', m.body).forEach(el => { if (el.value !== '') o[el.dataset.p] = el.value; }); return o; };
  async function simpan(mm, final) {
    const rr = await AM('lab.hasil', { id_order: r.id_order, nilai: ambil(), catatan: formData(mm.body).catatan || '', final: final });
    toast(rr.message, rr.data && rr.data.abnormal && rr.data.abnormal.length ? 'warn' : 'ok'); if (final) { mm.close(); labDraw(); }
  }
  if (kerja) $$('[data-p]', m.body).forEach(el => { const f = () => { const p = P[+el.dataset.i], c = $('[data-fl="' + el.dataset.i + '"]', m.body); if (c) c.innerHTML = labFlagB(labFlagLokal(p, el.value)); el.classList.toggle('err', labFlagLokal(p, el.value) === 'H' || labFlagLokal(p, el.value) === 'A'); }; el.addEventListener('input', f); el.addEventListener('change', f); f(); });
};
ACT.lbcetak = d => previewDok('lab', S.labD.rows[+d.i].id_kunjungan);
ACT.lbbuka = d => { const r = S.labD.rows[+d.i]; modal({ title: 'Buka Kembali — ' + r.no_order, body: '<div class="alert warn" style="margin-bottom:10px">' + ic('alert') + '<span>Hasil yang sudah final dibuka agar bisa dikoreksi. Tindakan ini dicatat di log audit.</span></div>' + field('Alasan koreksi *', '<input class="input" data-f="alasan" maxlength="200">'), buttons: [{ label: 'Batal', close: true }, { label: 'Buka kembali', cls: 'danger', fn: async m => { await A('lab.buka', { id_order: r.id_order, alasan: formData(m.body).alasan }, { msg: true }); m.close(); labDraw(); } }] }); };
ACT.lbbatal = d => { const r = S.labD.rows[+d.i]; modal({ title: 'Batalkan Order — ' + r.no_order, body: '<p style="margin-bottom:10px">' + esc(r.pemeriksaan) + ' · ' + esc(r.nama) + '</p>' + field('Alasan pembatalan *', '<input class="input" data-f="alasan" maxlength="200">'), buttons: [{ label: 'Tutup', close: true }, { label: 'Batalkan order', cls: 'danger', fn: async m => { await A('lab.batal', { id_order: r.id_order, alasan: formData(m.body).alasan }, { msg: true }); m.close(); labDraw(); } }] }); };

/* ---------- Master pemeriksaan (Super Admin) ---------- */
async function labMaster(b) {
  const d = await A('lab.master', {}); S.labM = d;
  const tanpaTarif = d.pemeriksaan.filter(x => x.aktif !== 'tidak' && !x.bertarif).length;
  b.innerHTML = (tanpaTarif ? '<div class="alert warn" style="margin-bottom:12px">' + ic('alert') + '<span><b>' + tanpaTarif + ' pemeriksaan belum bertarif</b> sehingga belum bisa dipesan dokter. Klik “Ubah” lalu isi tarif.</span></div>' : '') +
    '<div class="alert info" style="margin-bottom:12px">' + ic('shield') + '<span>Nilai rujukan dan kode LOINC awal bersifat umum. Sesuaikan dengan alat/laboratorium Anda; kode LOINC dipakai untuk SATUSEHAT dan yang kosong perlu dilengkapi.</span></div>' +
    '<div class="card"><div class="card-h"><h3>Master pemeriksaan</h3><button class="btn sm primary" data-act="lmbaru">' + ic('plus', 'sm') + 'Pemeriksaan baru</button></div><div class="card-b flush">' + table([
      { h: 'Pemeriksaan', f: r => '<b>' + esc(r.nama) + '</b><div class="small muted mono">' + esc(r.kode) + ' · ' + esc(r.kelompok) + ' · ' + esc(r.sampel) + '</div>' },
      { h: 'Tarif', cls: 'right mono', f: r => r.bertarif ? rp(r.tarif) : badge('Belum bertarif', 'warn') },
      { h: 'Parameter', f: r => r.parameter.length + ' parameter' + (r.parameter.some(p => !p.kode_loinc) ? '<div class="small muted">' + r.parameter.filter(p => !p.kode_loinc).length + ' tanpa LOINC</div>' : '') },
      { h: 'Status', f: r => badge(r.aktif === 'tidak' ? 'Nonaktif' : 'Aktif', r.aktif === 'tidak' ? 'idle' : 'ok') },
      { h: '', cls: 'right nowrap', f: (r, i) => '<button class="btn sm" data-act="lmedit" data-i="' + i + '">Ubah</button> <button class="btn sm" data-act="lmprm" data-i="' + i + '">Parameter</button>' }
    ], d.pemeriksaan) + '</div></div>';
}
function labMasterModal(x) {
  x = x || {}; const d = S.labM;
  modal({ title: x.id_lab ? 'Ubah Pemeriksaan' : 'Pemeriksaan Baru', body:
    '<div class="row">' + field('Nama *', '<input class="input" data-f="nama" maxlength="120" value="' + esc(x.nama) + '">') + field('Kode', '<input class="input" data-f="kode" maxlength="24" value="' + esc(x.kode) + '">') + '</div>' +
    '<div class="row">' + field('Kelompok *', '<select class="select" data-f="kelompok">' + opts(d.kelompok, x.kelompok) + '</select>') + field('Jenis sampel', '<select class="select" data-f="sampel">' + opts(d.sampel, x.sampel || 'Serum') + '</select>') + '</div>' +
    '<div class="row">' + field('Tarif (Rp)', '<input class="input" type="number" min="0" data-f="tarif" value="' + (x.bertarif ? esc(x.tarif) : '') + '" placeholder="mis. 25000">', x.id_layanan ? 'Mengubah tarif layanan yang tertaut (' + x.id_layanan + ').' : 'Membuat layanan tarif baru otomatis.') + field('Status', '<select class="select" data-f="aktif">' + opts([{ v: 'ya', l: 'Aktif' }, { v: 'tidak', l: 'Nonaktif' }], x.aktif === 'tidak' ? 'tidak' : 'ya') + '</select>') + '</div>',
    buttons: [{ label: 'Batal', close: true }, { label: 'Simpan', cls: 'primary', fn: async m => { const f = formData(m.body); if (x.id_lab) f.id_lab = x.id_lab; if (f.tarif === '') delete f.tarif; await A('lab.pemeriksaan.simpan', f, { msg: true }); m.close(); labDraw(); } }] });
}
ACT.lmbaru = () => labMasterModal(null); ACT.lmedit = d => labMasterModal(S.labM.pemeriksaan[+d.i]);
ACT.lmprm = d => {
  const x = S.labM.pemeriksaan[+d.i];
  const m = modal({ title: 'Parameter — ' + x.nama, size: 'xl', footer: false, body: '<div class="inline" style="justify-content:flex-end;margin-bottom:8px"><button class="btn sm primary" data-prm-new>' + ic('plus', 'sm') + 'Parameter baru</button></div><div id="prm-l"></div>' });
  const draw = () => { $('#prm-l', m.body).innerHTML = table([
    { h: 'Parameter', f: p => '<b>' + esc(p.nama) + '</b><div class="small muted">' + esc(p.tipe) + (p.tipe === 'pilihan' ? ': ' + esc(p.pilihan.join(', ')) : '') + '</div>' },
    { h: 'Satuan', f: p => esc(p.satuan) },
    { h: 'Rujukan L', cls: 'mono', f: p => p.tipe === 'angka' ? esc((p.ref_l_min === '' ? '' : p.ref_l_min) + ' – ' + (p.ref_l_max === '' ? '' : p.ref_l_max)) : esc(p.ref_teks) },
    { h: 'Rujukan P', cls: 'mono', f: p => p.tipe === 'angka' && (p.ref_p_min !== '' || p.ref_p_max !== '') ? esc(p.ref_p_min + ' – ' + p.ref_p_max) : '<span class="muted">sama</span>' },
    { h: 'LOINC', cls: 'mono', f: p => p.kode_loinc ? esc(p.kode_loinc) : badge('Kosong', 'warn') },
    { h: '', cls: 'right', f: (p, i) => '<button class="btn sm" data-prm-edit="' + i + '">Ubah</button>' }
  ], x.parameter, { stack: false }); $$('[data-prm-edit]', m.body).forEach(b => b.onclick = () => prmModal(x.parameter[+b.dataset.prmEdit])); };
  const prmModal = p => {
    p = p || {};
    modal({ title: p.id_param ? 'Ubah Parameter' : 'Parameter Baru', size: 'lg', body:
      '<div class="row">' + field('Nama parameter *', '<input class="input" data-f="nama" maxlength="100" value="' + esc(p.nama) + '">') + field('Tipe *', '<select class="select" data-f="tipe">' + opts([{ v: 'angka', l: 'Angka' }, { v: 'pilihan', l: 'Pilihan' }, { v: 'teks', l: 'Teks bebas' }], p.tipe || 'angka') + '</select>') + '</div>' +
      '<div class="row">' + field('Satuan', '<input class="input" data-f="satuan" maxlength="30" value="' + esc(p.satuan) + '">') + field('Kode LOINC', '<input class="input" data-f="kode_loinc" maxlength="20" placeholder="mis. 718-7" value="' + esc(p.kode_loinc) + '">', 'Untuk SATUSEHAT. Kosongkan bila belum diketahui.') + '</div>' +
      '<div class="row">' + field('Rujukan Laki-laki: min', '<input class="input" inputmode="decimal" data-f="ref_l_min" value="' + esc(p.ref_l_min) + '">') + field('maks', '<input class="input" inputmode="decimal" data-f="ref_l_max" value="' + esc(p.ref_l_max) + '">') + field('Rujukan Perempuan: min', '<input class="input" inputmode="decimal" data-f="ref_p_min" value="' + esc(p.ref_p_min) + '">', 'Kosongkan P bila sama dengan L.') + field('maks', '<input class="input" inputmode="decimal" data-f="ref_p_max" value="' + esc(p.ref_p_max) + '">') + '</div>' +
      field('Nilai normal (untuk tipe pilihan/teks)', '<input class="input" data-f="ref_teks" maxlength="120" value="' + esc(p.ref_teks) + '">', 'Hasil yang berbeda dari nilai ini ditandai Abnormal.') +
      field('Opsi pilihan (pisahkan dengan koma)', '<input class="input" data-f="pilihan" value="' + esc((p.pilihan || []).join(', ')) + '">') +
      '<div class="row">' + field('Urutan', '<input class="input" type="number" data-f="urutan" value="' + esc(p.urutan || '') + '">') + field('Status', '<select class="select" data-f="aktif">' + opts([{ v: 'ya', l: 'Aktif' }, { v: 'tidak', l: 'Nonaktif' }], p.aktif === 'tidak' ? 'tidak' : 'ya') + '</select>') + '</div>',
      buttons: [{ label: 'Batal', close: true }, { label: 'Simpan', cls: 'primary', fn: async mm => { const f = formData(mm.body); f.id_lab = x.id_lab; if (p.id_param) f.id_param = p.id_param; await A('lab.param.simpan', f, { msg: true }); mm.close(); m.close(); labDraw(); } }] });
  };
  $('[data-prm-new]', m.body).onclick = () => prmModal(null); draw();
};

/* ---------- Panel "Order lab" di halaman RME (dibungkus tanpa mengubah PAGES.rme) ---------- */
const _rmeAsli = PAGES.rme;
PAGES.rme = async function (v, p) {
  await _rmeAsli(v, p);
  if (!p || !p.id || !(S.user.peran === DR || S.user.peran === SA) || S.page !== 'rme') return;
  const anchor = $('#rx-box', v); const kartuResep = anchor && anchor.closest('.card'); if (!kartuResep) return;
  const kartu = document.createElement('div'); kartu.className = 'card'; kartu.id = 'lab-card'; kartu.style.marginTop = '14px'; kartuResep.after(kartu);
  await labRmeDraw(p.id);
};
async function labRmeDraw(idK) {
  const kartu = $('#lab-card'); if (!kartu) return;
  const [mst, ord] = await Promise.all([A('lab.master', {}), A('lab.kunjungan', { id_kunjungan: idK })]); if (!$('#lab-card')) return;
  S.labR = { mst: mst, ord: ord, idK: idK };
  const dipesan = {}; ord.forEach(o => { if (o.status !== 'batal') dipesan[o.id_lab] = 1; });
  const kel = mst.kelompok.map(k => ({ k: k, items: mst.pemeriksaan.filter(x => x.kelompok === k && !dipesan[x.id_lab]) })).filter(g => g.items.length);
  kartu.innerHTML = '<div class="card-h"><h3>' + ic('flask', 'sm') + ' Laboratorium</h3>' + (ord.some(o => o.status === 'selesai') ? '<button class="btn sm" data-act="lrcetak">' + ic('print', 'sm') + 'Cetak hasil</button>' : '') + '</div><div class="card-b">' +
    (ord.length ? ord.map(o => '<div style="margin-bottom:12px"><div class="inline" style="justify-content:space-between"><b>' + esc(o.pemeriksaan) + '</b><span>' + labSt(o.status) + (o.status === 'menunggu' ? ' <button class="btn sm icon-only" data-act="lrbatal" data-id="' + esc(o.id_order) + '" aria-label="Batalkan">' + ic('x', 'sm') + '</button>' : '') + '</span></div><div class="small muted mono">' + esc(o.no_order) + (o.pemeriksa ? ' · ' + esc(o.pemeriksa) : '') + '</div>' +
      (o.hasil.length ? '<div class="tbl-wrap"><table class="tbl"><tbody>' + o.hasil.map(h => '<tr><td>' + esc(h.nama) + '</td><td class="mono"><b>' + esc(h.nilai) + '</b> ' + esc(h.satuan) + '</td><td class="small muted">' + esc(h.ref) + '</td><td>' + labFlagB(h.flag) + '</td></tr>').join('') + '</tbody></table></div>' : '') + '</div>').join('') : '<p class="muted small">Belum ada order lab untuk kunjungan ini.</p>') +
    (kel.length ? '<details style="margin-top:8px"><summary class="fw6" style="cursor:pointer;min-height:36px">Pesan pemeriksaan baru</summary><div style="margin-top:8px">' + kel.map(g => '<div class="soap-h">' + esc(g.k) + '</div><div class="inline" style="margin-bottom:8px">' + g.items.map(x => '<label class="chk chip" style="min-height:36px"><input type="checkbox" data-lr="' + esc(x.id_lab) + '"' + (x.bertarif ? '' : ' disabled') + '>' + esc(x.nama) + (x.bertarif ? ' <span class="muted">' + rp(x.tarif) + '</span>' : ' <span class="muted">(tarif belum diatur)</span>') + '</label>').join('') + '</div>').join('') +
      field('Catatan klinis untuk laboratorium', '<input class="input" id="lr-cat" maxlength="300" placeholder="mis. curiga anemia, demam 3 hari">') + '<button class="btn primary" data-act="lrpesan">' + ic('send', 'sm') + 'Pesan pemeriksaan</button></div></details>' : '') + '</div>';
}
ACT.lrpesan = async () => {
  const ids = $$('[data-lr]:checked').map(x => x.dataset.lr); if (!ids.length) { toast('Pilih minimal satu pemeriksaan.', 'err'); return; }
  await A('lab.order', { id_kunjungan: S.labR.idK, items: ids, catatan_klinis: ($('#lr-cat') || {}).value || '' }, { msg: true }); labRmeDraw(S.labR.idK);
};
ACT.lrbatal = async d => { if (!(await confirmBox('Batalkan order lab', 'Batalkan pesanan pemeriksaan ini?', 'Batalkan order', true))) return; await A('lab.batal', { id_order: d.id, alasan: 'Dibatalkan oleh dokter' }, { msg: true }); labRmeDraw(S.labR.idK); };
ACT.lrcetak = () => previewDok('lab', S.labR.idK);

/* ---------- Kasir: peringatan bila ada order lab belum selesai (tetap ditagihkan) ---------- */
const _drawTagihanAsli = drawTagihan;
drawTagihan = function () {
  _drawTagihanAsli();
  const t = S.ksT, box = $('#ks-det .card-b');
  if (t && t.pending_lab && box) box.insertAdjacentHTML('afterbegin', '<div class="alert warn" style="margin-bottom:10px">' + ic('alert') + '<span>' + t.pending_lab + ' pemeriksaan lab belum selesai (tetap ditagihkan).</span></div>');
};


/* ============================================================
   MODUL SATUSEHAT (Fase 5) — tab baru di Administrasi + penghubung pasien otomatis.
   Tidak mengubah halaman lama: membungkus PAGES.admin / adDraw / AM.
   ============================================================ */
const SS_STATUS = { belum: ['Belum dikirim', 'idle'], selesai: ['Terkirim', 'ok'], perlu_data: ['Perlu data', 'warn'], gagal: ['Gagal', 'err'], sebagian: ['Sebagian', 'info'], terkirim: ['Terkirim', 'ok'], dilewati: ['Dilewati', 'warn'], tertunda: ['Tertunda', 'info'] };
const ssB = s => { const x = SS_STATUS[s] || [s, 'idle']; return badge(x[0], x[1]); };
const _adDrawAsli = adDraw;
adDraw = async function () { if (S.ad && S.ad.tab === 'satusehat') return ssDraw(); return _adDrawAsli(); };
const _adminAsli = PAGES.admin;
PAGES.admin = async function (v, p) {
  await _adminAsli(v, p);
  const tabs = $('.tabs', v); if (tabs && !$('[data-t=satusehat]', tabs)) tabs.insertAdjacentHTML('beforeend', '<button class="tab" data-act="adtab" data-t="satusehat">SATUSEHAT</button>');
  $$('.tabs .tab', v).forEach(x => x.classList.toggle('active', x.dataset.t === S.ad.tab));
};
const _AMasli = AM;                                   // pasien baru/diubah dengan NIK → hubungkan ke SATUSEHAT diam-diam (NIK tidak disimpan)
AM = async function (action, payload) {
  const r = await _AMasli(action, payload);
  if (action === 'pasien.simpan' && payload && payload.nik && r && r.data && r.data.pasien) {
    A('ss.pasien.hubungkan', { no_rm: r.data.pasien.no_rm, nik: payload.nik }, { quiet: true }).then(() => toast('Pasien terhubung ke SATUSEHAT.', 'ok')).catch(() => { });
  }
  return r;
};

async function ssDraw() {
  const b = $('#ad-body'); if (!b) return; S.ss = S.ss || { tab: 'antrean', f: '' };
  $$('.tabs .tab').forEach(x => x.classList.toggle('active', x.dataset.t === 'satusehat'));
  const st = await A('ss.status', {}); if (S.ad.tab !== 'satusehat') return; S.ssSt = st; const k = st.konfig;
  const subs = [['antrean', 'Antrean kirim'], ['konfig', 'Konfigurasi'], ['dokter', 'Dokter & lokasi'], ['obat', 'Obat (KFA)'], ['tindakan', 'Tindakan (ICD-9)'], ['lab', 'Lab (LOINC)'], ['pasien', 'Hubungkan pasien']];
  b.innerHTML = '<div class="grid g-kpi" style="margin-bottom:14px">' +
    [['Integrasi', k.aktif ? 'Aktif' : 'Tidak aktif', k.env === 'PROD' ? 'PRODUKSI' : 'Sandbox'], ['Terkirim', st.ringkas.selesai, 'kunjungan'], ['Perlu data', st.ringkas.perlu_data, 'lengkapi data'], ['Gagal', st.ringkas.gagal, 'kirim ulang'], ['Belum diproses', st.belum_dikirim, 'dari ' + st.kunjungan_layak + ' kunjungan layak']].map(x => '<div class="card kpi" style="padding:12px 16px"><div class="lbl">' + x[0] + '</div><div class="val" style="font-size:22px">' + esc(x[1]) + '</div><span class="small muted">' + esc(x[2]) + '</span></div>').join('') + '</div>' +
    (!k.siap ? '<div class="alert warn" style="margin-bottom:12px">' + ic('alert') + '<span>Konfigurasi belum lengkap. Isi Organization ID, Client ID, dan Client Secret di tab <b>Konfigurasi</b>.</span></div>' : '') +
    (k.aktif && !st.trigger ? '<div class="alert info" style="margin-bottom:12px">' + ic('clock') + '<span>Pengiriman otomatis belum terpasang. Jalankan <span class="mono">setupTriggerSatusehat()</span> sekali dari editor Apps Script, atau kirim manual lewat tombol “Proses sekarang”.</span></div>' : '') +
    '<div class="seg" style="margin-bottom:12px;flex-wrap:wrap">' + subs.map(s => '<button data-act="sstab" data-t="' + s[0] + '" class="' + (S.ss.tab === s[0] ? 'active' : '') + '">' + s[1] + '</button>').join('') + '</div><div id="ss-body"></div>';
  await ssSub();
}
ACT.sstab = d => { S.ss.tab = d.t; $$('.seg button[data-t]').forEach(x => x.classList.toggle('active', x.dataset.t === d.t)); ssSub(); };
async function ssSub() {
  const b = $('#ss-body'); if (!b) return; const t = S.ss.tab;
  if (t === 'konfig') return ssKonfigUi(b);
  if (t === 'antrean') {
    const d = await A('ss.antrean', { status: S.ss.f }); S.ssA = d.rows;
    b.innerHTML = '<div class="card"><div class="card-h"><h3>Kunjungan selesai → SATUSEHAT</h3><div class="inline"><select class="select" style="width:auto;min-height:36px" id="ss-f" aria-label="Filter status">' + opts([{ v: '', l: 'Semua status' }, { v: 'belum', l: 'Belum dikirim' }, { v: 'perlu_data', l: 'Perlu data' }, { v: 'gagal', l: 'Gagal' }, { v: 'sebagian', l: 'Sebagian' }, { v: 'selesai', l: 'Terkirim' }], S.ss.f) + '</select><button class="btn sm primary" data-act="sskirim">' + ic('send', 'sm') + 'Proses sekarang</button></div></div><div class="card-b flush">' + table([
      { h: 'Kunjungan', f: r => '<b>' + esc(r.nama) + '</b><div class="small muted">' + tglId(r.tanggal) + ' · ' + esc(r.dokter) + '</div>' },
      { h: 'Status', f: r => ssB(r.status) + (r.ringkas ? '<div class="small muted">' + esc(r.ringkas) + '</div>' : '') },
      { h: 'Data yang kurang', f: r => r.kurang.length ? '<div class="small" style="color:var(--warn)">' + r.kurang.slice(0, 3).map(esc).join('<br>') + (r.kurang.length > 3 ? '<br>+' + (r.kurang.length - 3) + ' lainnya' : '') + '</div>' : '<span class="muted">—</span>' },
      { h: '', cls: 'right nowrap', f: (r, i) => '<button class="btn sm" data-act="ssdetail" data-i="' + i + '">Detail</button> <button class="btn sm" data-act="sskirim" data-i="' + i + '">' + (r.status === 'selesai' ? 'Cek ulang' : 'Kirim ulang') + '</button>' }
    ], d.rows, { empty: 'Belum ada kunjungan selesai pada periode kirim.' }) + '</div></div>';
    $('#ss-f').addEventListener('change', e => { S.ss.f = e.target.value; ssSub(); });
    return;
  }
  if (t === 'pasien') return ssPasienUi(b);
  const d = await A('ss.ref.list', {}); S.ssR = d;
  if (t === 'dokter') {
    b.innerHTML = '<div class="alert info" style="margin-bottom:12px">' + ic('shield') + '<span>Nomor IHS dicari dari NIK, lalu <b>hanya nomor IHS yang disimpan</b>. NIK tidak disimpan di mana pun.</span></div><div class="card"><div class="card-b flush">' + table([
      { h: 'Dokter', f: r => '<b>' + esc(r.nama) + '</b><div class="small muted">' + esc(r.poli) + (r.sip ? ' · SIP ' + esc(r.sip) : '') + '</div>' },
      { h: 'Nomor IHS', f: r => r.ihs ? '<span class="mono">' + esc(r.ihs) + '</span>' : badge('Belum terhubung', 'warn') },
      { h: 'ID Location poli', f: r => '<input class="input" style="min-height:36px" data-ssk="lokasi" data-ref="' + esc(r.user_id) + '" value="' + esc(r.lokasi) + '" placeholder="UUID Location dari SATUSEHAT" aria-label="ID Location ' + esc(r.nama) + '">' },
      { h: '', cls: 'right nowrap', f: (r, i) => '<button class="btn sm" data-act="ssrefsimpan" data-i="' + i + '" data-tipe="lokasi" data-nama="' + esc(r.poli) + '">Simpan lokasi</button> <button class="btn sm primary" data-act="sshubdok" data-i="' + i + '">' + (r.ihs ? 'Hubungkan ulang' : 'Hubungkan (NIK)') + '</button>' }
    ], d.dokter) + '</div></div>';
  } else {
    const cfg = { obat: { rows: d.obat, ref: 'id_obat', kode: 'kfa', nama: 'nama', ph: 'mis. 93001019', h: 'Kode KFA', sub: r => esc(r.satuan) }, tindakan: { rows: d.tindakan, ref: 'id_layanan', kode: 'icd9', nama: 'nama', ph: 'mis. 93.94', h: 'Kode ICD-9-CM', sub: r => esc(r.kategori) }, lab: { rows: d.lab, ref: 'id_lab', kode: 'loinc', nama: 'nama', ph: 'LOINC panel/tes, mis. 58410-2', h: 'LOINC pemeriksaan', sub: r => r.jumlah_param + ' parameter' + (r.param_tanpa_loinc ? ' · <b style="color:var(--warn)">' + r.param_tanpa_loinc + ' tanpa LOINC</b> (isi di Laboratorium → Master)' : '') } }[t];
    b.innerHTML = (t === 'lab' ? '<div class="alert info" style="margin-bottom:12px">' + ic('flask') + '<span>Pemeriksaan dengan satu parameter memakai LOINC parameter itu. Paket (mis. Darah Lengkap) memerlukan LOINC panel di sini. LOINC tiap parameter diisi di Laboratorium → Master.</span></div>' : '') +
      '<div class="card"><div class="card-b flush">' + table([{ h: t === 'obat' ? 'Obat' : t === 'tindakan' ? 'Tindakan' : 'Pemeriksaan', f: r => '<b>' + esc(r[cfg.nama]) + '</b><div class="small muted">' + cfg.sub(r) + '</div>' }, { h: cfg.h, f: r => '<input class="input mono" style="min-height:36px" data-ssk="' + t + '" data-ref="' + esc(r[cfg.ref]) + '" value="' + esc(r[cfg.kode]) + '" placeholder="' + esc(cfg.ph) + '" aria-label="' + esc(cfg.h + ' ' + r[cfg.nama]) + '">' }, { h: 'Status', f: r => r[cfg.kode] ? badge('Terisi', 'ok') : badge('Kosong', 'warn') }, { h: '', cls: 'right', f: (r, i) => '<button class="btn sm" data-act="ssrefsimpan" data-i="' + i + '" data-tipe="' + t + '" data-nama="' + esc(r[cfg.nama]) + '">Simpan</button>' }], cfg.rows) + '</div></div>';
  }
}
ACT.ssrefsimpan = async d => {
  const inp = $('[data-ssk="' + d.tipe + '"][data-ref]', $('#ss-body')); const rows = { lokasi: S.ssR.dokter, obat: S.ssR.obat, tindakan: S.ssR.tindakan, lab: S.ssR.lab }[d.tipe], key = { lokasi: 'user_id', obat: 'id_obat', tindakan: 'id_layanan', lab: 'id_lab' }[d.tipe], row = rows[+d.i];
  const el = $$('[data-ssk="' + d.tipe + '"]', $('#ss-body')).filter(x => x.dataset.ref === row[key])[0];
  await A('ss.ref.simpan', { tipe: d.tipe, ref: row[key], kode: el.value.trim(), nama: d.nama }, { msg: true });
  const t = S.ss.tab; await ssSub();
};
ACT.sshubdok = d => {
  const r = S.ssR.dokter[+d.i];
  modal({ title: 'Hubungkan Dokter — ' + r.nama, body: '<div class="alert info" style="margin-bottom:10px">' + ic('shield') + '<span>NIK dipakai sekali untuk mencari nomor IHS di SATUSEHAT, lalu <b>tidak disimpan</b>.</span></div>' + field('NIK dokter (16 digit)', '<input class="input" inputmode="numeric" maxlength="16" data-f="nik" autocomplete="off">'),
    buttons: [{ label: 'Batal', close: true }, { label: 'Cari & hubungkan', cls: 'primary', fn: async m => { await A('ss.dokter.hubungkan', { user_id: r.user_id, nik: formData(m.body).nik }, { msg: true }); m.close(); ssSub(); } }] });
};
async function ssPasienUi(b) {
  b.innerHTML = '<div class="alert info" style="margin-bottom:12px">' + ic('shield') + '<span>Pasien baru yang diinput dengan NIK otomatis terhubung. Untuk pasien lama, cari lalu masukkan NIK satu kali. NIK tidak disimpan; hanya nomor IHS.</span></div><div class="card"><div class="card-b"><input class="input" id="ssp-q" type="search" placeholder="Nama / No. RM pasien…" aria-label="Cari pasien"></div><div class="card-b flush" id="ssp-l"></div></div>';
  $('#ssp-q').addEventListener('input', debounce(async () => { const q = $('#ssp-q').value.trim(); if (q.length < 2) { $('#ssp-l').innerHTML = ''; return; } const rs = await A('pasien.cari', { q: q }, { quiet: true }).catch(() => []); S.sspR = rs; $('#ssp-l').innerHTML = table([{ h: 'Pasien', f: r => '<b>' + esc(r.nama) + '</b><div class="small muted mono">' + esc(r.no_rm) + '</div>' }, { h: '', cls: 'right', f: (r, i) => '<button class="btn sm primary" data-act="sshubpas" data-i="' + i + '">Hubungkan (NIK)</button>' }], rs, { empty: 'Tidak ditemukan.' }); }, 300));
}
ACT.sshubpas = d => {
  const r = S.sspR[+d.i];
  modal({ title: 'Hubungkan Pasien — ' + r.nama, body: field('NIK pasien (16 digit)', '<input class="input" inputmode="numeric" maxlength="16" data-f="nik" autocomplete="off">', 'Tidak disimpan; hanya nomor IHS yang disimpan.'), buttons: [{ label: 'Batal', close: true }, { label: 'Cari & hubungkan', cls: 'primary', fn: async m => { await A('ss.pasien.hubungkan', { no_rm: r.no_rm, nik: formData(m.body).nik }, { msg: true }); m.close(); } }] });
};
function ssKonfigUi(b) {
  const k = S.ssSt.konfig;
  b.innerHTML = '<div class="grid g-2" style="align-items:start"><div class="card"><div class="card-h"><h3>Kredensial SATUSEHAT</h3>' + (k.siap ? badge('Lengkap', 'ok') : badge('Belum lengkap', 'warn')) + '</div><div class="card-b" id="ssk">' +
    field('Lingkungan', '<select class="select" data-f="env">' + opts([{ v: 'STG', l: 'Sandbox / Staging (uji)' }, { v: 'PROD', l: 'Produksi' }], k.env) + '</select>', 'Mulai dari Sandbox. Produksi hanya setelah uji sandbox lulus.') +
    field('Organization ID', '<input class="input" data-f="org_id" value="' + esc(k.org_id) + '" autocomplete="off">') + field('Client ID', '<input class="input" data-f="client_id" value="' + esc(k.client_id) + '" autocomplete="off">') +
    field('Client Secret', '<input class="input" type="password" data-f="client_secret" autocomplete="new-password" placeholder="' + (k.client_secret_set ? 'Tersimpan (' + esc(k.client_secret_masked) + ') — kosongkan bila tidak diubah' : 'Tempel client secret') + '">', 'Disimpan di Script Properties, tidak pernah ditampilkan lagi.') + '</div></div>' +
    '<div class="card"><div class="card-h"><h3>Pengiriman</h3></div><div class="card-b" id="ssk2">' +
    field('Kirim data sejak tanggal', '<input class="input" type="date" data-f="mulai" value="' + esc(k.mulai) + '">', 'Kunjungan sebelum tanggal ini tidak dikirim. Wajib untuk Produksi.') +
    '<label class="chk" style="margin-bottom:8px"><input type="checkbox" data-f="aktif" ' + (k.aktif ? 'checked' : '') + '> Aktifkan pengiriman ke SATUSEHAT</label>' +
    '<details style="margin-top:6px"><summary class="fw6" style="cursor:pointer;min-height:36px">Relay IP tetap (opsional)</summary>' + field('URL relay (https)', '<input class="input" data-f="relay_url" value="' + esc(k.relay_url) + '" placeholder="https://relay.klinik.id/proxy">', 'Isi bila SATUSEHAT mewajibkan IP tetap. Kosong = langsung dari Apps Script.') + field('Kunci relay', '<input class="input" type="password" data-f="relay_key" autocomplete="new-password" placeholder="' + (k.relay_key_set ? 'Tersimpan — kosongkan bila tidak diubah' : '') + '">') + '</details></div></div></div>' +
    '<div class="inline" style="justify-content:flex-end;margin-top:14px"><button class="btn" data-act="ssuji">' + ic('check', 'sm') + 'Uji koneksi</button><button class="btn primary" data-act="sskonf">Simpan konfigurasi</button></div>';
}
ACT.sskonf = async () => {
  const f = Object.assign(formData($('#ssk')), formData($('#ssk2'))); if (!f.client_secret) delete f.client_secret; if (!f.relay_key) delete f.relay_key;
  if (f.env === 'PROD' && f.aktif === 'ya' && !(await confirmBox('Aktifkan PRODUKSI', 'Data pasien nyata akan dikirim ke SATUSEHAT produksi sejak ' + (f.mulai || '(tanggal belum diisi)') + '. Pastikan uji sandbox sudah lulus.', 'Ya, aktifkan produksi', true))) return;
  await A('ss.konfig.simpan', f, { msg: true }); ssDraw();
};
ACT.ssuji = async () => { const r = await AM('ss.uji', {}); toast(r.message, r.data && r.data.organisasi ? 'ok' : 'warn'); };
ACT.sskirim = async d => {
  const id = d.i !== undefined ? S.ssA[+d.i].id_kunjungan : '';
  const r = await AM('ss.kirim', id ? { id_kunjungan: id } : {}); toast(r.message, r.data && r.data.gagal ? 'warn' : 'ok'); ssSub(); ssDrawKpiRefresh();
};
function ssDrawKpiRefresh() { A('ss.status', {}, { quiet: true }).then(st => { S.ssSt = st; }).catch(() => { }); }
ACT.ssdetail = async d => {
  const r = S.ssA[+d.i], x = await A('ss.log', { id_kunjungan: r.id_kunjungan });
  modal({ title: 'Detail SATUSEHAT — ' + r.nama, size: 'xl', footer: false, body:
    (x.kekurangan.length ? '<div class="alert warn" style="margin-bottom:12px">' + ic('alert') + '<span><b>Data wajib belum lengkap:</b><br>' + x.kekurangan.map(esc).join('<br>') + '</span></div>' : '<div class="alert ok" style="margin-bottom:12px">' + ic('check') + '<span>Data wajib lengkap.</span></div>') +
    table([{ h: 'Resource', f: b => '<b>' + esc(b.tipe) + '</b><div class="small muted">' + esc(b.ref) + '</div>' }, { h: 'Status', f: b => ssB(b.status) + (b.percobaan ? '<div class="small muted">' + b.percobaan + 'x gagal</div>' : '') }, { h: 'ID SATUSEHAT', cls: 'mono small', f: b => esc(b.resource_id) }, { h: 'Pesan', cls: 'small', f: b => esc(b.pesan) }, { h: 'Waktu', cls: 'small nowrap', f: b => esc(String(b.waktu).slice(0, 16)) }], x.baris, { empty: 'Belum ada percobaan kirim.' }) });
};


/* ============================================================
   MODUL KONTAK & WHATSAPP (Fase 6): antrean pesan, CRM kontak, pesan massal (blast), pengaturan Fonnte.
   Menu baru; tidak mengubah halaman lama.
   ============================================================ */
NAV.splice(NAV.findIndex(n => n.id === 'laporan'), 0, { id: 'crm', t: 'Kontak & WhatsApp', i: 'send', r: [SA, PR], g: 'Administrasi' });
const NT_STATUS = { antri: ['Antre', 'warn'], terkirim: ['Diterima Fonnte', 'ok'], gagal: ['Gagal', 'err'], batal: ['Batal', 'idle'] };
const ntB = s => { const x = NT_STATUS[s] || [s, 'idle']; return badge(x[0], x[1]); };
PAGES.crm = async function (v) {
  const adm = S.user.peran === SA; S.nt = S.nt || { tab: 'antrean', f: '', c: { q: '', tag: '', status_wa: '', opt_out: '' } };
  if (!adm && (S.nt.tab === 'blast' || S.nt.tab === 'atur')) S.nt.tab = 'antrean';
  const subs = [['antrean', 'Antrean pesan'], ['kontak', 'Kontak']].concat(adm ? [['blast', 'Pesan massal'], ['atur', 'Pengaturan']] : []);
  v.innerHTML = '<div class="page-head"><div><h1>Kontak &amp; WhatsApp</h1><div class="sub">Antrean notifikasi otomatis, daftar kontak pasien, dan pesan massal.</div></div></div><div class="seg" style="margin-bottom:12px;flex-wrap:wrap" id="nt-seg">' + subs.map(s => '<button data-act="nttab" data-t="' + s[0] + '" class="' + (S.nt.tab === s[0] ? 'active' : '') + '">' + s[1] + '</button>').join('') + '</div><div id="nt-body"></div>';
  await ntDraw();
};
ACT.nttab = d => { S.nt.tab = d.t; $$('#nt-seg button').forEach(b => b.classList.toggle('active', b.dataset.t === d.t)); ntDraw(); };
async function ntDraw() { const t = S.nt.tab; if (t === 'antrean') return ntAntrean(); if (t === 'kontak') return ntKontak(); if (t === 'blast') return ntBlast(); return ntAtur(); }

/* ---------- Antrean pesan ---------- */
async function ntAntrean() {
  const b = $('#nt-body'); if (!b) return; const adm = S.user.peran === SA;
  const [st, d] = await Promise.all([A('notif.status', {}), A('notif.antrean', { status: S.nt.f })]); if (S.page !== 'crm') return; S.ntA = d.rows;
  b.innerHTML = '<div class="grid g-kpi" style="margin-bottom:12px">' + [['Menunggu dikirim', st.hitung.antri], ['Diterima Fonnte hari ini', st.hitung.terkirim_hari_ini], ['Gagal', st.hitung.gagal], ['Status', st.konfig.aktif ? (st.dijeda ? 'Dijeda' : 'Aktif') : 'Tidak aktif']].map(x => '<div class="card kpi" style="padding:12px 16px"><div class="lbl">' + x[0] + '</div><div class="val" style="font-size:22px">' + esc(x[1]) + '</div></div>').join('') + '</div>' +
    (st.dijeda ? '<div class="alert err" style="margin-bottom:12px">' + ic('alert') + '<span>Pengiriman dijeda: <b>' + esc(st.galat) + '</b>. Pesan tetap antre dan terkirim otomatis setelah masalah teratasi (periksa token dan koneksi perangkat WhatsApp di Fonnte).</span></div>' : '') +
    (!st.konfig.aktif ? '<div class="alert info" style="margin-bottom:12px">' + ic('send') + '<span>Notifikasi Fonnte belum aktif; pesan memakai jalur lama. ' + (adm ? 'Aktifkan di tab Pengaturan.' : 'Hubungi Super Admin.') + '</span></div>' : '') +
    (st.konfig.aktif && !st.trigger && adm ? '<div class="alert info" style="margin-bottom:12px">' + ic('clock') + '<span>Pengiriman otomatis belum terpasang. Jalankan <span class="mono">setupTriggerNotif()</span> sekali dari editor Apps Script.</span></div>' : '') +
    '<div class="card"><div class="card-h"><h3>Pesan terbaru</h3><div class="inline"><select class="select" style="width:auto;min-height:36px" id="nt-f" aria-label="Filter status">' + opts([{ v: '', l: 'Semua' }, { v: 'antri', l: 'Antre' }, { v: 'terkirim', l: 'Diterima Fonnte' }, { v: 'gagal', l: 'Gagal' }, { v: 'batal', l: 'Batal' }], S.nt.f) + '</select>' + (adm ? '<button class="btn sm primary" data-act="ntproses">' + ic('send', 'sm') + 'Proses sekarang</button>' : '') + '</div></div><div class="card-b flush">' + table([
      { h: 'Waktu', cls: 'mono nowrap small', f: r => esc(String(r.dibuat).slice(5, 16)) },
      { h: 'Penerima', f: r => '<b>' + esc(r.nama) + '</b><div class="small muted mono">' + esc(r.no_tujuan) + '</div>' },
      { h: 'Jenis', f: r => esc(r.event) + (r.blast ? ' <span class="chip">massal</span>' : '') },
      { h: 'Status', f: r => ntB(r.status) + (r.percobaan ? '<div class="small muted">' + r.percobaan + 'x dicoba</div>' : '') + (r.status === 'gagal' ? '<div class="small" style="color:var(--err)">' + esc(r.respon) + '</div>' : '') },
      { h: '', cls: 'right nowrap', f: (r, i) => (r.status === 'gagal' ? '<button class="btn sm" data-act="ntulang" data-i="' + i + '">Kirim ulang</button>' : '') + (r.status === 'antri' ? '<button class="btn sm icon-only" data-act="ntbatal" data-i="' + i + '" aria-label="Batalkan">' + ic('x', 'sm') + '</button>' : '') }
    ], d.rows, { empty: 'Belum ada pesan.' }) + '</div></div>';
  $('#nt-f').addEventListener('change', e => { S.nt.f = e.target.value; ntAntrean(); });
}
ACT.ntproses = async () => { const r = await AM('notif.proses', {}); toast(r.message, r.data && r.data.gagal ? 'warn' : 'ok'); ntAntrean(); };
ACT.ntulang = async d => { await A('notif.ulang', { id_antrian: S.ntA[+d.i].id_antrian }, { msg: true }); ntAntrean(); };
ACT.ntbatal = async d => { await A('notif.batal', { id_antrian: S.ntA[+d.i].id_antrian }, { msg: true }); ntAntrean(); };

/* ---------- Kontak (CRM) ---------- */
async function ntKontak() {
  const b = $('#nt-body'); if (!b) return; const c = S.nt.c;
  b.innerHTML = '<div class="card" style="margin-bottom:12px"><div class="card-b"><div class="row" style="align-items:end"><div class="field" style="margin:0"><input class="input" id="ck-q" type="search" placeholder="Nama / No. RM / nomor WA…" value="' + esc(c.q) + '" aria-label="Cari kontak"></div><select class="select" id="ck-tag" aria-label="Tag"></select><select class="select" id="ck-st" aria-label="Status WhatsApp">' + opts([{ v: '', l: 'Semua status WA' }, { v: 'Terdaftar', l: 'Terdaftar WA' }, { v: 'Tidak Terdaftar', l: 'Tidak terdaftar' }, { v: 'belum', l: 'Belum dicek' }], c.status_wa) + '</select><select class="select" id="ck-oo" aria-label="Opt-out">' + opts([{ v: '', l: 'Semua' }, { v: 'ya', l: 'Opt-out' }, { v: 'tidak', l: 'Bukan opt-out' }], c.opt_out) + '</select></div><div class="inline" style="margin-top:10px"><button class="btn sm" data-act="cksync">' + ic('refresh', 'sm') + 'Sinkronkan kontak</button><button class="btn sm" data-act="ckcek">' + ic('check', 'sm') + 'Cek nomor WhatsApp (50 sekali)</button><span class="spacer"></span><span class="small muted" id="ck-info"></span></div></div></div><div class="card"><div class="card-b flush" id="ck-l"></div></div>';
  const load = async () => {
    const d = await A('crm.list', { q: c.q, tag: c.tag, status_wa: c.status_wa, opt_out: c.opt_out }, { quiet: true }); S.ckR = d.rows;
    $('#ck-tag').innerHTML = opts(d.tag, c.tag, 'Semua tag'); $('#ck-info').textContent = d.total + ' kontak · ' + d.ringkas.opt_out + ' opt-out · ' + d.ringkas.tidak_terdaftar + ' tidak terdaftar WA · ' + d.ringkas.belum_dicek + ' belum dicek';
    $('#ck-l').innerHTML = table([
      { h: 'Kontak', f: r => '<b>' + esc(r.nama) + '</b><div class="small muted mono">' + esc(r.no_rm) + '</div>' + (r.tag.length ? '<div style="margin-top:4px">' + r.tag.map(t => '<span class="chip">' + esc(t) + '</span>').join(' ') + '</div>' : '') },
      { h: 'WhatsApp', f: r => '<span class="mono">' + esc(r.no_wa || '—') + '</span><div>' + (r.status_wa === 'Terdaftar' ? badge('Terdaftar', 'ok') : r.status_wa === 'Tidak Terdaftar' ? badge('Tidak terdaftar', 'err') : badge('Belum dicek', 'idle')) + (r.duplikat ? ' <span class="chip err" title="Nomor sama dipakai kontak lain">nomor ganda</span>' : '') + '</div>' },
      { h: 'Persetujuan', f: r => (r.consent ? badge('Setuju WA', 'ok') : badge('Tidak setuju', 'warn')) + (r.opt_out === 'ya' ? '<div>' + badge('Opt-out', 'err') + '</div>' : '') },
      { h: 'Pesan keluar', cls: 'right mono', f: r => r.pesan_keluar + (r.terakhir ? '<div class="small muted">' + tglId(r.terakhir) + '</div>' : '') },
      { h: '', cls: 'right', f: (r, i) => '<button class="btn sm" data-act="ckdetail" data-i="' + i + '">Detail</button>' }
    ], d.rows, { empty: 'Belum ada kontak. Klik “Sinkronkan kontak” untuk mengambil dari data pasien.' });
  };
  S.ckLoad = load; await load();
  const re = debounce(() => { c.q = $('#ck-q').value; c.tag = $('#ck-tag').value; c.status_wa = $('#ck-st').value; c.opt_out = $('#ck-oo').value; load().catch(() => { }); }, 300);
  ['#ck-q', '#ck-tag', '#ck-st', '#ck-oo'].forEach(s => $(s).addEventListener(s === '#ck-q' ? 'input' : 'change', re));
}
ACT.cksync = async () => { await A('crm.sync', {}, { msg: true }); S.ckLoad(); };
ACT.ckcek = async () => { const r = await AM('crm.cekwa', {}); toast(r.message, 'ok'); S.ckLoad(); };
ACT.ckdetail = async d => {
  const r = S.ckR[+d.i], inter = await A('crm.interaksi.list', { no_rm: r.no_rm });
  const m = modal({ title: 'Kontak — ' + r.nama, size: 'lg', body:
    '<div class="muted small mono" style="margin-bottom:10px">' + esc(r.no_rm) + ' · ' + esc(r.no_wa || 'tanpa nomor') + '</div>' + field('Tag (pisahkan koma)', '<input class="input" data-f="tag" value="' + esc(r.tag.join(', ')) + '" placeholder="mis. diabetes, lansia">') + field('Catatan', '<textarea class="textarea" data-f="catatan" style="min-height:60px">' + esc(r.catatan) + '</textarea>') +
    '<label class="chk"><input type="checkbox" data-f="opt_out" ' + (r.opt_out === 'ya' ? 'checked' : '') + '> Opt-out: jangan kirim pesan WhatsApp (otomatis maupun massal)</label>' +
    '<h4 style="margin:12px 0 6px">Riwayat interaksi</h4><div class="card-b flush" style="max-height:200px;overflow:auto;border:1px solid var(--border);border-radius:8px">' + (inter.length ? inter.map(i => '<div class="qrow" style="display:block;padding:8px 12px"><span class="chip">' + esc(i.kanal) + ' · ' + esc(i.arah) + '</span> <span class="small muted">' + esc(String(i.tanggal).slice(0, 16)) + ' · ' + esc(i.oleh) + '</span><div class="small">' + esc(i.ringkasan) + '</div></div>').join('') : empty('Belum ada interaksi.', 'inbox')) + '</div>' +
    '<h4 style="margin:12px 0 6px">Catat interaksi baru</h4><div class="row" style="grid-template-columns:140px 140px 1fr"><select class="select" id="ci-k">' + opts([{ v: 'telepon', l: 'Telepon' }, { v: 'kunjungan', l: 'Kunjungan' }, { v: 'WA', l: 'WhatsApp' }, { v: 'lain', l: 'Lainnya' }]) + '</select><select class="select" id="ci-a">' + opts([{ v: 'masuk', l: 'Masuk' }, { v: 'keluar', l: 'Keluar' }]) + '</select><input class="input" id="ci-r" placeholder="Ringkasan singkat…" maxlength="500"></div><button class="btn sm" style="margin-top:8px" data-ci-add>' + ic('plus', 'sm') + 'Tambah catatan</button>',
    buttons: [{ label: 'Tutup', close: true }, { label: 'Simpan kontak', cls: 'primary', fn: async mm => { const f = formData(mm.body); await A('crm.simpan', { no_rm: r.no_rm, tag: f.tag, catatan: f.catatan, opt_out: f.opt_out }, { msg: true }); mm.close(); S.ckLoad(); } }] });
  $('[data-ci-add]', m.body).onclick = run(async () => { await A('crm.interaksi.tambah', { no_rm: r.no_rm, kanal: $('#ci-k', m.body).value, arah: $('#ci-a', m.body).value, ringkasan: $('#ci-r', m.body).value }, { msg: true }); m.close(); S.ckLoad(); });
};

/* ---------- Pesan massal (blast) ---------- */
async function ntBlast() {
  const b = $('#nt-body'); if (!b) return; S.nb = S.nb || {};
  const [lst, kt] = await Promise.all([A('blast.list', {}), A('crm.list', { q: '__' }, { quiet: true }).catch(() => ({ tag: [] }))]);
  b.innerHTML = '<div class="grid g-2" style="align-items:start"><div class="card"><div class="card-h"><h3>Buat pesan massal</h3></div><div class="card-b" id="bl-f">' +
    '<div class="alert info" style="margin-bottom:10px">' + ic('shield') + '<span>Hanya dikirim ke pasien yang <b>setuju menerima WhatsApp</b> dan tidak opt-out. Nomor ganda dikirim sekali; nomor tidak terdaftar WhatsApp dilewati. Pengiriman bertahap pada jam kirim.</span></div>' +
    field('Judul (internal)', '<input class="input" data-f="judul" maxlength="80" placeholder="mis. Edukasi hipertensi Desember">') + field('Isi pesan', '<textarea class="textarea" data-f="pesan" maxlength="1000" style="min-height:96px" placeholder="Halo {nama}, ayo cek tekanan darah rutin di {klinik}."></textarea>', 'Variabel: {nama} {klinik}. Tulis pesan yang relevan dan tidak berlebihan agar nomor klinik aman.') +
    '<h4 style="margin:8px 0">Sasaran</h4><div class="row">' + field('Tag kontak', '<select class="select" data-f="tag">' + opts(kt.tag || [], '', 'Semua') + '</select>') + field('Penjamin', '<select class="select" data-f="penjamin">' + opts([{ v: '', l: 'Semua' }, { v: 'umum', l: 'Umum' }, { v: 'bpjs', l: 'BPJS' }, { v: 'asuransi', l: 'Asuransi' }], '') + '</select>') + field('Jenis kelamin', '<select class="select" data-f="jk">' + opts([{ v: '', l: 'Semua' }, { v: 'L', l: 'Laki-laki' }, { v: 'P', l: 'Perempuan' }], '') + '</select>') + '</div>' +
    '<div class="row">' + field('Kunjungan terakhir sejak', '<input class="input" type="date" data-f="sejak">') + field('Umur min', '<input class="input" type="number" min="0" data-f="umur_min">') + field('Umur maks', '<input class="input" type="number" min="0" data-f="umur_max">') + '</div>' +
    '<h4 style="margin:8px 0">Pengiriman</h4><div class="row">' + field('Ukuran batch', '<select class="select" data-f="ukuran_batch">' + opts([10, 20, 50], 10) + '</select>', 'Pesan per putaran.') + field('Jeda min (dtk)', '<input class="input" type="number" min="2" data-f="jeda_min" value="3">') + field('Jeda maks (dtk)', '<input class="input" type="number" min="2" data-f="jeda_max" value="8">') + '</div>' +
    '<div id="bl-pv" style="margin:8px 0"></div><div class="inline"><button class="btn" data-act="blpv">' + ic('eye', 'sm') + 'Pratinjau penerima</button><button class="btn primary" data-act="blbuat" id="bl-go" disabled>' + ic('send', 'sm') + 'Jadwalkan pengiriman</button></div></div></div>' +
    '<div class="card"><div class="card-h"><h3>Riwayat pesan massal</h3></div><div class="card-b flush">' + table([
      { h: 'Pesan', f: r => '<b>' + esc(r.judul) + '</b><div class="small muted">' + tglId(r.tanggal) + ' · batch ' + r.batch + ' · jeda ' + esc(r.jeda) + '</div>' },
      { h: 'Progres', f: r => '<div class="progress" style="margin-bottom:4px"><i style="width:' + (r.total ? Math.round((r.terkirim + r.gagal + r.batal) / r.total * 100) : 0) + '%"></i></div><span class="small">' + r.terkirim + ' terkirim · ' + r.antri + ' antre · ' + r.gagal + ' gagal / ' + r.total + '</span>' },
      { h: 'Status', f: r => badge(r.status, r.status === 'Berjalan' ? 'info' : r.status === 'Selesai' ? 'ok' : 'idle') },
      { h: '', cls: 'right', f: (r, i) => r.status === 'Berjalan' ? '<button class="btn sm danger" data-act="blhenti" data-i="' + i + '">Hentikan</button>' : '' }
    ], lst, { empty: 'Belum ada pesan massal.' }) + '</div></div></div>';
  S.blL = lst; S.nb.ok = false;
  $('#bl-f').addEventListener('input', () => { S.nb.ok = false; $('#bl-go').disabled = true; });
}
function blForm() { const f = formData($('#bl-f')), filter = {}; ['tag', 'penjamin', 'jk', 'sejak', 'umur_min', 'umur_max'].forEach(k => { if (f[k] !== '' && f[k] !== undefined) filter[k] = f[k]; }); return { f: f, filter: filter }; }
ACT.blpv = async () => {
  const x = blForm(), d = await A('blast.preview', { filter: x.filter }); S.nb.jumlah = d.akan_dikirim; S.nb.ok = d.akan_dikirim > 0; const k = d.kecuali;
  $('#bl-pv').innerHTML = '<div class="alert ' + (d.akan_dikirim ? 'ok' : 'warn') + '">' + ic(d.akan_dikirim ? 'check' : 'alert') + '<span><b>' + d.akan_dikirim + ' penerima</b> dari ' + d.cocok + ' pasien yang cocok.<br><span class="small">Dikecualikan: ' + k.tanpa_persetujuan + ' tanpa persetujuan · ' + k.opt_out + ' opt-out · ' + k.tanpa_nomor + ' tanpa nomor · ' + k.tidak_terdaftar_wa + ' tidak terdaftar WA · ' + k.nomor_ganda + ' nomor ganda</span>' + (d.contoh.length ? '<br><span class="small">Contoh: ' + d.contoh.map(esc).join(', ') + '</span>' : '') + '</span></div>';
  $('#bl-go').disabled = !S.nb.ok;
};
ACT.blbuat = async () => {
  const x = blForm(); if (!S.nb.ok) { toast('Lakukan pratinjau penerima terlebih dahulu.', 'err'); return; }
  if (!(await confirmBox('Jadwalkan pesan massal', 'Pesan akan dikirim ke ' + S.nb.jumlah + ' pasien secara bertahap pada jam kirim. Lanjutkan?', 'Ya, jadwalkan'))) return;
  await A('blast.buat', { judul: x.f.judul, pesan: x.f.pesan, filter: x.filter, jumlah: S.nb.jumlah, konfirmasi: true, ukuran_batch: x.f.ukuran_batch, jeda_min: x.f.jeda_min, jeda_max: x.f.jeda_max }, { msg: true }); ntBlast();
};
ACT.blhenti = async d => { const r = S.blL[+d.i]; if (!(await confirmBox('Hentikan pesan massal', 'Pesan yang belum terkirim pada “' + r.judul + '” akan dibatalkan.', 'Hentikan', true))) return; await A('blast.henti', { id_blast: r.id_blast }, { msg: true }); ntBlast(); };

/* ---------- Pengaturan (Super Admin) ---------- */
async function ntAtur() {
  const b = $('#nt-body'); if (!b) return; const st = await A('notif.status', {}), k = st.konfig;
  b.innerHTML = '<div class="grid g-2" style="align-items:start"><div class="card"><div class="card-h"><h3>Fonnte</h3>' + (k.siap ? badge('Aktif', 'ok') : badge('Belum aktif', 'warn')) + '</div><div class="card-b" id="na-a">' +
    field('Penyedia', '<select class="select" data-f="provider">' + opts([{ v: 'fonnte', l: 'Fonnte' }, { v: 'generik', l: 'API generik (jalur lama)' }], k.provider) + '</select>') +
    field('Token Fonnte', '<input class="input" type="password" data-f="token" autocomplete="new-password" placeholder="' + (k.token_set ? 'Tersimpan (' + esc(k.token_masked) + ') — kosongkan bila tidak diubah' : 'Tempel token dari dashboard Fonnte') + '">', 'Disimpan di Script Properties, tidak pernah ditampilkan lagi.') +
    '<label class="chk"><input type="checkbox" data-f="aktif" ' + (k.aktif ? 'checked' : '') + '> Aktifkan antrean notifikasi WhatsApp</label>' +
    '<div class="row">' + field('Jam kirim pesan massal: mulai', '<input class="input" type="number" min="0" max="23" data-f="blast_mulai" value="' + esc(k.blast_mulai) + '">') + field('selesai', '<input class="input" type="number" min="1" max="24" data-f="blast_selesai" value="' + esc(k.blast_selesai) + '">') + '</div>' +
    '<h4 style="margin:10px 0 4px">Kirim pesan otomatis untuk kejadian</h4>' + k.events.map(e => '<label class="chk"><input type="checkbox" data-m="' + e.kode + '" ' + (k.matriks[e.kode] ? 'checked' : '') + '> ' + esc(e.label) + '</label>').join('') +
    '<h4 style="margin:12px 0 4px">Uji kirim</h4><div class="inline" style="flex-wrap:nowrap"><input class="input" id="na-hp" inputmode="tel" placeholder="Nomor WA tujuan, mis. 0812…"><button class="btn" data-act="natest">Kirim uji</button></div></div></div>' +
    '<div class="card"><div class="card-h"><h3>Template pesan</h3></div><div class="card-b" id="na-t">' + k.events.map(e => field(e.label, '<textarea class="textarea" data-t="' + e.kode + '" style="min-height:70px" maxlength="600">' + esc(k.template[e.kode]) + '</textarea>')).join('') +
    '<p class="small muted">Variabel: {nama} {klinik}; antrean: {no_antrean} {poli} {dokter}; pengingat: {tanggal} {jam} {dokter}. Pesan hasil lab tidak boleh memuat nilai hasil.</p></div></div></div>' +
    '<div class="inline" style="justify-content:flex-end;margin-top:14px"><button class="btn primary" data-act="nasimpan">Simpan pengaturan</button></div>';
}
ACT.nasimpan = async () => {
  const f = formData($('#na-a')), matriks = {}, template = {}; $$('[data-m]', $('#na-a')).forEach(el => { matriks[el.dataset.m] = el.checked; }); $$('[data-t]', $('#na-t')).forEach(el => { template[el.dataset.t] = el.value; });
  if (!f.token) delete f.token; await A('notif.konfig.simpan', Object.assign(f, { matriks: matriks, template: template }), { msg: true }); ntAtur();
};
ACT.natest = async () => { const r = await AM('notif.uji', { target: $('#na-hp').value }); toast(r.message, 'ok'); };


/* ============================================================
   INISIALISASI
   ============================================================ */
(async function init() {
  initTheme();
  try {
    const t = store('sim_token');
    const su = store('sim_user');
    if (t && su) {                                           // F5: gambar shell + halaman dari data tersimpan, verifikasi sesi di latar
      let u = null; try { u = JSON.parse(su); } catch (e) { }
      if (u && u.peran) {
        S.token = t; S.user = u; try { S.info = JSON.parse(store('sim_info') || '{}'); } catch (e) { S.info = {}; }
        Cache.restore(u.user_id); buildShell();
        const pg0 = store('sim_page'); navigateTo(pg0 && navFor().some(n => n.id === pg0) ? pg0 : defaultPage());
        rpc('sessionCheck', [t], true).then(r => { if (r && r.success) { S.user = r.data.user; S.info = r.data.info || S.info; } else if (r && /^Sesi/.test(r.message || '')) sessionEnd('Sesi berakhir. Silakan masuk kembali.'); }).catch(() => { });
        return;
      }
    }
    if (t) { const r = await rpc('sessionCheck', [t]); if (r && r.success) { S.token = t; S.user = r.data.user; S.info = r.data.info || {}; buildShell(); const pg = store('sim_page'); navigateTo(pg && navFor().some(n => n.id === pg) ? pg : defaultPage()); return; } store('sim_token', null); }
    const b = await rpc('bootstrap', []); S.info = (b && b.data) || {}; renderLogin(); rpc('hangat', [], true).catch(() => { });
  } catch (e) { S.info = {}; renderLogin(); toast('Tidak dapat terhubung ke server: ' + e.message, 'err'); }
})();
window.navigateTo = navigateTo;
