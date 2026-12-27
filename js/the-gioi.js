// Bảy thế giới sau lỗ khoá. Trọng tâm mỗi cảnh ở quanh z = -20, máy dừng ở z = -8.
import * as T from 'three';
import { V, PI, TAU, kep, pha, doan, em, ngau, gop, dat, hop, vl, vanh } from './khuon.js';
import { anh, doi, quang, tamAnh, vat, CONG, Nuoc, nha, mua, buiSang, troi, trang, GIO, Y0 } from './chung.js';
import xich from './vk/xich.js';
import o from './vk/o.js';
import quat from './vk/quat.js';
import can from './vk/can.js';
import gay from './vk/gay.js';

const X = c => new T.Color(c);
/** ảnh ghép ô: mỗi bản sao lấy một ô, có viền, có độ cong nhẹ */
const VS_O = `attribute vec3 o;uniform vec2 luoi;uniform float t,cong;varying vec2 u,g;varying float s,m;varying vec3 w;void main(){g=uv;u=(vec2(mod(o.x,luoi.x),luoi.y-1.-floor(o.x/luoi.x))+vec2(uv.x,uv.y))/luoi;vec3 p=position;p.z+=sin(uv.x*3.1416+t*1.3+o.y*20.)*cong*(.4+uv.y);vec4 q=modelMatrix*instanceMatrix*vec4(p,1.);w=q.xyz;m=gl_InstanceID>=0?o.z:1.;s=dot(normalize(mat3(modelMatrix)*mat3(instanceMatrix)*vec3(0.,0.,1.)),normalize(cameraPosition-w));gl_Position=projectionMatrix*viewMatrix*q;}`;
const FS_O = `uniform sampler2D a,lung;uniform vec3 suong,vien;uniform float day,sang,coLung;varying vec2 u,g;varying float s,m;varying vec3 w;void main(){vec3 c;if(coLung>.5&&!gl_FrontFacing)c=texture2D(lung,vec2(1.-g.x,g.y)).rgb*1.3;else if(!gl_FrontFacing)c=vec3(.27,.22,.40);else c=texture2D(a,u).rgb;vec2 e=min(g,1.-g);float v=1.-smoothstep(.0,.018,min(e.x,e.y*1.4));c=c*sang*m*(.55+.45*abs(s))+vien*v*.8*m;float xa=length(w-cameraPosition);c=mix(suong,c,exp(-pow(xa*day,2.)));gl_FragColor=vec4(c,1.);
//ra
}`;
function oAnh(ten, cot, hang, n, w, h, { suong = '#0a0c16', day = .012, vien = '#000', sang = 1, cong = 0, lung } = {}) {
  const g = new T.PlaneGeometry(w, h, cong ? 8 : 1, 1), o = new Float32Array(n * 3); g.setAttribute('o', new T.InstancedBufferAttribute(o, 3)); const m = new T.InstancedMesh(g, vat(VS_O, FS_O, { a: { value: anh(ten) }, lung: { value: lung ? anh(lung) : null }, coLung: { value: lung ? 1 : 0 }, luoi: { value: new T.Vector2(cot, hang) }, suong: { value: X(suong) }, vien: { value: X(vien) }, day: { value: day }, sang: { value: sang }, cong: { value: cong } }, { side: T.DoubleSide }), n); m.frustumCulled = false; m.o = o; return m;
}
const _m = new T.Matrix4(), _q = new T.Quaternion(), _e = new T.Euler(), _p = V(), _s = V();
const xep = (I, i, x, y, z, rx = 0, ry = 0, rz = 0, s = 1) => I.setMatrixAt(i, _m.compose(_p.set(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz)), _s.setScalar(s)));

