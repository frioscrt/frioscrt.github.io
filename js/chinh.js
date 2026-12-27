// Điều khiển sảnh: xoay ổ khoá, mở khoá, bay qua, quay lại.
import * as T from 'three';
import { V, PI, TAU, kep, pha, doan, em, ra } from './khuon.js';
import { GIO, MUC, doi, anh } from './chung.js';
import { Cua, khoa, SAU, phong } from './cua.js';
import { DUNG } from './the-gioi.js';
import * as AM from './am.js';

const $ = s => document.querySelector(s), R = document.documentElement, DS = [...document.querySelectorAll('#moi li a')].map(a => ({ ten: a.querySelector('b').textContent, mo: a.querySelector('span').textContent, link: a.href, nut: a.dataset.nut, mau: a.dataset.mau, ma: a.dataset.ma })), N = DS.length, tinh = matchMedia('(prefers-reduced-motion: reduce)').matches, THU = new URLSearchParams(location.search).has('thu');
const cv = $('#canh'); let may, cam, cua, W = 1, H = 1;
const TG = [], S = { tt: 'cho', goc: 0, dich: 0, i: 0, xem: -1, mo: 0, bay: 0, t0: 0, che: 1, chuot: [0, 0], ch: [0, 0], loang: 0 };
const c1 = V(), c2 = V(), nh = V(), mauW = new T.Color();

/* ---------- khung hình ---------- */
const MUCS = [{ d: .62, g: 0 }, { d: .85, g: .26 }, { d: 1.15, g: .38 }, { d: 1.75, g: .5 }];
function co() {
  W = innerWidth; H = innerHeight; const M = MUCS[MUC.v]; may.setPixelRatio(Math.min(devicePixelRatio || 1, M.d)); may.setSize(W, H, false); const doc = W / H < .9; S.doc = doc; S.xa = doc ? Math.max(17, 9.7 / (.768 * W / H)) : Math.max(15.6, 11.4 / (.768 * W / H * .8)); S.lech = doc ? [0, H * .145] : [-W * .185, H * .012]; cam.aspect = W / H;
}
function haMuc() { if (MUC.v > 0) { MUC.v--; co(); try { localStorage.setItem('sanh-muc-2', MUC.v); } catch { } } }

/* ---------- thế giới ---------- */
/** vẽ thử một điểm ảnh, cả bản soi nước, để ảnh và shader nằm sẵn trong card; lúc bay vào không bị khựng */
function hamNong(w, c) { c.position.z = -8; c.updateMatrixWorld(); const K = []; w.sc.traverse(o => { if (o.frustumCulled) { K.push(o); o.frustumCulled = false; } }); w.nuoc?.soi(may, c, 8, 8); may.setRenderTarget(null); may.setScissor(0, 0, 1, 1); may.setScissorTest(true); may.render(w.sc, c); may.setScissorTest(false); for (const o of K) o.frustumCulled = true; }
/** đợi lúc đang đứng yên ở ổ khoá; không đợi nếu đây chính là cửa người ta đang chờ */
const ranh = async i => { while (i != S.i && S.tt != 'cho' && S.tt != 'cua' && xemW()) await new Promise(r => setTimeout(r, 200)); };
async function dungTG(i) { if (TG[i]) return TG[i].hua; const o = TG[i] = {}; return o.hua = (async () => { await Promise.all(DUNG[i][1].map(doi)); const w = DUNG[i][0](i == 4 ? phong(may, false) : tinh); w.khung(GIO.value, .016); const c = new T.PerspectiveCamera(42, 1, .1, 400); if (!THU) { await may.compileAsync(w.sc, c).catch(() => { }); await ranh(i); hamNong(w, c); } o.w = w; return w; })(); }
let doiCua = 0;
async function chonXem(i) { const v = ++doiCua; S.dang = i; await Promise.all([dungTG(i), new Promise(r => setTimeout(r, S.xem < 0 || THU ? 0 : 230))]); if (v != doiCua) return; TG[S.xem]?.w.bat?.(0); S.xem = i; TG[i].w.bat?.(1); }
const xemW = () => TG[S.xem]?.w;

