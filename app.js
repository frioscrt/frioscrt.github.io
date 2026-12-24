'use strict';
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const el = (h) => { const t = document.createElement('template'); t.innerHTML = h.trim(); return t.content.firstElementChild; };
  const KENH = [['pa', 'A', 1096], ['dc', 'R', 1070], ['ac', 'T', 708], ['hd', 'O', 1180], ['vs', 'S', 748]];
  const N = THU_TU.length, SO = KENH.length;
  const it = matchMedia('(prefers-reduced-motion: reduce)');
  const doc = matchMedia('(max-aspect-ratio: 9/10)');
  const san = $('#san'), may = $('#may'), khe = $('#khe'), tia = $('#tia'), noi = $('#noi'), ban = $('.ban'), dau = $('#dau'), nutQuay = $('#quay'), moi = $('#moi');
  const vong = (x) => ((x % N) + N) % N;
  const chuSvg = (c, w, cls) => c === 'S' ? `<img class="${cls}" src="anh/nen/chu-s.webp" alt="">` : `<svg class="${cls}" viewBox="0 0 ${w} ${c === 'O' ? 760 : 1000}" aria-hidden="true"><use href="#chu${c}"/></svg>`;

  /* ---------- dựng năm dải ---------- */
  const DAI = KENH.map(([k, c, w], i) => {
    const d = el(`<div class="dai" data-k="${k}" style="--i:${i};--h:${i % 2 ? -1 : 1};--xa:${Math.abs(i - 2)}"><div class="troi">${i < 2 ? '<img class="trang" src="anh/vong/trang.webp" alt="" width="1500" height="1500">' : ''}</div>${chuSvg(c, w, 'chu')}<div class="o"></div></div>`);
    const o = $('.o', d), khung = [];
    THU_TU.forEach((id, j) => {
      let h;
      if (NHAN_VAT[id]) {
        const m = MAT[k][id], st = `--ex:${m[0]};--ey:${m[1]};--k:${m[2]};--tl:${m[3].toFixed(4)}`, src = `anh/${i > 1 ? 'dan' : 'quay'}/${k}-${id}.webp`, vai = NHAN_VAT[id].vai[i];
        const im = `<img class="nv" data-src="${src}" alt="" style="${st}">`;
        h = im + `<div class="vai">${k === 'dc' ? `<div class="so">${vai.split(', ').map((x) => { const [t, s] = x.split(' '); return `<span><b>${s}</b>${t}</span>`; }).join('')}</div>` : vai}</div>`;
      } else {
        h = id === 'mo'
          ? `<img class="lat cao" data-src="anh/vong/mo-${k}-cao.webp" alt=""><img class="lat rong" data-src="anh/vong/mo-${k}-rong.webp" alt=""><div class="bia"></div>${chuSvg(c, w, 'chu')}<div class="ten">${VU_TRU[k].ten}</div>`
          : `<img class="manh ngang" style="object-position:50% ${{ pa: 34, dc: 40, ac: 14, hd: 11, vs: 6 }[id]}%" data-src="anh/vong/${id}-ngang.webp" alt=""><img class="manh doc" data-src="anh/vong/${id}-doc.webp" alt="">`;
      }
      const f = el(`<div class="khung${id === 'mo' ? ' mo' : ''}">${h}</div>`); o.append(f); khung.push(f);
    });
    $('#dai').append(d);
    return { d, o, khung, p: 0, v: 0, hien: new Set(), huong: i % 2 ? -1 : 1, bam: [16, 12.5, 10.2, 8.6, 7.4][i] };
  });

  const TRANG = [...document.querySelectorAll('.trang')];

  /* ---------- tải hình: gần chỗ đang đứng thì tải trước ---------- */
  const xong = new Map();
  const taiChang = (j) => {
    j = vong(j);
    if (xong.has(j)) return xong.get(j);
    const ims = DAI.flatMap((r) => [...r.khung[j].querySelectorAll('img[data-src]')]).filter((m) => !m.matches(doc.matches ? '.ngang,.cao' : '.doc,.rong'));
    const p = Promise.all(ims.map((m) => { if (!m.src) m.src = m.dataset.src; return m.decode().catch(() => {}); }));
    xong.set(j, p); return p;
  };
  doc.addEventListener('change', () => { xong.clear(); taiChang(Math.round(T)); taiHet(); });
  const taiHet = async () => { const g = Math.round(T); for (let d = 1; d <= N / 2; d++) { await taiChang(g + d); await taiChang(g - d); } };

  /* ---------- chuyển động ---------- */
  let T = 0, p = 0, neo = 0, luc = 0, keo = null, quayMay = null, dung = 0, truoc = 0, chay = 0;
  const nhip = (t) => {
    const dt = Math.min((t - truoc) / 1000 || .016, .05); truoc = t;
    if (quayMay) {
      let het = true;
      DAI.forEach((r, i) => {
        const x = Math.max(0, Math.min((t - quayMay.t0) / quayMay.dai[i], 1)), e = 1 - Math.pow(1 - x, 3.4), nay = x < 1 ? Math.sin(Math.max(0, x - .82) / .18 * Math.PI) * .045 : 0;
        const moi = quayMay.tu[i] + (quayMay.toi - quayMay.tu[i]) * e + nay * quayMay.dau;
        r.v = (moi - r.p) / dt; r.p = moi; if (x < 1) het = false; else if (!r.cham) { r.cham = 1; nayChu(r); }
      });
      if (het) { T = p = neo = quayMay.toi; DAI.forEach((r) => { r.p = T; r.v = 0; }); const x = quayMay.xong; quayMay = null; if (x) x(); }
    } else {
      if (!keo && t - luc > 120 && T !== neo) {
        const d = T - neo; neo += Math.abs(d) < .12 ? 0 : Math.sign(d) * Math.max(1, Math.round(Math.abs(d))); T = neo;
      }
      p += (T - p) * (1 - Math.exp(-dt * (keo ? 26 : 11)));
      DAI.forEach((r, i) => { const c = r.p; r.p = keo && keo.i === i ? T : r.p + (p - r.p) * (1 - Math.exp(-dt * r.bam * (keo ? 1.25 : 1))); if (Math.abs(T - r.p) < .0008 && !keo) r.p = T; r.v = (r.p - c) / dt; });
    }
    ve();
    const yen = !quayMay && !keo && T === neo && DAI.every((r) => r.p === T);
    if (yen) { if (dung !== 1) { dung = 1; toiNoi(); } chay = 0; return; }
    if (dung) { dung = 0; san.classList.add('lan'); }
    requestAnimationFrame(nhip);
  };
  const day = () => { if (!chay) { chay = 1; truoc = performance.now(); requestAnimationFrame(nhip); } };

  const ve = () => {
    const d = doc.matches; let vmax = 0;
    DAI.forEach((r, i) => {
      const g = Math.floor(r.p), moi = new Set([vong(g), vong(g + 1)]), a = r.p - g;
      r.hien.forEach((j) => { if (!moi.has(j)) { r.khung[j].classList.remove('hien'); r.hien.delete(j); } });
      [[g, -a], [g + 1, 1 - a]].forEach(([j, x]) => {
        j = vong(j); const f = r.khung[j];
        if (Math.abs(x) >= .9995) { f.classList.remove('hien'); r.hien.delete(j); return; }
        const s = (x * r.huong * 100).toFixed(3) + '%';
        f.style.transform = d ? `translate3d(${s},0,0)` : `translate3d(0,${s},0)`;
        if (!r.hien.has(j)) { r.hien.add(j); f.classList.add('hien'); }
      });
      const v = Math.abs(r.v); vmax = Math.max(vmax, v); const k = 1 + Math.min(v * .018, .22);
      r.o.style.transform = v > .05 ? (d ? `scaleX(${k.toFixed(3)})` : `scaleY(${k.toFixed(3)})`) : '';
      r.d.style.setProperty('--bong', Math.min(.22 + v * .3, 1).toFixed(2));
    });
    const q = Math.min(vmax / 2.6, 1);
    khe.style.setProperty('--mo', (.2 + q * .8).toFixed(3)); khe.style.setProperty('--sang', q.toFixed(3));
    TRANG.forEach((m) => { m.style.transform = `rotate(${(p * 9).toFixed(2)}deg) scale(${(1 + q * .05).toFixed(3)})`; });
  };

  const nayChu = (r) => { if (it.matches) return; r.d.querySelector(':scope>.chu').animate([{ translate: '0 -10px' }, { translate: '0 4px', offset: .5 }, { translate: '0 0' }], { duration: 320, easing: 'ease-out' }); };

  /* ---------- phòng: năm dải tách ra, phía sau là thế giới đó ---------- */
  let phong = null, vuaXem = 'clevia', henTai = 0;
  const lienKet = (id, phu) => VU_TRU[id].nut.map((n, i) => `<a class="nut${i || phu ? ' vien' : ''}" href="${n[1]}" target="_blank" rel="noopener">${n[0]}</a>`).join('');
  const datNoi = (h, cls) => { noi.className = 'noi ' + (cls ?? (phong && VU_TRU[phong.id] ? 'w-' + phong.id : '')); noi.innerHTML = h; };
  const A = { $, el, it, doc, thanh: noi, noi: datNoi, link: lienKet, nut: (id) => `<div class="nut-hang">${lienKet(id)}</div>`, nguoi: () => vuaXem };
  const sanHinh = {}, taiPhong = (id) => sanHinh[id] ??= Promise.all((HINH_PHONG[id]?.() || []).map((u) => { const m = new Image(); m.src = u; return m.decode().catch(() => {}); }));
  const moPhong = async (id) => {
    if (phong || quayMay || keo || dung !== 1 || !PHONG[id]) return;
    const goc = el(`<section class="phong" data-p="${id}" tabindex="-1" aria-label="${VU_TRU[id] ? 'Bên trong ' + VU_TRU[id].ten : 'Giới thiệu'}"></section>`), ph = phong = { id, goc, dong: 0 };
    moi.classList.add('cho'); await Promise.race([taiPhong(id), new Promise((r) => setTimeout(r, 1800))]); if (phong !== ph) return;
    may.prepend(goc); ph.may = PHONG[id](goc, A); moi.classList.remove('hien', 'cho');
    if (!it.matches) khe.querySelectorAll('i').forEach((i) => i.animate([{ scale: 1, opacity: 0 }, { scale: doc.matches ? '1 1.6' : '1.6 1', opacity: 1, offset: .3 }, { scale: doc.matches ? '1 .2' : '.2 1', opacity: 0 }], { duration: 520, easing: 'ease-out' }));
    goc.offsetWidth; san.dataset.p = id; nutQuay.textContent = 'Đóng'; nutQuay.setAttribute('aria-label', 'Đóng, về lại năm dải');
    ph.may.vao(); goc.focus({ preventScroll: true });
  };
  const dongPhong = () => {
    if (!phong || phong.dong || !phong.may) return; const ph = phong; ph.dong = 1; ph.may.dong(); delete san.dataset.p;
    nutQuay.textContent = 'Quay'; nutQuay.removeAttribute('aria-label'); phong = null; toiNoi(); phong = ph; san.focus({ preventScroll: true });
    setTimeout(() => { ph.goc.remove(); phong = null; }, it.matches ? 30 : 960);
  };

  /* ---------- lúc cả năm dải khớp ---------- */
  const toiNoi = () => {
    const id = THU_TU[vong(Math.round(T))], nv = NHAN_VAT[id], vt = VU_TRU[id];
    san.classList.remove('lan'); DAI.forEach((r) => r.d.style.setProperty('--bong', '0'));
    san.dataset.m = vt ? id : nv ? 'nv' : 'mo';
    if (nv) { san.style.setProperty('--b', nv.mau); san.style.setProperty('--c', '#1d0d14'); } else { san.style.removeProperty('--b'); san.style.removeProperty('--c'); }
    ban.classList.toggle('tranh', !!vt); ban.classList.toggle('mo', id === 'mo');
    if (nv) vuaXem = id; const cls = vt ? 'w-' + id : '';
    moi.classList.toggle('hien', !!vt); if (vt) { moi.textContent = vt.moi; clearTimeout(henTai); henTai = setTimeout(() => taiPhong(id), 350); }
    if (nv) datNoi(`<h2>${nv.ten}</h2><p class="cau">“${nv.cau}”</p>`, cls);
    else if (vt) datNoi(`<h2>${vt.ten}</h2><p>${vt.loi}</p><div class="nut-hang">${lienKet(id)}${vt.them ? `<small>${vt.them}</small>` : ''}</div>`, cls);
    else datNoi('<h2>Chao xìn, tui là Clair.</h2><p>Tui thả tám đứa nhân vật vào năm vũ trụ. Lướt đi, không có đáy đâu.</p><div class="nut-hang"><button type="button" class="nut" data-phong="mo">Trong này có gì</button></div>', '');
    [...dau.children].forEach((b) => b.setAttribute('aria-pressed', b.dataset.id === id));
    if (!it.matches) {
      noi.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 260, easing: 'ease-out' });
      if (nv) { const d = doc.matches; tia.animate(d ? [{ transform: 'translateY(-110%)', opacity: 1 }, { transform: 'translateY(300%)', opacity: 1 }] : [{ transform: 'translateX(-110%)', opacity: 1 }, { transform: 'translateX(330%)', opacity: 1 }], { duration: 520, easing: 'cubic-bezier(.4,0,.3,1)' }); }
    }
    taiChang(T + 1); taiChang(T - 1); taiChang(T + 2);
  };

  /* ---------- điều khiển ---------- */
  const toi = (n) => { if (quayMay || phong) return; T = neo = neo + n; luc = 0; day(); };
  const toiId = (id) => { const a = THU_TU.indexOf(id); let d = vong(a - neo); if (d > N / 2) d -= N; if (d) toi(d); };
  const batQuay = () => {
    if (quayMay || phong) return;
    const ung = THU_TU.map((id, j) => j).filter((j) => NHAN_VAT[THU_TU[j]] && vong(j - neo) >= 3 && xong.has(j));
    const j = ung.length ? ung[Math.floor(Math.random() * ung.length)] : vong(neo + 1), xa = vong(j - neo) || N;
    if (it.matches) return toi(xa);
    DAI.forEach((r) => { r.cham = 0; });
    quayMay = { t0: performance.now(), tu: DAI.map((r) => r.p), toi: neo + xa, dau: 1, dai: DAI.map((r, i) => 1150 + xa * 45 + i * 270) }; day();
  };
  san.addEventListener('wheel', (e) => {
    if (phong) { if (phong.may?.lan) { e.preventDefault(); phong.may.lan(e); } return; }
    e.preventDefault(); if (quayMay) return;
    const dy = (e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? innerHeight : 1) * (Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX);
    T = Math.max(p - 2.6, Math.min(p + 2.6, T + Math.max(-240, Math.min(240, dy)) / 620)); luc = performance.now(); day();
  }, { passive: false });
  /* keo: dai nao duoi ngon tay thi di theo ngon tay, may dai kia chay nguoc lai */
  const dinh = (e) => { const b = may.getBoundingClientRect(); return Math.min(4, Math.max(0, Math.floor((doc.matches ? (e.clientY - b.top) / b.height : (e.clientX - b.left) / b.width) * 5))); };
  may.addEventListener('pointerdown', (e) => {
    if (phong || keo || quayMay || (e.pointerType === 'mouse' && e.button)) return;
    keo = { id: e.pointerId, i: -1, d: dinh(e), x: e.clientX, y: e.clientY, T: p, truc: 0, v: 0, t: e.timeStamp, lT: p, xa: 0 };
    try { may.setPointerCapture(e.pointerId); } catch (_) {}
  });
  may.addEventListener('pointermove', (e) => {
    if (!keo || e.pointerId !== keo.id) return;
    const dx = keo.x - e.clientX, dy = keo.y - e.clientY; keo.xa = Math.max(keo.xa, Math.hypot(dx, dy));
    if (!keo.truc) { if (keo.xa < 7) return; keo.truc = Math.abs(dx) > Math.abs(dy) ? 1 : 2; keo.x = e.clientX; keo.y = e.clientY; keo.T = DAI[keo.d].p; may.classList.add('keo'); return; }
    const h = DAI[keo.d].huong, W = may.clientWidth, H = may.clientHeight;
    if (doc.matches) { if (keo.truc === 1) { keo.i = keo.d; T = keo.T + dx * h / W; } else T = keo.T + dy / (H * .46); }
    else if (keo.truc === 2) { keo.i = keo.d; T = keo.T + dy * h / H; } else T = keo.T + dx / (W * .4);
    const dt = Math.max(e.timeStamp - keo.t, 1); keo.v = keo.v * .55 + ((T - keo.lT) / dt) * .45; keo.t = e.timeStamp; keo.lT = T; day();
  });
  const tha = (e) => {
    if (!keo || e.pointerId !== keo.id) return; const k = keo; keo = null; may.classList.remove('keo');
    if (!k.truc) { if (e.type === 'pointerup') cham(k.d); day(); return; }
    const v = e.timeStamp - k.t > 90 ? 0 : k.v; T += Math.max(-3.2, Math.min(3.2, v * 300)); luc = 0; day();
  };
  const cham = (i) => { const id = THU_TU[vong(neo)]; if (VU_TRU[id]) moPhong(id); else toiId(KENH[i][0]); };
  moi.addEventListener('pointerdown', (e) => e.stopPropagation()); moi.addEventListener('click', () => moPhong(THU_TU[vong(neo)]));
  noi.addEventListener('click', (e) => { const b = e.target.closest('[data-phong]'); if (b) moPhong(b.dataset.phong); });
  may.addEventListener('pointerup', tha); may.addEventListener('pointercancel', tha);
  addEventListener('keydown', (e) => {
    if (phong) { if (e.key === 'Escape') dongPhong(); else phong.may?.phim(e); return; }
    if (e.target.closest('a,button') && (e.key === ' ' || e.key === 'Enter')) return;
    const n = { ArrowDown: 1, PageDown: 1, ArrowRight: 1, ' ': 1, ArrowUp: -1, PageUp: -1, ArrowLeft: -1 }[e.key]; if (n) { e.preventDefault(); toi(n); }
  });
  nutQuay.addEventListener('click', () => (phong ? dongPhong() : batQuay()));
  /* dung yen lau o man dau thi may dai nhuc nhich mot cai cho biet la luot duoc */
  let nhac = 0; const hen = setInterval(() => { if (nhac++ > 3 || it.matches) return clearInterval(hen); if (dung === 1 && neo === 0 && !document.hidden && !phong) { T = .09; luc = performance.now() + 160; day(); } else if (neo !== 0) clearInterval(hen); }, 5200);
  if (matchMedia('(hover: hover)').matches && !it.matches) may.addEventListener('pointermove', (e) => { const b = may.getBoundingClientRect(); may.style.setProperty('--cx', ((e.clientX - b.left) / b.width * 2 - 1).toFixed(3)); may.style.setProperty('--cy', ((e.clientY - b.top) / b.height * 2 - 1).toFixed(3)); });
  Object.entries(NHAN_VAT).forEach(([id, n]) => { const b = el(`<button type="button" data-id="${id}" aria-label="${n.ten}" aria-pressed="false" style="--m:${n.mau};background-image:url(anh/dau/${id}.webp)"></button>`); b.onclick = () => toiId(id); dau.append(b); });
  addEventListener('resize', () => ve());

  const q = new URLSearchParams(location.search).get('toi'); if (q && THU_TU.includes(q)) { neo = T = p = THU_TU.indexOf(q); DAI.forEach((r) => { r.p = T; }); }
  const moMan = () => {
    if (it.matches || neo !== 0 || q || new URLSearchParams(location.search).has('dung')) { ve(); dung = 1; toiNoi(); return; }
    DAI.forEach((r, i) => { r.p = -1; r.cham = 0; r.khung[N - 1].style.opacity = 0; });
    quayMay = { t0: performance.now() + 260, tu: DAI.map(() => -1), toi: 0, dau: 1, dai: [700, 860, 1040, 1240, 1480], xong: () => { DAI.forEach((r) => { r.khung[N - 1].style.opacity = ''; }); may.animate([{ filter: 'brightness(1.9)' }, { filter: 'brightness(1)' }], { duration: 520, easing: 'ease-out' }); } }; day();
  };
  taiChang(T).then(() => { document.documentElement.classList.add('san-sang'); moMan(); taiHet(); });
  window.MAY = { moPhong, dongPhong, get phong() { return phong; }, toi, toiId, batQuay, get T() { return T; }, dat(x) { T = neo = Math.round(x); p = x; DAI.forEach((r, i) => { r.p = x + [0, .03, .06, .09, .12][i] * (x % 1 ? 1 : 0); r.v = x % 1 ? 2 : 0; }); ve(); } };
})();
