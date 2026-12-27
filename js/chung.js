// Đồ dùng chung cho mọi cảnh: ảnh, quầng sáng, nước soi bóng, toà nhà có cửa sổ, mưa.
import * as T from 'three';
import { V, PI, TAU, kep, pha, ngau, hop } from './khuon.js';

/** y của mặt nước, chung cho ổ khoá và mọi thế giới để bay qua không bị hụt */
export const Y0 = -4.7;
/** đồng hồ và mức nặng, mọi shader cùng đọc */
export const GIO = { value: 0 };
export const MUC = { v: 2 };

const nap = new T.TextureLoader(), KHOANH = {};
export const anh = (ten, mau = true) => KHOANH[ten] ??= (() => { const t = nap.load('anh/' + ten + '.webp'); if (mau) t.colorSpace = T.SRGBColorSpace; else t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 4; return t; })();
/** đợi một ảnh tải xong */
export const doi = ten => new Promise(r => { const t = anh(ten); if (t.image?.complete) return r(t); const h = setInterval(() => { if (t.image?.complete) { clearInterval(h); r(t); } }, 40); setTimeout(() => { clearInterval(h); r(t); }, 9000); });

const DUOI = '#include <tonemapping_fragment>\n#include <colorspace_fragment>';
export const vat = (vs, fs, u = {}, o = {}) => new T.ShaderMaterial({ vertexShader: vs, fragmentShader: fs.replace('//ra', DUOI), uniforms: { t: GIO, ...u }, ...o });
export const CONG = { transparent: true, depthWrite: false, blending: T.AdditiveBlending };

/* quầng sáng: một chấm mờ dần, luôn quay về máy */
let _qs; const vanQuang = () => _qs ??= (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); for (let i = 0; i <= 16; i++) { const k = i / 16; g.addColorStop(k, `rgba(255,255,255,${((1 - k) ** 2.6).toFixed(4)})`); } x.fillStyle = g; x.fillRect(0, 0, 128, 128); return new T.CanvasTexture(c); })();
export const quang = (mau, co, sang = 1) => { const s = new T.Sprite(new T.SpriteMaterial({ map: vanQuang(), color: new T.Color(mau).multiplyScalar(sang), ...CONG, fog: false })); s.scale.setScalar(co); return s; };
export const tamAnh = (t, w, h, o = {}) => new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: t, ...o }));