/* ===== 1. Truyện: hẻm mưa, tấm thẻ treo giữa hẻm ===== */
function hem() {
  const sc = new T.Scene(), S = '#140a12', r = ngau(41), L = []; sc.add(troi('#3a0d18', '#07060f', .9, '#4a1220'));
  for (const b of [-1, 1]) { let z = 2; while (z > -92) { const d = 5 + r() * 6, w = 7 + r() * 3, c = 13 + r() * 17; L.push([b * (5.2 + w / 2 + r() * .9), z - d / 2, w, c, d - .25]); z -= d; } }
  sc.add(nha(L, { suong: S, day: .017, do_: .26, sang: 1.25, am: '#ff7f66', lanh: '#6f9cff' }));
  const tr = trang(24, 1.35); tr.position.set(.6, 7, -104); sc.add(tr); const q = quang('#ff2838', 70, .55); q.position.set(.6, 7, -105); sc.add(q);
  // bảng hiệu, dây điện, cục nóng
  const den = [], den2 = [], toi = []; for (let i = 0; i < 18; i++) { const b = i & 1 ? 1 : -1, z = -6 - i * 4.1 - r() * 2, y = 1.2 + r() * 6, x = b * (4.5 + r() * .5); (r() < .55 ? den : den2).push(dat(hop(.1, 1.3 + r() * 1.8, .5 + r() * .3, .03), [x, y, z])); toi.push(dat(hop(.16, 2.6 + r(), .95, .03), [x + b * .12, y, z]), dat(hop(.9, .7, 1.0, .05), [b * 4.9, y - 3 + r() * 2, z - 2])); }
  const mD = new T.MeshBasicMaterial({ color: X('#ff2e4c').multiplyScalar(1.3) }), mX = new T.MeshBasicMaterial({ color: X('#5f8dff').multiplyScalar(1.7) }); sc.add(new T.Mesh(gop(den), mD), new T.Mesh(gop(den2), mX), new T.Mesh(gop(toi), new T.MeshBasicMaterial({ color: '#0b0d16' })));
  const day = []; for (let i = 0; i < 9; i++) { const z = -9 - i * 7, y = 7 + r() * 5; for (let j = 0; j < 12; j++) { const f = u => [pha(-5.4, 5.4, u), y - Math.sin(u * PI) * 1.4, z + u * 3]; day.push(...f(j / 12), ...f((j + 1) / 12)); } } const dg = new T.BufferGeometry(); dg.setAttribute('position', new T.Float32BufferAttribute(day, 3)); sc.add(new T.LineSegments(dg, new T.LineBasicMaterial({ color: '#05060a' })));
  // màn hình lớn treo bên hẻm chiếu bìa truyện
  const mh = tamAnh(anh('par'), 11.6, 4.6, { color: X('#fff').multiplyScalar(.95) }); mh.position.set(-5.0, 4.6, -30); mh.rotation.y = PI / 2 - .32; sc.add(mh);
  // tấm thẻ
  const the = new T.Group(), mt = new T.MeshBasicMaterial({ map: anh('lung'), color: X('#fff').multiplyScalar(1.5) }), dem = new T.MeshBasicMaterial({ color: '#2a060d' }); const bx = new T.Mesh(new T.BoxGeometry(2.5, 3.19, .05), [dem, dem, dem, dem, mt, mt]); the.add(bx); the.position.set(0, 0, -19); sc.add(the); const h1 = quang('#ff2a44', 9, .85), h2 = quang('#ff6a70', 3.4, .5); h1.position.set(0, 0, -19.4); h2.position.copy(h1.position); sc.add(h1, h2);
  const vo = new T.Group(); for (const [R, w] of [[2.5, .012], [2.72, .03], [3.3, .008]]) vo.add(new T.Mesh(new T.TorusGeometry(R, w, 6, 90), mD)); for (let i = 0; i < 28; i++) { const a = i / 28 * TAU, m = new T.Mesh(new T.PlaneGeometry(.02, i % 7 ? .12 : .4), mD); m.position.set(Math.cos(a) * 3, Math.sin(a) * 3, 0); m.rotation.z = a - PI / 2; vo.add(m); } vo.position.set(0, 0, -19.6); sc.add(vo);
  sc.add(mua(1300, { mo: .42, mau: '#c9b6d6' })); const nuoc = new Nuoc(sc, { sau: '#07060c', suong: S, day: .016, gon: .06, mua: 1.2 });
  return { sc, nuoc, cam: [0, -.4, -9.5], nhin: [0, .5, -20], khung(t) { the.rotation.y = Math.sin(t * .5) * .75; the.position.y = Math.sin(t * .9) * .14; the.rotation.z = Math.sin(t * .37) * .05; vo.rotation.z = t * .12; mD.color.set('#ff2e4c').multiplyScalar(1.3 * (Math.sin(t * 31) * Math.sin(t * 7.3) > .86 ? .35 : 1)); h1.scale.setScalar(9 + Math.sin(t * 1.6)); } };
}

