// Ổ khoá: vành thép, vòng chữ bảy nấc, bánh răng, bảy chốt, lỗ khoá thủng thật và đường hầm phía sau.
import * as T from 'three';
import { V, PI, TAU, kep, pha, doan, em, ra, vao, gop, dat, hop, tron, vanh, ong, vl, ngau } from './khuon.js';
import { anh, quang, vat, CONG, Nuoc, nha, mua, buiSang, troi, trang, GIO, Y0 } from './chung.js';

/* ---------- hình lỗ khoá ---------- */
const TAM = .75, BK = 1.05, HO = .551, DAY = -2.05, CHAN = 1.0;
export const SAU = -3.5; // chỗ hết đường hầm
export function khoa(s = 1, n = 40) { const P = [[-CHAN, DAY], [CHAN, DAY]]; for (let i = 0; i <= n; i++) { const a = -PI / 2 + HO + (TAU - 2 * HO) * i / n; P.push([Math.cos(a) * BK, TAM + Math.sin(a) * BK]); } return P.map(p => [p[0] * s, p[1] * s]); }
const V2 = P => P.map(p => new T.Vector2(...p));
const lo = s => new T.Path(V2(khoa(s)));
const khoi = (S, day, vat = .04, cong = 64) => new T.ExtrudeGeometry(S, { depth: day - vat * 2, bevelEnabled: vat > 0, bevelThickness: vat, bevelSize: vat, bevelOffset: -vat, bevelSegments: 2, curveSegments: cong }).translate(0, 0, vat);
const cung = (r0, r1, a0, a1) => { const s = new T.Shape(); s.absarc(0, 0, r1, a0, a1, false); s.absarc(0, 0, r0, a1, a0, true); s.closePath(); return s; };
/** đĩa bán kính R thủng lỗ khoá cỡ s: nối thẳng từng điểm mép lỗ ra vành theo cùng góc; day > 0 thì có thêm thành trong và thành ngoài */
function dia(R, s, day = 0, v = .07) {
  const K = khoa(s, 72), Q = [], p = [], q = (a, b, c, d) => p.push(...a, ...b, ...c, ...a, ...c, ...d); K.forEach((a, i) => { const b = K[(i + 1) % K.length], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / .09)); for (let j = 0; j < n; j++) Q.push([pha(a[0], b[0], j / n), pha(a[1], b[1], j / n)]); });
  Q.forEach((a, i) => { const b = Q[(i + 1) % Q.length], A = Math.atan2(a[1], a[0]), B = Math.atan2(b[1], b[0]), o = (g, r, z) => [Math.cos(g) * r, Math.sin(g) * r, z], e = (c, k, z) => { const l = Math.hypot(...c); return [c[0] * (1 + k / l), c[1] * (1 + k / l), z]; }; if (!day) return q([...a, 0], o(A, R, 0), o(B, R, 0), [...b, 0]); q(e(a, v, day), o(A, R - v, day), o(B, R - v, day), e(b, v, day)); q([...a, day - v], e(a, v, day), e(b, v, day), [...b, day - v]); q([...a, 0], [...a, day - v], [...b, day - v], [...b, 0]); q(o(A, R - v, day), o(A, R, day - v), o(B, R, day - v), o(B, R - v, day)); q(o(A, R, day - v), o(A, R, 0), o(B, R, 0), o(B, R, day - v)); });
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(p.filter((_, i) => i % 3 < 2).map(x => day ? x * .3 : x / R / 2 + .5), 2)); g.computeVertexNormals(); return g;
}
const vongTron = (r0, r1) => { const s = new T.Shape(); s.absarc(0, 0, r1, 0, TAU, false); const h = new T.Path(); h.absarc(0, 0, r0, 0, TAU, true); s.holes.push(h); return s; };
/** bánh răng phẳng: n răng, lỗ giữa, nan hoa */
function rang(n, rt, rn, r0, day, nan = 0) {
  const P = []; for (let i = 0; i < n; i++) for (const [k, r] of [[0, rn], [.26, rn], [.38, rt], [.62, rt], [.74, rn]]) { const a = (i + k) / n * TAU; P.push([Math.cos(a) * r, Math.sin(a) * r]); }
  if (!nan) { // dựng thẳng từng dải, không nhờ máy chia tam giác
    const p = [], q = (a, b, c, d) => p.push(...a, ...b, ...c, ...a, ...c, ...d), v = .02; P.forEach((a, i) => { const b = P[(i + 1) % P.length], ra = Math.hypot(...a), rb = Math.hypot(...b), ka = r0 / ra, kb = r0 / rb, A = (z, k = 1) => [a[0] * k, a[1] * k, z], B = (z, k = 1) => [b[0] * k, b[1] * k, z], e = 1 - v / rt; q(A(day, ka), A(day, e), B(day, e), B(day, kb)); q(A(day, e), A(day - v), B(day - v), B(day, e)); q(A(day - v), A(0), B(0), B(day - v)); q(A(0, ka), A(day, ka), B(day, kb), B(0, kb)); q(A(0), A(0, ka), B(0, kb), B(0)); });
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(p.filter((_, i) => i % 3 < 2).map(x => x * .3), 2)); g.computeVertexNormals(); return g;
  }
  const s = new T.Shape(V2(P)), hn = r0 > 1 ? 160 : 20; s.holes.push(new T.Path(V2([...Array(hn)].map((_, i) => [Math.cos(-i / hn * TAU) * r0, Math.sin(-i / hn * TAU) * r0]))));
  if (nan) for (let i = 0; i < nan; i++) { const a = i / nan * TAU, d = TAU / nan * .36, x = r0 + (rn - r0) * .28, y = r0 + (rn - r0) * .8, p = new T.Path(); p.absarc(0, 0, y, a - d, a + d, false); p.absarc(0, 0, x, a + d, a - d, true); p.closePath(); s.holes.push(p); }
  return khoi(s, day, Math.min(.025, day * .2), 14);
}