/* mặt nước đen soi bóng: vẽ cảnh một lần nữa từ dưới lên, cỡ nhỏ, rồi làm gợn */
const VS_NUOC = 'uniform mat4 mG;varying vec4 g;varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;g=mG*p;gl_Position=projectionMatrix*viewMatrix*p;}';
const FS_NUOC = `uniform sampler2D tG,tN;uniform float t,co,gon,mua;uniform vec3 sau,suong;uniform float day;varying vec4 g;varying vec3 w;
float vong(vec2 p){vec2 o=floor(p),f=fract(p)-.5;float r=fract(sin(dot(o,vec2(127.1,311.7)))*43758.5),k=fract(t*.9+r);float d=length(f+vec2(fract(r*7.)-.5,fract(r*13.)-.5)*.5);return sin((d-k*.42)*60.)*smoothstep(.06,.0,abs(d-k*.42))*(1.-k);}
void main(){float xa=length(w-cameraPosition);vec2 n=texture2D(tN,w.xz*.045+t*vec2(.006,.011)).rg+texture2D(tN,w.xz*.11-t*vec2(.013,.004)).gb-1.;float rr=mua>0.?(vong(w.xz*.9)+vong(w.zx*1.3+3.))*mua*smoothstep(38.,6.,xa):0.;n+=rr*.25;
vec3 mat=normalize(cameraPosition-w);float f=.12+.88*pow(1.-max(mat.y,0.),3.);vec2 u=g.xy/g.w+n*gon*vec2(.35,1.);
vec3 c=sau;if(co>.5){vec3 r=texture2D(tG,u).rgb*.4+texture2D(tG,u+vec2(0.,.008)).rgb*.2+texture2D(tG,u-vec2(0.,.008)).rgb*.2+texture2D(tG,u+vec2(n.x*.05,.02)).rgb*.2;c=mix(sau,r,clamp(f*1.05,0.,1.));}else c=mix(sau,suong,f*.6)+suong*max(0.,n.x)*.5;
c=mix(suong,c,exp(-pow(xa*day,2.)));gl_FragColor=vec4(c,1.);
//ra
}`;
const _p = new T.Plane(), _pv = new T.Vector4(), _q = new T.Vector4(), _n = V(0, 1, 0);
export class Nuoc {
  constructor(sc, { sau = '#05060c', suong = '#0a0c16', day = .012, gon = .035, mua = 0 } = {}) {
    this.rt = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType }); this.cam = new T.PerspectiveCamera(); this.sc = sc; const N = anh('nhieu', false);
    this.m = new T.Mesh(new T.PlaneGeometry(500, 500).rotateX(-PI / 2), vat(VS_NUOC, FS_NUOC, { tG: { value: this.rt.texture }, tN: { value: N }, mG: { value: new T.Matrix4() }, co: { value: 0 }, gon: { value: gon }, mua: { value: mua }, sau: { value: new T.Color(sau) }, suong: { value: new T.Color(suong) }, day: { value: day } }));
    this.m.position.y = Y0; this.m.frustumCulled = false; sc.add(this.m); this.W = 0;
  }
  soi(r, cam, w, h) {
    const U = this.m.material.uniforms; if (!w) { U.co.value = 0; return; }
    if (this.W != w || this.H != h) { this.rt.setSize(w, h); this.W = w; this.H = h; } U.co.value = 1;
    const c = this.cam; cam.updateMatrixWorld(); c.matrixAutoUpdate = false;
    // lật máy qua mặt nước
    const L = new T.Matrix4().set(1, 0, 0, 0, 0, -1, 0, 2 * Y0, 0, 0, 1, 0, 0, 0, 0, 1);
    c.matrix.multiplyMatrices(L, cam.matrixWorld).multiply(new T.Matrix4().makeScale(1, -1, 1)); c.matrixWorld.copy(c.matrix); c.matrixWorldInverse.copy(c.matrixWorld).invert();
    // khung hình lật dọc theo, giữ cả phần lệch khung
    c.projectionMatrix.copy(cam.projectionMatrix); c.projectionMatrix.elements[9] *= -1; c.projectionMatrixInverse.copy(c.projectionMatrix).invert(); c.near = cam.near; c.far = cam.far;
    U.mG.value.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(c.projectionMatrix).multiply(c.matrixWorldInverse);
    // cắt mọi thứ dưới nước
    _p.setFromNormalAndCoplanarPoint(_n, V(0, Y0, 0)).applyMatrix4(c.matrixWorldInverse); _pv.set(_p.normal.x, _p.normal.y, _p.normal.z, _p.constant); const P = c.projectionMatrix.elements;
    _q.set((Math.sign(_pv.x) + P[8]) / P[0], (Math.sign(_pv.y) + P[9]) / P[5], -1, (1 + P[10]) / P[14]); _pv.multiplyScalar(2 / _pv.dot(_q)); P[2] = _pv.x; P[6] = _pv.y; P[10] = _pv.z + 1; P[14] = _pv.w;
    this.m.visible = false; const cu = r.getRenderTarget(), tu = c.matrixWorldAutoUpdate; c.matrixWorldAutoUpdate = false; r.setScissorTest(false); r.setRenderTarget(this.rt); r.clear(); r.render(this.sc, c); r.setRenderTarget(cu); c.matrixWorldAutoUpdate = tu; this.m.visible = true;
  }
}