/* ===== 2. Artos Universes: cơn lốc trang truyện ===== */
function lucTruyen() {
  const sc = new T.Scene(), S = '#150f2c'; sc.add(troi('#3b2a6e', '#0b0a20', .8, '#6b4a9a')); const N = 150, tr = oAnh('trangtruyen', 4, 4, N, 1.5, 2.25, { suong: S, day: .015, cong: .16, vien: '#fff', sang: .9 }), r = ngau(9), D = [];
  for (let i = 0; i < N; i++) { tr.o.set([i % 16, r(), .75 + r() * .25], i * 3); D.push([r(), r(), r(), r()]); } sc.add(tr);
  // ba bìa ở giữa
  const bia = [['b-hdp', 6.0, 4.0, 0, 1.15, -20.5, .06], ['b-ac', 2.75, 4.12, 4.7, -.35, -19.3, -.36], ['b-vsc', 5.6, 2.21, .2, -2.45, -19.4, .08]].map(([n, w, h, x, y, z, ry]) => { const g = new T.Group(), v = new T.Mesh(new T.BoxGeometry(w + .16, h + .16, .1), new T.MeshBasicMaterial({ color: '#f6f1ff' })), a = tamAnh(anh(n), w, h); a.position.z = .056; g.add(v, a); g.position.set(x, y, z); g.rotation.y = ry; g.userData = { y, ry }; sc.add(g); return g; });
  const q = quang('#a98bff', 26, .55); q.position.set(0, 0, -30); sc.add(q); sc.add(buiSang(260, [40, 20, 40], [0, 3, -24], '#ffe9ff', .06)); const nuoc = new Nuoc(sc, { sau: '#0d0a20', suong: S, day: .014, gon: .05 });
  return { sc, nuoc, cam: [0, .1, -8.5], nhin: [0, .1, -20], khung(t) { for (let i = 0; i < N; i++) { const [a, b, c, d] = D[i], u = (b + t * .018 * (.6 + c)) % 1, R = 8 + u * 9 + c * 4, g = a * TAU + t * (.10 + .12 * (1 - u)) + u * 5; xep(tr, i, Math.cos(g) * R, pha(-6, 13, u), -35 + Math.sin(g) * R * .8, (d - .5) * .8 + Math.sin(t + a * 9) * .12, -g + PI / 2 + PI * (Math.sin(g) > 0 ? 1 : 1) + PI, (c - .5) * .9, .7 + c * .6); } tr.instanceMatrix.needsUpdate = true; bia.forEach((b, i) => { b.position.y = b.userData.y + Math.sin(t * .8 + i * 2) * .12; b.rotation.y = b.userData.ry + Math.sin(t * .5 + i) * .05; }); } };
}

/* ===== 3. Deadly Card: xoáy bài trên bàn đá ===== */
function banBai() {
  const sc = new T.Scene(), S = '#16060b'; sc.add(troi('#3a0812', '#080409', .8, '#5a0f1c')); const tr = trang(26, 1.25); tr.position.set(0, 7, -64); sc.add(tr); const qt = quang('#ff2030', 74, .5); qt.position.set(0, 7, -65); sc.add(qt);
  const N = 76, b = oAnh('bai', 5, 4, N, 1.7, 2.38, { suong: S, day: .014, vien: '#7a1424', lung: 'lung', sang: 1.15 }), r = ngau(3), D = []; for (let i = 0; i < N; i++) { b.o.set([i % 19, r(), 1], i * 3); D.push([r(), r(), r()]); } sc.add(b);
  const to = oAnh('bai', 5, 4, 5, 3.0, 4.2, { suong: S, day: .010, vien: '#c02238', lung: 'lung', sang: 1.45 }); [2, 0, 1, 7, 5].forEach((k, i) => to.o.set([k, i * .2, 1], i * 3)); sc.add(to);
  // vòng tròn trên bàn
  const mD = new T.MeshBasicMaterial({ color: X('#ff2440').multiplyScalar(1.6), side: T.DoubleSide }), vg = new T.Group(); for (const R of [3.4, 5.2, 5.4, 8.2]) vg.add(new T.Mesh(new T.RingGeometry(R, R + .035, 128), mD)); for (let i = 0; i < 12; i++) { const m = new T.Mesh(new T.PlaneGeometry(.03, 2.7), mD); const a = i / 12 * TAU; m.position.set(Math.cos(a) * 6.8, Math.sin(a) * 6.8, 0); m.rotation.z = a - PI / 2; vg.add(m); } vg.rotation.x = -PI / 2; vg.position.set(0, Y0 + .03, -20); sc.add(vg); sc.add(buiSang(300, [30, 14, 30], [0, 1, -20], '#ff4a5c', .07, { len: .6 })); const nuoc = new Nuoc(sc, { sau: '#0a0407', suong: S, day: .013, gon: .02 });
  return { sc, nuoc, cam: [0, .1, -8], nhin: [0, .1, -20], khung(t) {
    for (let i = 0; i < N; i++) { const h = i % 4, u = (i >> 2) / 19, R = 7.4 + h * 2.1, g = u * TAU + t * (.16 - h * .055) * (h & 1 ? -1 : 1) + h; xep(b, i, Math.cos(g) * R, pha(-3.2, 6.4, h / 3) + Math.sin(t * .7 + i) * .22, -26 + Math.sin(g) * R * .8, Math.sin(t * .5 + i) * .1, -g + PI / 2 + t * .3 * (D[i][0] - .5) + (D[i][1] < .4 ? PI : 0), (D[i][2] - .5) * .35); } b.instanceMatrix.needsUpdate = true;
    for (let i = 0; i < 5; i++) { const k = (i - 2), lat = em(doan((t * .22 + i * .17) % 1, .9, 1)) * TAU; xep(to, i, k * 2.5 + .3, -Math.abs(k) * .42 + Math.sin(t * .9 + i) * .08 + .1, -19 - Math.abs(k) * .7, 0, -k * .16 + lat, -k * .11); } to.instanceMatrix.needsUpdate = true; vg.rotation.z = t * .04; } };
}