/* ---------- ánh phản chiếu của thép ---------- */
export function phong(may, mau = true) {
  const s = new T.Scene(), h = (x, y, z, w, c, d, m, k) => { const o = new T.Mesh(new T.BoxGeometry(w, c, d), new T.MeshBasicMaterial({ color: new T.Color(!mau && m[1] > '6' && m[3] < '3' ? '#5f86c8' : m).multiplyScalar(k) })); o.position.set(x, y, z); s.add(o); };
  s.background = new T.Color('#05060b'); h(-7, 6, 6, 1.2, 7, 3, '#a9c4ff', 7); h(7, 3, 5, .5, 9, 1.4, '#7f9fe8', 5); h(0, 10, 4, 9, .3, 2, '#dfe8ff', 5); h(8, -1, -5, 2, 9, 4, '#ff2338', 7); h(-9, -2, -4, 1, 8, 4, '#c01030', 6); h(0, -8, 4, 14, .3, 6, '#240a18', 3); h(3, 1, 12, 5, .5, .3, '#cfd9ff', 3); h(-4, -3, 11, .4, 4, .3, '#8fb0ff', 4);
  h(-5, 5, 13, 13, 8, .2, '#5c76b4', .75); h(8, -6, 13, 9, 7, .2, '#7a1a34', .7); const p = new T.PMREMGenerator(may), t = p.fromScene(s, .03).texture; p.dispose(); return t;
}