/* ---------- chữ ---------- */
function chu(i) {
  const d = DS[i]; R.style.setProperty('--m', d.mau); const k = $('#chu'); k.classList.add('doi'); clearTimeout(chu.h); const g = () => { $('#ten').textContent = d.ten; $('#mo').textContent = d.mo; for (const a of document.querySelectorAll('.vao')) { a.href = d.link; a.textContent = d.nut; const ng = d.link.includes('youtube'); a.target = ng ? '_blank' : '_top'; a.rel = ng ? 'noopener' : ''; } k.classList.toggle('phong6', i == 6); k.classList.remove('doi'); }; THU || tinh ? g() : chu.h = setTimeout(g, 170);
  document.querySelectorAll('#moi li').forEach((l, j) => l.classList.toggle('day', j == i)); try { history.replaceState(null, '', '#' + d.ma); } catch { }
}
const vong = x => ((x % N) + N) % N;
function sang(dich) { S.dich = dich; S.dong = GIO.value; const i = vong(Math.round(dich)); if (i != S.i) { S.i = i; chu(i); } clearTimeout(sang.h); sang.h = setTimeout(() => { if (S.dang != S.i && !S.keo) chonXem(S.i); }, THU ? 0 : 140); }
const buoc = k => { if (S.tt != 'cua') return; $('#meo').classList.add('mat'); sang(Math.round(S.dich) + k); };
const toi = i => { let d = i - vong(Math.round(S.dich)); if (d > N / 2) d -= N; if (d < -N / 2) d += N; sang(Math.round(S.dich) + d); };

/* ---------- mở khoá và quay về ---------- */
function che_do(x) { S.tt = x; R.dataset.o = x; }
function moKhoa() {
  if (S.tt == 'bay') { S.nhay = 1; return; } if (S.tt != 'cua') return; if (S.dang != S.i) chonXem(S.i); $('#meo').classList.add('mat'); S.t0 = GIO.value; che_do('bay'); if (tinh) S.nhay = 1; else { AM.keu('nac', .8, .8); AM.keu('nac', .7, 1, .22); AM.keu('nac', .7, 1.15, .42); AM.keu('khoa', 1, .9, .82); AM.keu('dang', .45, 1.1, .95); AM.keu('lao', .9, .9, 1.9); AM.keu('toi', .6, 1, 2.7); } AM.muaTo([.2, .03, .04, .03, .1, .08, 0][S.i]);
}
function quayLai() { if (S.tt != 'trong') return; S.t0 = GIO.value; che_do('ve'); AM.keu('ve', .6); AM.keu('khoa', .7, .8, tinh ? 0 : 1.0); AM.muaTo(.14); if (S.phim_) requestAnimationFrame(() => $('#mo-khoa').focus({ preventScroll: true })); }
const T_MO = 1.7, T_BAY0 = 1.05, T_BAY = 2.25, T_VE = 1.5;