/* ===== 4. Dàn nhân vật: mười chín bóng nét sáng ===== */
function dan() {
  const sc = new T.Scene(), S = '#0b0a16'; sc.add(troi('#24101f', '#05050c', .7, '#401424')); const tr = trang(30, .5); tr.position.set(6, 13, -92); sc.add(tr); const qt = quang('#ff2030', 80, .22); qt.position.set(6, 13, -93); sc.add(qt);
  const g = new T.PlaneGeometry(4.6, 6.44), n = 19, oo = new Float32Array(n * 3); g.setAttribute('o', new T.InstancedBufferAttribute(oo, 3));
  const m = new T.InstancedMesh(g, vat('attribute vec3 o;varying vec2 u,g;varying vec3 w;varying float s,z;void main(){g=uv;s=o.y;z=o.z;u=(vec2(mod(o.x,5.),3.-floor(o.x/5.))+uv)/vec2(5.,4.);vec4 p=modelMatrix*instanceMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}', 'uniform sampler2D a;uniform float t;varying vec2 u,g;varying vec3 w;varying float s,z;void main(){vec3 c=max(texture2D(a,u).rgb-vec3(.012,.018,.022),0.);float q=fract(t*.12+s)*1.6-.3;c*=1.25+2.6*smoothstep(.10,0.,abs(g.y-q));c*=.86+.14*sin(w.y*46.-t*4.);vec2 e=smoothstep(0.,.05,min(g,1.-g));c*=e.x*e.y;c*=exp(-pow(length(w-cameraPosition)*.021,2.))*(sin(t*23.+s*90.)*sin(t*3.1+s*50.)>.93?.55:1.);gl_FragColor=vec4(c*1.7*z,1.);\n//ra\n}', { a: { value: anh('net') } }, { ...CONG, side: T.DoubleSide }), n); m.frustumCulled = false; sc.add(m);
  // mười chín người đứng thành vòng, quay chậm; ai ra trước thì sáng, ai ở xa thì mờ
  const RV = 14.5, ZV = -34.5; for (let i = 0; i < n; i++) oo.set([i, (i * .618) % 1, 1], i * 3);
  const mL = new T.MeshBasicMaterial({ color: X('#8fa8e8').multiplyScalar(.55), side: T.DoubleSide }), vL = new T.Group(); for (const [a, b] of [[RV - 2.1, RV - 2.05], [RV + 1.3, RV + 1.36], [RV + 1.6, RV + 1.62]]) vL.add(new T.Mesh(new T.RingGeometry(a, b, 180).rotateX(-PI / 2), mL)); const vc = []; for (let i = 0; i < 95; i++) { const a = i / 95 * TAU, L = i % 5 ? .16 : .5; vc.push(dat(new T.PlaneGeometry(.03, L).rotateX(-PI / 2), [Math.sin(a) * (RV + 1.36 + L / 2), 0, Math.cos(a) * (RV + 1.36 + L / 2)], [0, a, 0])); } vL.add(new T.Mesh(gop(vc), mL)); vL.position.set(0, Y0 + .04, ZV); sc.add(vL); sc.add(buiSang(260, [34, 14, 34], [0, 1, -24], '#c8d6ff', .05)); const nuoc = new Nuoc(sc, { sau: '#05050b', suong: S, day: .013, gon: .035 });
  return { sc, nuoc, cam: [0, -.5, -8.5], nhin: [0, -.2, -20], khung(t) { const q = t * .06; vL.rotation.y = q; for (let i = 0; i < n; i++) { const a = i / n * TAU + q, c = Math.cos(a); xep(m, i, Math.sin(a) * RV, -.9 + Math.sin(t * .7 + i * 1.7) * .06, ZV + c * RV, 0, a, 0); oo[i * 3 + 2] = .10 + .90 * kep((c - .55) / .4) ** 1.5; } m.instanceMatrix.needsUpdate = true; g.attributes.o.needsUpdate = true; } };
}