/* ---------- chữ khắc ---------- */
function khacVong(ten, r0, r1, chu) {
  const N = 2048, c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d'), k = N / 2 / r1; x.translate(N / 2, N / 2); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = x.strokeStyle = '#fff';
  const giua = (r0 + r1) / 2 * k; let co = .43 * k; x.font = `italic 600 ${co}px ${chu}`;
  ten.forEach((s, i) => {
    let W = [...s].map((_, j) => x.measureText(s.slice(0, j + 1)).width); const L = TAU / 7 * giua * .84; let f = 1; if (W.at(-1) > L) f = L / W.at(-1); x.save(); x.rotate(i / 7 * TAU);
    [...s].forEach((q, j) => { const a0 = j ? W[j - 1] : 0, m = ((a0 + W[j]) / 2 - W.at(-1) / 2) * f; x.save(); x.rotate(m / giua); x.translate(0, -giua); x.scale(f, 1); x.fillText(q, 0, 0); x.restore(); }); x.restore();
    // vạch ngăn hai cửa
    x.save(); x.rotate((i + .5) / 7 * TAU); x.lineWidth = k * .018; x.beginPath(); x.moveTo(0, -(r0 + .12) * k); x.lineTo(0, -(r1 - .12) * k); x.stroke(); x.beginPath(); x.arc(0, -giua, k * .07, 0, TAU); x.fill(); x.restore();
  });
  x.lineWidth = k * .012; for (const r of [r0 + .06, r1 - .06]) { x.beginPath(); x.arc(0, 0, r * k, 0, TAU); x.stroke(); }
  for (let i = 0; i < 210; i++) { x.save(); x.rotate(i / 210 * TAU); x.lineWidth = k * .01; x.beginPath(); x.moveTo(0, -(r1 - .06) * k); x.lineTo(0, -(r1 - (i % 5 ? .1 : .15)) * k); x.stroke(); x.restore(); }
  const t = new T.CanvasTexture(c); t.anisotropy = 8; return t;
}
/** hoa văn vòng Artos khắc trên mặt giữa */
function khacGiua(R) {
  const N = 1024, c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d'), k = N / 2 / R; x.translate(N / 2, N / 2); x.strokeStyle = x.fillStyle = '#fff';
  const v = (r, w = .012) => { x.lineWidth = k * w; x.beginPath(); x.arc(0, 0, r * k, 0, TAU); x.stroke(); }; v(R - .1); v(R - .16, .006); v(1.72); v(1.62, .006);
  for (let i = 0; i < 72; i++) { x.save(); x.rotate(i / 72 * TAU); x.lineWidth = k * .008; x.beginPath(); x.moveTo(0, -(R - .16) * k); x.lineTo(0, -(R - (i % 6 ? .22 : .32)) * k); x.stroke(); x.restore(); }
  for (let i = 0; i < 4; i++) { x.save(); x.rotate(i / 4 * TAU); x.beginPath(); x.moveTo(0, -(R - .14) * k); x.lineTo(.07 * k, -1.95 * k); x.lineTo(0, -1.5 * k); x.lineTo(-.07 * k, -1.95 * k); x.closePath(); x.fill(); x.restore(); }
  for (let i = 0; i < 4; i++) { x.save(); x.rotate((i + .5) / 4 * TAU); x.lineWidth = k * .01; x.beginPath(); x.arc(0, -1.98 * k, .13 * k, 0, TAU); x.stroke(); x.beginPath(); x.arc(0, -1.98 * k, .04 * k, 0, TAU); x.fill(); x.restore(); }
  const t = new T.CanvasTexture(c); t.anisotropy = 8; return t;
}
/** chữ khắc sáng dần khi quay lên đỉnh */
function vlKhac(t, mau, R, dinh) {
  const m = new T.MeshStandardMaterial({ color: mau, roughness: .34, metalness: 1, transparent: true, bumpMap: t, bumpScale: 2.5 }); m.userData = { uM: { value: new T.Color('#fff') }, uS: { value: 1 } };
  m.customProgramCacheKey = () => 'khac' + R; m.onBeforeCompile = s => { s.uniforms.uK = { value: t }; s.uniforms.uM = m.userData.uM; s.uniforms.uS = m.userData.uS; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vG;varying vec2 vK;').replace('#include <begin_vertex>', `#include <begin_vertex>\nvG=(modelMatrix*vec4(position,1.)).xyz;vK=position.xy/${(R * 2).toFixed(4)}+.5;`); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vG;varying vec2 vK;uniform sampler2D uK;uniform vec3 uM;uniform float uS;').replace('#include <emissivemap_fragment>', `float kh=texture2D(uK,vK).r;float dinh=${dinh ? 'smoothstep(.62,.93,normalize(vG.xy).y)' : '1.'};diffuseColor.rgb*=1.-.55*kh;totalEmissiveRadiance+=kh*(vec3(.10,.12,.17)+uM*dinh*uS);`); }; return m;
}

export class Cua {
  constructor(may, ten, chu) {
    const sc = this.sc = new T.Scene(), g = this.g = new T.Group(); sc.add(g); sc.environment = phong(may); sc.environmentIntensity = .75; this.mau = new T.Color('#ff3046');
    // trời, trăng, thành phố xa
    sc.add(troi('#1c0a14', '#04060e', .75, '#3a0f1c')); const tr = this.trang = trang(33, 1.15); tr.position.set(-15.5, 7.6, -46); sc.add(tr); const q = quang('#ff2233', 80, .42); q.position.set(-15.5, 7.6, -47); q.renderOrder = -4.5; sc.add(q);
    const L = [], r = ngau(12); for (let i = 0; i < 90; i++) { const x = (i / 89 - .5) * 150 + (r() - .5) * 2; L.push([x, -58 - r() * 12, 1.4 + r() * 2.6, 1.2 + r() * r() * 8 + Math.abs(x) * .05, 2]); } sc.add(nha(L, { suong: '#12080f', day: .010, sang: .8, do_: .25 }));
    this.nuoc = new Nuoc(sc, { sau: '#05050b', suong: '#12080f', day: .013, gon: .05, mua: .8 }); this.mua = mua(900, { mo: .26 }); sc.add(this.mua);
    // đèn
    const d1 = new T.DirectionalLight('#ff3348', 5); d1.position.set(-7, 6, -4); const d2 = new T.DirectionalLight('#a8c4ff', 1.9); d2.position.set(-6, 8, 9); this.den = new T.PointLight('#fff', 30, 16, 1.6); this.den.position.set(0, .2, 2.4); sc.add(d1, d2, this.den);
    // thép
    const thep = vl('#6d7686', .36, 1, { van: 'xuoc', sau: .8 }), toi = vl('#3a4150', .44, 1, { van: 'xuoc', sau: .8 }), sang = vl('#aab4c6', .22, 1, { van: 'xuoc', sau: .4 }), M = (ge, m, z = 0, cha = g) => { const o = new T.Mesh(ge, m); o.position.z = z; cha.add(o); return o; };
    const quay = (P, seg = 128) => tron(P, seg, .02).rotateX(PI / 2);
    // vành ngoài + bảy ổ chốt + đinh tán
    const oc = [], tr7 = [], hc = []; for (let i = 0; i < 7; i++) { const a = PI / 2 - (i + .5) / 7 * TAU; tr7.push(a); const o = (g, d, z, n = 0) => dat(g, [Math.cos(a) * d - Math.sin(a) * n, Math.sin(a) * d + Math.cos(a) * n, z], [0, 0, a]); oc.push(o(hop(.62, .5, 1.0, .06), 5.72, -.1), o(hop(.62, .16, .9, .03), 5.7, -.1, .38), o(hop(.62, .16, .9, .03), 5.7, -.1, -.38), o(hop(.36, 1.25, .8, .05), 5.38, -.08), o(hop(.12, 1.0, .1, .03), 5.38, .36), o(hop(.2, .3, .12, .03), 5.74, .42)); for (const n of [-.5, .5]) oc.push(dat(new T.CylinderGeometry(.06, .075, .1, 6), [Math.cos(a) * 5.38 - Math.sin(a) * n, Math.sin(a) * 5.38 + Math.cos(a) * n, .36], [PI / 2, 0, 0])); }
    for (let i = 0; i < 56; i++) { const a = i / 56 * TAU; oc.push(dat(new T.CylinderGeometry(.055, .07, .08, 8), [Math.cos(a) * 5.22, Math.sin(a) * 5.22, .36], [PI / 2, 0, 0])); }
    M(quay([[4.72, -.75], [5.5, -.75], [5.5, .1], [5.38, .3], [5.02, .34], [4.98, .22], [4.72, .22], [4.72, -.75]]), toi); M(gop(oc), thep);
    // nan hoa phía sau
    const nan = []; for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + PI / 2; nan.push(dat(hop(2.7, .26, .3, .05), [Math.cos(a) * 3.6, Math.sin(a) * 3.6, -.95], [0, 0, a]), dat(hop(2.7, .07, .12, .02), [Math.cos(a) * 3.6, Math.sin(a) * 3.6, -.76], [0, 0, a])); } this.nan = M(gop(nan), toi);
    // bảy chốt, rút ra ngoài khi mở
    this.chot = new T.InstancedMesh(gop(dat(new T.CylinderGeometry(.21, .21, 1.5, 20), [0, 0, 0]), dat(new T.CylinderGeometry(.27, .27, .16, 20), [0, .3, 0]), dat(new T.CylinderGeometry(.27, .27, .16, 20), [0, -.62, 0])), sang, 7); this.gChot = tr7; g.add(this.chot);
    // vòng chữ
    const v1 = this.v1 = new T.Group(); g.add(v1); M(quay([[3.74, -.5], [4.66, -.5], [4.66, .26], [4.58, .33], [3.82, .33], [3.74, .26], [3.74, -.5]]), thep, 0, v1);
    const kc = this.khac = vlKhac(khacVong(ten, 3.8, 4.6, chu), '#39404e', 4.6, true); M(new T.RingGeometry(3.8, 4.6, 160, 1), kc, .336, v1); M(rang(98, 3.78, 3.68, 3.5, .22), sang, -.42, v1);
    // vòng nan khoét, quay ngược
    const v2 = this.v2 = new T.Group(); g.add(v2); const khe = vongTron(2.86, 3.3); for (let i = 0; i < 21; i++) { const a = i / 21 * TAU, d = .085; khe.holes.push(new T.Path(cung(2.98, 3.18, a - d, a + d).getPoints(6))); } M(khoi(khe, .3, .03), thep, -.1, v2); M(rang(84, 3.4, 3.3, 2.9, .16), toi, -.3, v2); const cham = []; for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + PI / 2; cham.push(dat(hop(.13, .46, .12, .03), [Math.cos(a) * 3.08, Math.sin(a) * 3.08, .24], [0, 0, a - PI / 2])); } M(gop(cham), sang, 0, v2);
    // vòng trong có răng
    const v3 = this.v3 = new T.Group(); g.add(v3); M(rang(56, 2.84, 2.75, 2.42, .34), sang, .02, v3); M(vanh(2.6, .03, 8, 120), toi, .37, v3);
    // bánh răng nhỏ trong khe
    this.br = []; const br = rang(13, .33, .26, .09, .2, 0), br2 = rang(18, .42, .35, .1, .14, 5); this.nho = new T.InstancedMesh(br, sang, 7); this.nho2 = new T.InstancedMesh(br2, thep, 7); g.add(this.nho, this.nho2);
    // mặt giữa, thủng lỗ khoá
    this.giua = new T.Group(); g.add(this.giua); M(dia(2.4, 1, .85), toi, -.35, this.giua); this.khacG = vlKhac(khacGiua(2.3), '#454c5c', 2.3, false); M(dia(2.3, 1.09), this.khacG, .504, this.giua);
    // viền sáng quanh lỗ khoá
    const pv = khoa(1.045, 60).map(p => V(p[0], p[1], 0)), cv = new T.CurvePath(); for (let i = 0; i < pv.length; i++) cv.add(new T.LineCurve3(pv[i], pv[(i + 1) % pv.length])); this.mVien = new T.MeshBasicMaterial({ color: '#fff' }); M(gop(pv.map((p, i) => { const k = pv[(i + 1) % pv.length], d = V().subVectors(k, p), c = new T.CylinderGeometry(.022, .022, d.length() + .015, 6); c.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0, 1, 0), d.clone().normalize())); return c.translate((p.x + k.x) / 2, (p.y + k.y) / 2, 0); })), this.mVien, .51, this.giua);
    // đường hầm: vách + các khung khoá xoay
    const kn = khoa(1.02), vt = [], ci = [], kc_ = [], n = kn.length, NZ = 14; for (let j = 0; j <= NZ; j++) for (let i = 0; i <= n; i++) { const s = 1 + .30 * (j / NZ), p = kn[i % n]; vt.push(p[0] * s, p[1] * s, pha(-.3, SAU, j / NZ)); kc_.push(i / n, j / NZ); } for (let j = 0; j < NZ; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i, b = a + 1, c = a + n + 1, d = c + 1; ci.push(a, c, b, b, c, d); }
    const hg = new T.BufferGeometry(); hg.setAttribute('position', new T.Float32BufferAttribute(vt, 3)); hg.setAttribute('uv', new T.Float32BufferAttribute(kc_, 2)); hg.setIndex(ci); this.uH = { m: { value: this.mau }, k: { value: 0 } }; M(hg, vat('varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', 'varying vec2 u;uniform vec3 m;uniform float t,k;void main(){float z=u.y*9.;float s=smoothstep(.10,.0,abs(fract(z-t*(.12+k*3.))-.5)-.02);float d=step(.94,fract(u.x*64.));vec3 c=vec3(.012,.014,.022)+m*(s*(.35+k)+pow(u.y,2.)*.55+d*.10);gl_FragColor=vec4(c,1.);\n//ra\n}', this.uH, { side: T.DoubleSide }));
    this.kh = []; const kv = new T.Shape(V2(khoa(1.34))); kv.holes.push(lo(1.16)); const kg = khoi(kv, .12, .02, 24); for (let i = 0; i < 4; i++) { const o = M(kg, i & 1 ? sang : thep, -.95 - i * .62); o.scale.setScalar(1 + i * .05); this.kh.push(o); }
    // chỗ thủng: chỉ ghi độ sâu, không tô màu, để thế giới bên kia hiện ra
    this.lo = M(new T.ShapeGeometry(new T.Shape(V2(khoa(1.42)))), new T.MeshBasicMaterial({ colorWrite: false }), SAU); this.lo.renderOrder = -10;
    // màn sương che lúc đổi cửa
    this.uS = { m: { value: this.mau }, k: { value: 1 } }; this.suong = M(new T.ShapeGeometry(new T.Shape(V2(khoa(1.4)))), vat('varying vec2 u;void main(){u=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', 'varying vec2 u;uniform vec3 m;uniform float t,k;uniform sampler2D n;void main(){float f=texture2D(n,u*.13+vec2(t*.05,t*.09)).r*.6+texture2D(n,u*.31-vec2(t*.04,-t*.13)).g*.4;float q=1.-k*1.4,h=f*.75+.12,a=smoothstep(q,q+.25,h);vec3 c=m*(.10+.9*pow(f,2.5));c+=m*1.6*smoothstep(.25,0.,abs(h-q-.1))*step(.02,k)*step(k,.98);gl_FragColor=vec4(c,a);\n//ra\n}', { ...this.uS, n: { value: anh('nhieu', false) } }, { transparent: true, depthWrite: false }), SAU + .02);
    // luồng sáng hình lỗ khoá rọi ra ngoài
    this.uL = { m: { value: this.mau }, k: { value: 1 }, n: { value: anh('nhieu', false) } }; const lg = []; for (const s of [.45, .72, .98]) { const P = khoa(s, 24), po = [], uv = [], id = [], m = P.length, Z = 8; for (let j = 0; j <= Z; j++) for (let i = 0; i <= m; i++) { const u = j / Z, p = P[i % m], w = 1 + u * 1.25; po.push(p[0] * w, p[1] * w - u * u * 1.5, .5 + u * 8.5); uv.push(i / m, u); } for (let j = 0; j < Z; j++) for (let i = 0; i < m; i++) { const a = j * (m + 1) + i; id.push(a, a + 1, a + m + 1, a + 1, a + m + 2, a + m + 1); } const b = new T.BufferGeometry(); b.setAttribute('position', new T.Float32BufferAttribute(po, 3)); b.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); b.setIndex(id); lg.push(b); }
    lg.forEach(b => b.computeVertexNormals()); this.luong = M(gop(lg), vat('varying vec2 u;varying vec3 p;void main(){u=uv;p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', 'varying vec2 u;varying vec3 p;uniform vec3 m;uniform float t,k;uniform sampler2D n;void main(){float s=.35+.9*texture2D(n,vec2(u.x*1.7+t*.006,u.y*.10-t*.012)).r;float a=pow(1.-u.y,2.2)*smoothstep(0.,.05,u.y)*s*k*.095;gl_FragColor=vec4(m*a,1.);\n//ra\n}', this.uL, { ...CONG, side: T.DoubleSide }));
    this.hao = quang('#fff', 9, 1); this.hao.position.set(0, 0, -.6); this.hao.material.depthTest = true; g.add(this.hao); this.bui = buiSang(170, [5, 5.5, 9], [0, -.5, 5], '#ffffff', .032); sc.add(this.bui);
    this.kim = M(gop(dat(new T.ConeGeometry(.17, .42, 4), [0, 4.92, .5], [PI, 0, 0], [1, 1, .5])), this.mKim = new T.MeshBasicMaterial({ color: '#fff' }));
    this._m = new T.Matrix4(); this._q = new T.Quaternion(); this._e = new T.Euler(); this._k = V(); this._s = V(1, 1, 1); this.dat_ = -1;
  }
  nhuom(c, k) { this.mau.lerp(c, k); const m = this.mau; this.khac.userData.uM.value.copy(m).multiplyScalar(2.1).addScalar(.35); this.khacG.userData.uM.value.copy(m).multiplyScalar(.9); this.mVien.color.copy(m).multiplyScalar(2.2).addScalar(.25); this.mKim.color.copy(this.mVien.color); this.hao.material.color.copy(m).multiplyScalar(.3); this.den.color.copy(m); this.bui.material.uniforms.m.value.copy(m).multiplyScalar(.8).addScalar(.12); }
  /** goc: vòng chữ đang ở nấc nào; mo: 0..1 tiến độ mở khoá */
  khung(t, goc, mo, nhip) {
    const G = goc / 7 * TAU, cu = em(doan(mo, 0, .55)), no = doan(mo, .52, .60), S = Math.sin(t * .11) * .16; this.v1.rotation.z = G; this.v2.rotation.z = -G * 2 + S - cu * TAU * 3 / 7; this.v3.rotation.z = G * 3 - t * .05 + cu * TAU * .75;
    // chốt rút ra ngoài lần lượt
    this.gChot.forEach((a, i) => { const k = em(doan(mo, .22 + i * .042, .32 + i * .042)), R = 4.95 + k * .72; this._m.makeRotationZ(a - PI / 2).setPosition(Math.cos(a) * R, Math.sin(a) * R, .02); this.chot.setMatrixAt(i, this._m); }); this.chot.instanceMatrix.needsUpdate = true;
    for (let i = 0; i < 7; i++) { const a = (i + .5) / 7 * TAU + PI / 2; this._m.makeRotationZ(-this.v2.rotation.z * 9 + i).setPosition(Math.cos(a) * 3.5, Math.sin(a) * 3.5, -.62); this.nho2.setMatrixAt(i, this._m); const b = i / 7 * TAU + PI / 2 + .19; this._m.makeRotationZ(this.v1.rotation.z * -10 + t * .1).setPosition(Math.cos(b) * 3.46, Math.sin(b) * 3.46, -.2); this.nho.setMatrixAt(i, this._m); } this.nho.instanceMatrix.needsUpdate = this.nho2.instanceMatrix.needsUpdate = true;
    this.kh.forEach((o, i) => { o.rotation.z = (i & 1 ? 1 : -1) * (1 - em(doan(mo, .05 + i * .06, .5 + i * .03))) * (.10 + .05 * i) * (1 + .3 * Math.sin(t * .4 + i)); });
    const gi = no > 0 && no < 1 ? Math.sin(no * PI) : 0; this.giua.position.z = -.12 * gi; this.g.position.y = nhip * .015 * Math.sin(t * 90); this.uH.k.value = doan(mo, .5, 1); this.uL.k.value = (1 + 2.2 * doan(mo, .5, .62)) * (1 - .75 * this.uS.k.value) + .15; this.den.intensity = 20 + 45 * doan(mo, .5, .62) + 4 * Math.sin(t * 1.3); this.mVien.color.copy(this.mau).multiplyScalar(2.2 + 3 * doan(mo, .5, .6)).addScalar(.25);
    this.trang.material.rotation = -t * .004;
  }
}