/* ---------- một khung ---------- */
function khung(dt) {
  GIO.value += dt; const t = GIO.value, w = xemW();
  // vòng chữ theo tay, có đà
  const v = S.keo ? 18 : 9; const g0 = S.goc; S.goc += (S.dich - S.goc) * (1 - Math.exp(-dt * v)); if (Math.round(g0) != Math.round(S.goc)) { AM.keu('nac', .5, .95 + Math.random() * .1); S.rung = 1; } S.rung = (S.rung || 0) * Math.exp(-dt * 14);
  // sương trong lỗ khoá
  const sapDoi = !w || S.dang != S.xem; S.che += ((sapDoi ? 1 : 0) - S.che) * (1 - Math.exp(-dt * (sapDoi ? 16 : 5))); if (S.che < .004) S.che = 0; cua.uS.k.value = S.che; cua.nhuom(mauW.set(DS[S.i].mau), 1 - Math.exp(-dt * 7));
  // tiến độ
  const u = t - S.t0; if (S.tt == 'bay') { S.mo = kep(u / T_MO); const san_ = w && S.xem == S.i; if (!san_ && u > T_BAY0) S.t0 += dt; S.bay = kep((t - S.t0 - T_BAY0) / T_BAY); if (S.nhay && san_) S.mo = S.bay = 1; if (S.bay >= 1) { S.nhay = 0; che_do('trong'); if (S.phim_) $('#vao2').focus({ preventScroll: true }); } } else if (S.tt == 've') { S.bay = tinh ? 0 : 1 - kep(u / T_VE); S.mo = kep(S.bay * 1.6); if (S.bay <= 0) che_do('cua'); }
  S.ch[0] += (S.chuot[0] - S.ch[0]) * (1 - Math.exp(-dt * 3)); S.ch[1] += (S.chuot[1] - S.ch[1]) * (1 - Math.exp(-dt * 3));
  // máy quay
  const [mx, my] = S.ch, b = S.bay, k = b < .5 ? 4 * b * b * b : 1 - (-2 * b + 2) ** 3 / 2, C = w?.cam || [0, 0, -8], L = w?.nhin || [0, 0, -20], d = tinh ? 0 : 1, vao_ = S.vaoCanh ?? 1, e = 1 - em(vao_);
  const z0 = S.xa + e * 9 + .25 * Math.sin(t * .23) * d; const z = pha(z0, C[2], k), qua = em(doan(z, S.xa * .8, 1.5)), trong = em(doan(z, SAU, C[2]));
  c1.set((mx * 2.6 + Math.sin(t * .17) * .5 * d) * (1 - qua) + mx * .9 * trong + Math.sin(t * .21) * .25 * d * trong, (-my * 1.1 + .15 + e * 1.6) * (1 - qua) - .1 * qua * (1 - trong) + (C[1] - my * .5) * trong, z);
  c2.set(mx * .35 * (1 - qua), pha(-.05, L[1], trong), Math.min(-1, z - 7)); if (trong > 0) c2.lerp(nh.set(L[0] + mx * .5, L[1] - my * .3, L[2]), trong);
  const bg = Math.sin(kep((k - .02) / .96) * PI); cam.position.copy(c1); cam.up.set(Math.sin(bg * .38 * d * (S.tt == 've' ? -.5 : 1)), 1, 0); cam.lookAt(c2); cam.fov = (S.doc ? pha(42, 60, trong) : 42) + bg * bg * 24 * d; const lx = S.lech[0] * (S.doc ? 1 : pha(1, .62, k)), ly = S.lech[1] * (S.doc ? pha(1, .55, k) : 1); cam.setViewOffset(W, H, lx, ly, W, H); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  if (z > SAU) cua.khung(t, S.goc, S.mo, S.rung + (S.mo > .52 && S.mo < .75 ? 1 - (S.mo - .52) / .23 : 0)); w?.khung(t, dt); ve(z, w);
  $('#loe').style.opacity = tinh ? 0 : Math.max(0, 1 - Math.abs(z - SAU) / 2.4) * .55 * (S.bay > 0 && S.bay < 1 ? 1 : 0);
}
const _v = V(), KP = khoa(1.08);
function hopKhoa() { let a = 1, b = -1, c = 1, d = -1; for (const p of KP) { _v.set(p[0], p[1], .5).project(cam); a = Math.min(a, _v.x); b = Math.max(b, _v.x); c = Math.min(c, _v.y); d = Math.max(d, _v.y); } return [a, b, c, d]; }
let dem = 0;
function ve(z, w) {
  const G = MUCS[MUC.v].g, gw = G ? W * G * Math.min(1.5, devicePixelRatio || 1) | 0 : 0, gh = G ? H * G * Math.min(1.5, devicePixelRatio || 1) | 0 : 0, ngoai = z > SAU + .12; may.setClearColor(mauW.copy(cua.mau).multiplyScalar(ngoai ? .8 : .02), 1); may.info.reset();
  if (ngoai) { cua.nuoc.soi(may, cam, gw, gh); if (w?.nuoc && S.che < .9 && (S.bay > 0 || !(dem++ % 5))) w.nuoc.soi(may, cam, gw >> 1, gh >> 1); } else w?.nuoc?.soi(may, cam, gw, gh);
  may.setRenderTarget(null); may.setScissorTest(false); may.clear();
  if (w && (!ngoai || S.che < .97)) { if (ngoai && z > 2) { const [a, b, c, d] = hopKhoa(), x = kep((a + 1) / 2) * W | 0, y = kep((c + 1) / 2) * H | 0; may.setScissor(x, y, Math.max(1, Math.ceil(kep((b + 1) / 2) * W) - x), Math.max(1, Math.ceil(kep((d + 1) / 2) * H) - y)); may.setScissorTest(true); } may.render(w.sc, cam); may.setScissorTest(false); }
  if (ngoai) { may.clearDepth(); may.render(cua.sc, cam); }
}