/* ===== 5. Kho vũ khí: mô hình thật, xoay chậm trên bệ ===== */
function khoVk(phongAnh) {
  const sc = new T.Scene(), S = '#0a101c'; sc.add(troi('#16233c', '#04060d', .7, '#22324f')); sc.environment = phongAnh; sc.environmentIntensity = 1.1; const L = [], r = ngau(6); for (let i = 0; i < 70; i++) L.push([(i / 69 - .5) * 120, -60 - r() * 10, 2 + r() * 2, 3 + r() * 11, 2]); sc.add(nha(L, { suong: S, day: .012, do_: .22, vien: '#6f9cff' }));
  const d1 = new T.DirectionalLight('#dfe8ff', 3.2); d1.position.set(-4, 9, 6); const d2 = new T.DirectionalLight('#6f9cff', 3); d2.position.set(6, 4, -9); sc.add(d1, d2);
  const D = [[xich, 0, -1.5, -18.5, 1.75, 0], [o, 3.1, -1.9, -23.5, 2.25, .1], [quat, -4.4, -1.2, -25, 2.6, .3], [can, 9.6, -3, -34, 3.6, -.4], [gay, -11, -2.4, -31, 3, .4]], MON = [];
  for (const [vk, x, y, z, s, ry] of D) { const K = { the: new T.Group(), fx: null, cot: null, nom: null }; let m; try { m = vk.dung(K); } catch (e) { console.warn('vũ khí', vk.id, e); continue; } const g = new T.Group(); g.add(m.g); m.g.traverse(q => { q.castShadow = q.receiveShadow = false; }); g.position.set(x, y, z); g.scale.setScalar(s); g.rotation.y = ry; sc.add(g); MON.push({ m, g, ry, x }); const q = quang(vk.mau, 7, .4); q.position.set(x, y + 1.6 * s, z - 2); sc.add(q); const v = new T.Mesh(new T.TorusGeometry(1.76, .02, 6, 64).rotateX(PI / 2), new T.MeshBasicMaterial({ color: X(vk.mau).multiplyScalar(1.8) })); v.position.set(x, Y0 + .05, z); sc.add(v); }
  sc.add(buiSang(160, [30, 14, 24], [0, 1, -20], '#bcd0ff', .045)); sc.add(mua(600, { mo: .2 })); const nuoc = new Nuoc(sc, { sau: '#060a13', suong: S, day: .013, gon: .03, mua: .7 });
  return { sc, nuoc, MON, cam: [0, .3, -8.5], nhin: [0, .1, -20], khung(t) { for (const { m, g, ry, x } of MON) { m.nghi?.(t, 0, 1); g.rotation.y = ry + (x && m.chinh?.ten != 'Độ mở' ? t * .25 : Math.sin(t * .3) * .5); } } };
}