/* toà nhà: khối hộp nhân bản, cửa sổ sáng tối vẽ bằng công thức theo toạ độ thật */
const VS_NHA = 'attribute vec4 hat;uniform float troi,dai;varying vec3 w,n;varying vec4 h;void main(){vec4 q=instanceMatrix*vec4(position,1.);if(dai>0.){float z=instanceMatrix[3].z;q.z+=mod(z+troi,dai)-dai-z;}vec4 p=modelMatrix*q;w=(instanceMatrix*vec4(position,1.)).xyz;n=normalize(mat3(instanceMatrix)*normal);h=hat;gl_Position=projectionMatrix*viewMatrix*p;vW=p.xyz;}'.replace('varying vec4 h;', 'varying vec4 h;varying vec3 vW;');
const FS_NHA = `uniform float t,day,sang,do_;uniform vec3 suong,am,lanh,vien;varying vec3 w,n,vW;varying vec4 h;
float b(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){vec3 N=abs(n);vec2 u=N.y>.5?vec2(0.):(N.x>N.z?w.zy:w.xy);vec2 o=u*vec2(1.15,.85)*(.7+h.x*.6)+h.xy*31.;vec2 id=floor(o),f=fract(o);float xa=length(vW-cameraPosition);
float nen=.5+.5*b(floor(u*vec2(.4,3.)));vec3 c=mix(vec3(.010,.013,.024),vec3(.026,.030,.050),nen)*(N.x>N.z?1.:.7);
if(N.y<.5){float mo=smoothstep(.0,.02,abs(dFdx(o.x))+abs(dFdy(o.y)));float e=.04+mo*.05;float cua=smoothstep(.16,.16+e,f.x)*smoothstep(.84,.84-e,f.x)*smoothstep(.24,.24+e,f.y)*smoothstep(.80,.80-e,f.y);float r=b(id+floor(h.z*90.)),bat=step(1.-do_*(.5+h.y),r);bat*=.65+.35*b(id+7.);bat*=1.-step(.985,r)*step(.5,fract(t*2.+r*40.));vec3 m=mix(lanh,am,step(.42,b(id*1.7+h.z)));c+=m*cua*bat*sang*(.5+.5*f.y);c+=vec3(.012,.016,.03)*cua;
float me=smoothstep(.10,.0,abs(u.y-h.w));c+=vien*me*step(.6,h.z)*1.4;}
c=mix(suong,c,exp(-pow(xa*day,2.)));gl_FragColor=vec4(c,1.);
//ra
}`;
/** L: danh sách [x, z, rộng, cao, sâu, chân] */
export function nha(L, { suong = '#0a0c16', day = .014, sang = 1, do_ = .32, am = '#ff9a7a', lanh = '#7fa8ff', vien = '#ff2846', dai = 0, seed = 5 } = {}) {
  const g = new T.BoxGeometry(1, 1, 1).translate(0, .5, 0), n = L.length, r = ngau(seed), h = new Float32Array(n * 4), C = x => ({ value: new T.Color(x) });
  const m = new T.InstancedMesh(g, vat(VS_NHA, FS_NHA, { suong: C(suong), am: C(am), lanh: C(lanh), vien: C(vien), day: { value: day }, sang: { value: sang }, do_: { value: do_ }, troi: { value: 0 }, dai: { value: dai } }), n), M = new T.Matrix4();
  L.forEach(([x, z, w, c, d, y = Y0], i) => { M.makeScale(w, c, d).setPosition(x, y, z); m.setMatrixAt(i, M); h.set([r(), r(), r(), y + c - .12], i * 4); }); g.setAttribute('hat', new T.InstancedBufferAttribute(h, 4)); m.frustumCulled = false; return m;
}

