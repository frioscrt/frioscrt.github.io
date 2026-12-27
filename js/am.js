// Tiếng: vặn nấc, khoá bật, lao qua lỗ khoá, mưa nhẹ. Chỉ có tiếng sau lần chạm đầu.
const T = { nac: 'mechanical-ratchet-heavy', khoa: 'mechanical-lock-heavy', lao: 'whoosh-medium-medium', ve: 'reverse-whoosh-short-strong', dang: 'riser-1s-strong', toi: 'shimmer-short-soft', nhe: 'foley-card-touch' };
let c, ra, mua, B = {}, bat = true; try { bat = localStorage.getItem('sanh-tieng') != '0'; } catch { }
export const dangBat = () => bat;
export function danh() {
  if (c) { if (c.state == 'suspended' && bat) c.resume(); return; } const A = window.AudioContext || window.webkitAudioContext; if (!A) return; c = new A(); ra = c.createGain(); ra.gain.value = bat ? .7 : 0; const nen = c.createDynamicsCompressor(); ra.connect(nen); nen.connect(c.destination);
  for (const k in T) fetch('am/' + T[k] + '.mp3').then(r => r.arrayBuffer()).then(b => c.decodeAudioData(b)).then(b => { B[k] = b; }).catch(() => { });
  const n = c.sampleRate * 3, b = c.createBuffer(2, n, c.sampleRate); for (const h of [0, 1]) { const d = b.getChannelData(h); let y = 0; for (let i = 0; i < n; i++) { y = y * .86 + (Math.random() * 2 - 1) * .14; d[i] = y * Math.min(1, i / 4000, (n - i) / 4000) + (Math.random() < .0006 ? (Math.random() - .5) * .5 : 0); } }
  const s = c.createBufferSource(); s.buffer = b; s.loop = true; const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 2600; f.Q.value = .4; mua = c.createGain(); mua.gain.value = .14; s.connect(f); f.connect(mua); mua.connect(ra); s.start();
}
export function keu(k, to = 1, cao = 1, tre = 0) { if (!c || !B[k] || !bat) return; const s = c.createBufferSource(), g = c.createGain(); s.buffer = B[k]; s.playbackRate.value = cao; g.gain.value = to; s.connect(g); g.connect(ra); s.start(c.currentTime + tre); }
export function muaTo(v) { if (mua) mua.gain.setTargetAtTime(v, c.currentTime, .5); }
export function doiTieng() { bat = !bat; try { localStorage.setItem('sanh-tieng', bat ? '1' : '0'); } catch { } danh(); if (ra) ra.gain.setTargetAtTime(bat ? .7 : 0, c.currentTime, .05); return bat; }
export function im(k) { if (c) k ? c.suspend() : bat && c.resume(); }