/* ===== 6. Thế giới của các Core: bay trên thành phố, hai Core rượt nhau ===== */
function core() {
  const sc = new T.Scene(), S = '#0b1430'; sc.add(troi('#1d2f66', '#05070f', .6, '#3a2a66')); const r = ngau(23), L = [], D = 150; for (let i = 0; i < 260; i++) { const z = -r() * D, b = r() < .5 ? -1 : 1, x = b * (5.5 + r() * r() * 46), c = 3 + r() * r() * 17 * (Math.abs(x) > 9 ? 1.4 : .6); L.push([x, z, 2.4 + r() * 2.6, c, 2.4 + r() * 2.6, Y0 - 8]); } for (let i = 0; i < 40; i++) L.push([(r() - .5) * 9, -r() * D, 1.8 + r() * 2, 2 + r() * 4, 1.8 + r() * 2, Y0 - 8]);
  const n = nha(L, { suong: S, day: .013, do_: .5, sang: 1.35, vien: '#39d0ff', am: '#ff5fae', lanh: '#59c4ff', dai: D }); sc.add(n);
  // đường đi của hai Core là hàm của thời gian nên vệt đuôi luôn đúng
  const di = (t, k, o) => { const s = k ? 1 : -1, g = Math.sin(t * .9) * .5 + .5; o.set(s * (3.1 * g + .35) * Math.cos(t * 1.7) + Math.sin(t * .7) * .9, .4 + s * 1.9 * g * Math.sin(t * 2.3) + Math.sin(t * .5) * .5, -20 + s * 3.4 * g * Math.sin(t * 1.7)); return o; };
  const M = [['#ff2f55', '#ffd0d8'], ['#3fc8ff', '#dcf6ff']].map(([a, b], k) => { const N = 90, p = new Float32Array(N * 3), g = new T.BufferGeometry(), i = new Float32Array(N); for (let j = 0; j < N; j++) i[j] = j / N; g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('i', new T.BufferAttribute(i, 1)); const pt = new T.Points(g, vat('attribute float i;varying float k;void main(){k=1.-i;vec4 v=modelViewMatrix*vec4(position,1.);gl_PointSize=clamp((.15+.85*k*k)*620./-v.z,1.,80.);gl_Position=projectionMatrix*v;}', 'uniform vec3 m;varying float k;void main(){float d=max(0.,1.-length(gl_PointCoord-.5)*2.);gl_FragColor=vec4(m*pow(d,2.2)*k*k*.6,1.);\n//ra\n}', { m: { value: X(a) } }, CONG)); pt.frustumCulled = false; const hat = new T.Mesh(new T.IcosahedronGeometry(.34, 1), new T.MeshBasicMaterial({ color: X(b).multiplyScalar(2) })), q = quang(a, 6.5, 1), v = new T.Group(), mv = new T.MeshBasicMaterial({ color: X(a).multiplyScalar(2) }); for (let j = 0; j < 3; j++) { const o = new T.Mesh(new T.TorusGeometry(.62 + j * .2, .018, 6, 48), mv); o.rotation.set(j, j * 2, 0); v.add(o); } sc.add(pt, hat, q, v); return { pt, hat, q, v, k }; });
  const no = quang('#ffffff', 1, 1); sc.add(no); const vn = new T.Mesh(new T.RingGeometry(.988, 1, 128), new T.MeshBasicMaterial({ color: '#cfe6ff', ...CONG, side: T.DoubleSide })); sc.add(vn); sc.add(buiSang(300, [44, 24, 44], [0, 2, -24], '#9fd0ff', .05)); sc.add(mua(500, { mo: .16 }));
  const A = V(), B = V();
  return { sc, nuoc: null, cam: [0, .8, -8], nhin: [0, .3, -20], khung(t) { n.material.uniforms.troi.value = t * 9; for (const c of M) { const P = c.pt.geometry.attributes.position; for (let j = 0; j < 90; j++) { di(t - j * .011, c.k, A); P.setXYZ(j, A.x, A.y, A.z); } P.needsUpdate = true; di(t, c.k, A); c.hat.position.copy(A); c.hat.rotation.set(t * 2, t * 3, 0); c.q.position.copy(A); c.v.position.copy(A); c.v.rotation.set(t * 1.3, t * 1.7, t); } di(t, 0, A); di(t, 1, B); const d = A.distanceTo(B), k = kep(1 - d / 2.2); no.position.copy(A).lerp(B, .5); no.scale.setScalar(.01 + k * k * 15); const u = ((t * .9 + PI / 2) / TAU) % 1, w = kep(u < 1 ? ((u + 0) % 1) * 3 : 1); vn.position.copy(no.position); vn.scale.setScalar(.01 + w * 11); vn.material.opacity = (1 - w) * .7; } };
}