/* mưa: vạch dài rơi trong một khối hộp chạy theo máy */
export function mua(n, { rong = 26, cao = 22, mau = '#9fb6e6', mo = .3, dai = .75, nhanh = 21 } = {}) {
  const p = new Float32Array(n * 6), k = new Float32Array(n * 2), r = ngau(77); for (let i = 0; i < n; i++) { const a = [r(), r(), r()]; for (const j of [0, 1]) { p.set(a, (i * 2 + j) * 3); k[i * 2 + j] = j; } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('k', new T.BufferAttribute(k, 1));
  const m = new T.LineSegments(g, vat('uniform float t;uniform vec3 co;uniform vec2 v;attribute float k;varying float a;void main(){vec3 p=position;p.y-=t*v.y/co.y*(.8+.4*fract(p.x*17.));vec3 q=fract(p-cameraPosition/co)-.5;vec3 w=cameraPosition+q*co;w.y+=k*v.x;w.x+=k*.05;a=(1.-k)*smoothstep(.5,.3,length(q.xz))*step(-4.7,w.y);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}', 'uniform vec3 m;uniform float mo;varying float a;void main(){gl_FragColor=vec4(m*a*mo,1.);\n//ra\n}', { co: { value: V(rong, cao, rong) }, v: { value: new T.Vector2(dai, nhanh) }, m: { value: new T.Color(mau) }, mo: { value: mo } }, CONG)); m.frustumCulled = false; m.userData.mua = 1; return m;
}

/* bụi sáng lơ lửng trong một hộp */
export function buiSang(n, hopCo, tam, mau, co = .06, { len = .15 } = {}) {
  const p = new Float32Array(n * 3), s = new Float32Array(n), r = ngau(n + 3); for (let i = 0; i < n; i++) { p.set([r(), r(), r()], i * 3); s[i] = r(); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('s', new T.BufferAttribute(s, 1));
  const m = new T.Points(g, vat('uniform float t,co,len;uniform vec3 H,O;attribute float s;varying float a;void main(){vec3 q=fract(position+vec3(sin(t*.11+s*20.)*.03,t*len*.1*(.4+s),cos(t*.09+s*30.)*.03))-.5;vec4 v=modelViewMatrix*vec4(O+q*H,1.);a=(.35+.65*sin(t*(.6+s)+s*40.)*sin(t*(.6+s)+s*40.))*smoothstep(.5,.38,abs(q.y));gl_PointSize=clamp(co*(.5+s)*900./-v.z,1.,26.);gl_Position=projectionMatrix*v;}', 'uniform vec3 m;varying float a;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(m*a*pow(max(0.,1.-d*2.),2.),1.);\n//ra\n}', { co: { value: co }, len: { value: len }, H: { value: V(...hopCo) }, O: { value: V(...tam) }, m: { value: new T.Color(mau) } }, CONG)); m.frustumCulled = false; return m;
}

/* trời: hai màu chuyển dọc, mây loang */
export const troi = (duoi, tren, may = .5, mauMay = '#2a1220') => { const m = new T.Mesh(new T.SphereGeometry(240, 24, 16), vat('varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww;}', `uniform vec3 a,b,c;uniform float t,k;uniform sampler2D n;varying vec3 d;void main(){vec3 v=normalize(d);float h=max(v.y,0.);vec3 m=mix(a,b,pow(h,.55));vec2 u=v.xz/(h+.22);float f=texture2D(n,u*.09+t*.0012).r*.6+texture2D(n,u*.21-t*.002).g*.4;m=mix(m,c,smoothstep(.45,.8,f)*k*smoothstep(0.,.25,h));gl_FragColor=vec4(m,1.);\n//ra\n}`, { a: { value: new T.Color(duoi) }, b: { value: new T.Color(tren) }, c: { value: new T.Color(mauMay) }, k: { value: may }, n: { value: anh('nhieu', false) } }, { side: T.BackSide, depthWrite: false })); m.renderOrder = -5; m.frustumCulled = false; return m; };
export const trang = (co, sang = 1) => { const m = tamAnh(anh('trang'), co, co, { transparent: true, fog: false, depthWrite: false, color: new T.Color(sang, sang, sang) }); m.renderOrder = -4; return m; };
export { T };