/* ---------- vòng lặp, tự hạ mức khi máy đuối ---------- */
let tr = 0, G_ = [], nghi = 0;
function lap(now) { requestAnimationFrame(lap); if (document.hidden) { tr = now; return; } const ms = now - tr; tr = now; if (ms > 0 && ms < 400 && nghi++ > 40) { G_.push(ms); if (G_.length >= 50) { const m = [...G_].sort((a, b) => a - b)[25]; G_ = []; nghi = 0; if (m > 40) haMuc(); } } if (S.vaoCanh < 1) S.vaoCanh = Math.min(1, S.vaoCanh + Math.min(ms, 50) / 2600); khung(Math.min(ms, 60) / 1000); }

/* ---------- tay người ---------- */
function gan() {
  const tam = () => { _v.set(0, 0, .3).project(cam); return [(_v.x + 1) / 2 * W, (1 - _v.y) / 2 * H]; }, bk = () => { const [x, y] = tam(); _v.set(0, 5.4, .3).project(cam); return Math.abs((1 - _v.y) / 2 * H - y); };
  cv.addEventListener('pointerdown', e => { AM.danh(); if (S.tt == 'bay') return moKhoa(); if (S.tt != 'cua') return; cv.setPointerCapture?.(e.pointerId); const [x, y] = tam(); S.keo = { a: Math.atan2(e.clientY - y, e.clientX - x), d: S.dich, x: e.clientX, y: e.clientY, di: 0, trong: Math.hypot(e.clientX - x, e.clientY - y) < bk() * 1.15, tg: 0 }; });
  addEventListener('pointermove', e => { if (e.pointerType != 'touch' || S.keo) S.chuot = [e.clientX / W * 2 - 1, e.clientY / H * 2 - 1]; const k = S.keo; if (!k) return; const dx = e.clientX - k.x, dy = e.clientY - k.y; k.di = Math.max(k.di, Math.hypot(dx, dy)); if (k.di < 7) return; let q; if (k.trong) { const [x, y] = tam(), a = Math.atan2(e.clientY - y, e.clientX - x); let da = a - k.a; if (da > PI) da -= TAU; if (da < -PI) da += TAU; k.a = a; k.tg += da; q = k.tg / TAU * 7; } else q = dx / 150; $('#meo').classList.add('mat'); sang(k.d - q); });
  const tha = e => { const k = S.keo; if (!k) return; S.keo = null; if (e.pointerType == 'touch') S.chuot = [0, 0]; if (k.di >= 7) return sang(Math.round(S.dich)); const [x, y] = tam(), r = Math.hypot(e.clientX - x, e.clientY - y) / bk() * 5.4; if (r < 2.45) return moKhoa(); if (r < 5.6) { const a = Math.atan2(e.clientX - x, y - e.clientY) / TAU * 7; buoc(Math.round(a)); } }; addEventListener('pointerup', tha); addEventListener('pointercancel', () => { if (S.keo) { S.keo = null; sang(Math.round(S.dich)); } });
  let nghiLan = 0; cv.addEventListener('wheel', e => { e.preventDefault(); const n = performance.now(); if (n - nghiLan < 210 || Math.abs(e.deltaY) + Math.abs(e.deltaX) < 6) return; nghiLan = n; buoc(e.deltaY + e.deltaX > 0 ? 1 : -1); }, { passive: false });
  addEventListener('pointerdown', () => { S.phim_ = 0; }, true); addEventListener('keydown', e => { S.phim_ = 1; AM.danh(); if (e.key == 'Escape') { if ($('#moi').classList.contains('hien')) dongMoi(); else quayLai(); } if (e.target.closest?.('#moi')) return; if (S.tt == 'trong' && S.i == 6 && /Arrow(Left|Right)/.test(e.key)) return phim((xemW().phim + (e.key == 'ArrowRight' ? 1 : 2)) % 3); if (e.key == 'ArrowRight' || e.key == 'ArrowDown') buoc(1); if (e.key == 'ArrowLeft' || e.key == 'ArrowUp') buoc(-1); });
  $('#mo-khoa').onclick = () => { AM.danh(); moKhoa(); }; $('#lui').onclick = quayLai; $('#truoc').onclick = () => { AM.danh(); buoc(-1); }; $('#sau').onclick = () => { AM.danh(); buoc(1); };
  const ti = $('#tieng'), vt = () => { ti.textContent = AM.dangBat() ? 'Tắt tiếng' : 'Bật tiếng'; }; vt(); ti.onclick = () => { AM.doiTieng(); vt(); };
  const nm = $('#nut-moi'), moi = $('#moi'); const dongMoi = () => { moi.classList.remove('hien'); nm.setAttribute('aria-expanded', 'false'); nm.focus(); }; nm.onclick = () => { if (moi.classList.contains('hien')) return dongMoi(); moi.classList.add('hien'); nm.setAttribute('aria-expanded', 'true'); moi.querySelector('a').focus({ preventScroll: true }); }; $('#dong-moi').onclick = dongMoi;
  const phim = i => { xemW().chon?.(i); document.querySelectorAll('#phim button').forEach((b, j) => { b.setAttribute('aria-pressed', j == i); if (j == i) $('#ke-phim').textContent = b.dataset.ke; }); AM.keu('nhe', .6); }; document.querySelectorAll('#phim button').forEach((b, i) => b.onclick = () => phim(i));
  addEventListener('resize', co); document.addEventListener('visibilitychange', () => { AM.im(document.hidden); TG[6]?.w?.bat(!document.hidden && S.xem == 6); });
  addEventListener('hashchange', () => { const i = DS.findIndex(d => '#' + d.ma == location.hash); if (i >= 0 && S.tt == 'cua' && i != S.i) toi(i); });
}