/* ===== 7. Phòng chiếu ===== */
export const PHIM = ['leon-noah', 'vesper-edgar', 'riina-sylvie'];
function phongChieu(tinh) {
  const sc = new T.Scene(); sc.background = X('#050307'); const mau = X('#ff5070'), uD = { value: mau.clone() };
  // màn nhung hai bên, tường, trần: nhận sáng từ màn chiếu
  const VS = 'varying vec3 w,n;varying vec3 c;attribute vec3 color;void main(){\n#ifdef USE_INSTANCING\nvec4 p=modelMatrix*instanceMatrix*vec4(position,1.);n=normalize(mat3(instanceMatrix)*normal);\n#else\nvec4 p=modelMatrix*vec4(position,1.);n=normalize(normal);\n#endif\nw=p.xyz;c=color;gl_Position=projectionMatrix*viewMatrix*p;}', FS = 'uniform vec3 d,g;varying vec3 w,n,c;void main(){vec3 L=vec3(clamp(w.x,-6.,6.),clamp(w.y,-1.5,4.5),-31.)-w;float x=length(L);L/=x;float k=max(dot(n,L),0.)*.85+.15;vec3 m=c*d*k*110./(x*x+22.);vec3 V=normalize(cameraPosition-w);m+=d*pow(1.-max(dot(n,V),0.),4.)*max(dot(n,L)+.35,0.)*.35*24./(x*x*.08+20.);m+=c*vec3(.05,.035,.05);gl_FragColor=vec4(m,1.);\n//ra\n}'; const mat = () => vat(VS, FS, { d: uD, g: { value: 0 } }, { side: T.DoubleSide });
  const to = (g, c) => { const n = g.attributes.position.count, a = new Float32Array(n * 3), k = X(c); for (let i = 0; i < n; i++) a.set([k.r, k.g, k.b], i * 3); g.setAttribute('color', new T.BufferAttribute(a, 3)); return g; };
  const nhung = (x0, z0, x1, z1, y0, y1, nep, sau) => { const N = nep * 8, p = [], id = [], dx = x1 - x0, dz = z1 - z0, l = Math.hypot(dx, dz), nx = -dz / l, nz = dx / l; for (let i = 0; i <= N; i++) { const u = i / N, a = Math.sin(u * nep * TAU) * sau + Math.sin(u * nep * TAU * .37) * sau * .5; for (const y of [y0, y1]) p.push(x0 + dx * u + nx * a, y, z0 + dz * u + nz * a); } for (let i = 0; i < N; i++) { const a = i * 2; id.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(id); g.computeVertexNormals(); return g; };
  const rem = [nhung(-14, -2, -10.5, -31, -6, 9, 22, .34), nhung(10.5, -31, 14, -2, -6, 9, 22, .34), nhung(-10.6, -31, -7.3, -31.2, -6, 9, 7, .3), nhung(7.3, -31.2, 10.6, -31, -6, 9, 7, .3)]; for (const g of rem) sc.add(new T.Mesh(to(g, '#8a1226'), mat()));
  sc.add(new T.Mesh(to(nhung(-10.6, -30.7, 10.6, -30.7, 5.75, 9, 16, .3), '#6e0d1e'), mat())); sc.add(new T.Mesh(to(new T.PlaneGeometry(30, 34).rotateX(PI / 2).translate(0, 8.4, -16), '#1a1420'), mat())); sc.add(new T.Mesh(to(new T.PlaneGeometry(30, 40).rotateX(-PI / 2).translate(0, -5.6, -16), '#1c0e16'), mat()));
  // màn ảnh
  const KH = {}, mM = new T.MeshBasicMaterial({ color: X('#fff').multiplyScalar(1.15) }), man = new T.Mesh(new T.PlaneGeometry(14, 7.875), mM); man.position.set(0, 1.6, -31); sc.add(man); const vien = new T.Mesh(new T.PlaneGeometry(14.4, 8.3), new T.MeshBasicMaterial({ color: '#000' })); vien.position.set(0, 1.6, -31.05); sc.add(vien);
  // ghế: lưng cong, đệm, tay vịn
  const gh = to(gop(dat(hop(.98, 1.15, .24, .11, 4), [0, .62, .32], [.16, 0, 0]), dat(hop(.92, .24, .85, .1, 4), [0, .12, -.18]), dat(hop(.13, .5, .85, .05), [-.55, .22, -.1]), dat(hop(.13, .5, .85, .05), [.55, .22, -.1]), dat(hop(.5, .32, .16, .08), [0, 1.2, .43], [.16, 0, 0])), '#a3162e'), GH = []; for (let h = 0; h < 8; h++) { const R = 17 + h * 1.75, y = -3.6 + h * .42; for (let i = -9; i <= 9; i++) { if (Math.abs(i) == 3) continue; const a = i * 1.22 / R; GH.push([Math.sin(a) * R, y, -36 + Math.cos(a) * R, a]); } } const ig = new T.InstancedMesh(gh, mat(), GH.length); GH.forEach(([x, y, z, a], i) => xep(ig, i, x, y, z, 0, a, 0)); ig.frustumCulled = false; sc.add(ig);
  // đèn lối đi + luồng máy chiếu
  const ld = []; for (let h = 0; h < 8; h++) for (const b of [-1, 1]) { const R = 17 + h * 1.75, a = b * 3 * 1.22 / R; ld.push(dat(new T.BoxGeometry(.5, .03, .05), [Math.sin(a) * R, -3.6 + h * .42, -36 + Math.cos(a) * R + .5])); } sc.add(new T.Mesh(gop(ld), new T.MeshBasicMaterial({ color: X('#ff4560').multiplyScalar(1.5) })));
  const uB = { d: uD, n: { value: anh('nhieu', false) } }, bg = new T.ConeGeometry(5.6, 36, 4, 1, true).rotateY(PI / 4).rotateX(PI / 2); { const P = bg.attributes.position; for (let i = 0; i < P.count; i++) { const z = P.getZ(i), k = (18 - z) / 36; P.setXYZ(i, P.getX(i) * 1.6, P.getY(i) * .92 + pha(7.2, 1.35, k), pha(5, -31, k)); } } sc.add(new T.Mesh(bg, vat('varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}', 'uniform vec3 d;uniform float t;uniform sampler2D n;varying vec3 p;void main(){float a=atan(p.y-5.,p.x);float s=texture2D(n,vec2(a*1.3+t*.01,t*.02)).r*.7+texture2D(n,p.xz*.07+t*.02).g*.5;gl_FragColor=vec4(d*s*.035*smoothstep(-31.,-12.,p.z),1.);\n//ra\n}', uB, { ...CONG, side: T.DoubleSide }))); sc.add(buiSang(150, [12, 9, 18], [0, 2, -16], '#ffd9de', .03));
  let dang = 0, luc = 0; const cv = document.createElement('canvas'); cv.width = cv.height = 4; const cx = cv.getContext('2d', { willReadFrequently: true });
  const lay = i => KH[i] ??= (() => { const v = document.createElement('video'); v.muted = v.loop = v.playsInline = true; v.setAttribute('playsinline', ''); v.preload = 'auto'; v.src = 'phim/' + PHIM[i] + '.mp4'; const t = new T.VideoTexture(v); t.colorSpace = T.SRGBColorSpace; return { v, t, a: anh('f-' + PHIM[i]) }; })();
  const W = { sc, nuoc: null, cam: [0, 1.5, -6.8], nhin: [0, .2, -22], phim: 0,
    chon(i) { if (KH[dang]) KH[dang].v.pause(); dang = i; W.phim = i; luc = GIO.value; lay(i); W.bat(1); }, bat(k) { const p = lay(dang); if (k && !tinh) p.v.play().catch(() => { }); else p.v.pause(); },
    khung(t) { const p = lay(dang), chay = p.v.readyState >= 2 && !tinh, map = chay ? p.t : p.a; if (mM.map !== map) { const c = !mM.map; mM.map = map; if (c) mM.needsUpdate = true; } const f = em(kep((t - luc) * 1.6)); mM.color.setScalar(1.15 * f); if (!(W.dem = (W.dem || 0) + 1 & 3) || W.dem < 3) try { const s = chay ? p.v : p.a.image; if (s) { cx.drawImage(s, 0, 0, 4, 4); const d = cx.getImageData(0, 0, 4, 4).data; let r = 0, g = 0, b = 0; for (let i = 0; i < 64; i += 4) { r += d[i]; g += d[i + 1]; b += d[i + 2]; } mau.setRGB(r / 4080, g / 4080, b / 4080, T.SRGBColorSpace).multiplyScalar(5).addScalar(.10); } } catch { } uD.value.lerp(mau, .3).multiplyScalar(.7 + .3 * f); } }; return W;
}

/** mỗi cửa: hàm dựng và ảnh phải tải trước */
export const DUNG = [[hem, ['trang', 'lung', 'par']], [lucTruyen, ['trangtruyen', 'b-hdp', 'b-ac', 'b-vsc']], [banBai, ['bai', 'lung', 'trang']], [dan, ['net', 'trang']], [khoVk, []], [core, []], [phongChieu, PHIM.map(p => 'f-' + p)]];