/* ---------- khởi động ---------- */
const tai = (k, s) => { $('#tai i').style.transform = `scaleX(${k})`; if (s) $('#tai span').textContent = s; };
async function dau() {
  may = new T.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' }); may.autoClear = false; may.info.autoReset = false; may.toneMapping = T.ACESFilmicToneMapping; may.toneMappingExposure = 1.12; cam = new T.PerspectiveCamera(42, 1, .08, 600);
  let m = (navigator.hardwareConcurrency || 4) >= 8 ? 3 : 2; try { const l = localStorage.getItem('sanh-muc-2'); if (l != null) m = +l; } catch { } MUC.v = kep(m, 0, 3); const i0 = Math.max(0, DS.findIndex(d => '#' + d.ma == location.hash));
  tai(.15, 'Đang rèn ổ khoá'); await Promise.all([document.fonts.load('italic 600 40px Literata', 'Thế giới của các Core ổ'), doi('nhieu'), doi('trang')]); tai(.4); await new Promise(r => setTimeout(r, 20)); cua = new Cua(may, DS.map(d => d.ten), 'Literata'); tai(.65, 'Đang nhìn qua lỗ khoá'); S.i = S.goc = S.dich = i0; chu(i0); co(); if (!THU) await may.compileAsync(cua.sc, cam).catch(() => { }); await chonXem(i0); tai(1); gan(); S.vaoCanh = tinh || THU ? 1 : 0; che_do('cua');
  window.SANH = { S, khung, may, TG, buoc, moKhoa, quayLai, toi, MUC, co, cua, cam }; if (THU) { S.goc = S.dich; khung(.016); R.dataset.xong = 1; return; } requestAnimationFrame(x => { tr = x; lap(x); }); setTimeout(() => R.classList.add('san'), 60);
  for (let j = 1; j < N; j++) { await new Promise(r => setTimeout(r, 900)); while (S.tt != 'cua' || S.keo || GIO.value - (S.dong || 0) < 1.2) await new Promise(r => setTimeout(r, 200)); await dungTG((i0 + (j & 1 ? (j + 1) / 2 : N - j / 2)) % N); }
}
dau().catch(e => { console.error(e); R.classList.add('khong3d'); $('#moi').classList.add('hien'); });
