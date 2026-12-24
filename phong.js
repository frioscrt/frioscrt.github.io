'use strict';
/* Năm căn phòng nằm sau năm bức tranh lớn, thêm một phòng giới thiệu.
   PHONG.<mã>(goc, A) dựng hình vào goc rồi trả về { vao, phim, lan, dong }:
   vao khi năm dải bắt đầu tách, phim khi gõ phím, lan khi lăn chuột, dong khi đóng. */
const PHONG = {}, HINH_PHONG = {};
const lapHinh = (fn) => { let bat = 1, t0 = performance.now(); const f = (t) => { if (!bat) return; const dt = Math.min((t - t0) / 1000, .05); t0 = t; fn(dt, t); requestAnimationFrame(f); }; requestAnimationFrame(f); return () => { bat = 0; }; };
const em = (x) => x * x * (3 - 2 * x), kep = (a, x, b) => Math.max(a, Math.min(b, x));

/* ===== Deadly Card: 19 lá xoay quanh trăng máu ===== */
const BAI = [
  ['clevia', 'Clevia', 640, 360, 300, 2740, 'Unlock'], ['gerald', 'Gerald', 740, 160, 500, 1710, 'The Shadow'], ['luke', 'Luke', 620, 240, 405, 1900, 'Anomaly Sense'],
  ['vesper', 'Vesper', 900, 200, 415, 1880, 'Encore'], ['leon', 'Leon', 900, 280, 310, 2540, 'Chain'], ['mary', 'Mary', 600, 220, 460, 1900, 'Keepsake'],
  ['silas', 'Silas', 680, 180, 490, 2120, 'Gale'], ['sora', 'Sora', 720, 300, 395, 2400, 'Arrest'], ['sylvie', 'Sylvie', 620, 120, 510, 1520, 'Tether'],
  ['lysandra', 'Lysandra', 700, 320, 400, 2300, 'Counterweight'], ['riina', 'Riina', 920, 240, 290, 2650, 'Parasol'], ['dante', 'Dante', 760, 340, 300, 2300, 'Titan'],
  ['noah', 'Noah', 980, 140, 370, 2320, 'Myriad'], ['noid', 'Noid', 640, 280, 460, 1860, 'Twin Bond'], ['selina', 'Selina', 520, 160, 440, 2300, 'Understudy'],
  ['viktor', 'Viktor', 920, 180, 380, 2400, 'Phantom Limb'], ['sol', 'Sol', 700, 260, 430, 2200, 'Dominion'], ['edgar', 'Edgar', 480, 380, 260, 2900, 'Steeped'], ['joel', 'Joel', 760, 220, 380, 2000, 'Blueprint']
];
HINH_PHONG.dc = () => ['anh/vong/trang.webp', 'anh/phong/lung.webp', ...BAI.map((b) => `anh/phong/bai-${b[0]}.webp`)];
PHONG.dc = (goc, A) => {
  const n = BAI.length, buoc = 2 * Math.PI / n;
  goc.innerHTML = `<div class="sanbai"><img class="p-trang" src="anh/vong/trang.webp" alt="" draggable="false">${BAI.map((b, i) => `<div class="la" data-i="${i}"><img src="anh/phong/bai-${b[0]}.webp" alt="Lá ${b[1]}" draggable="false"><img class="lung" src="anh/phong/lung.webp" alt="" draggable="false"></div>`).join('')}</div>`;
  const san = goc.firstElementChild, la = [...goc.querySelectorAll('.la')], trang = goc.querySelector('.p-trang');
  let nghieng = .235, g = 0, muc = 0, mo = A.it.matches ? 1 : 0, vao = 0, keo = null, truoc = -1, R = 800, P = 1500, h = 700, cu = '', lanLuc = 0;
  const khung = () => {
    const w = goc.clientWidth; h = goc.clientHeight; const H = Math.min(h * .66, w * .62 / .7143), W = H * .7143;
    R = W * (w > h ? 2.7 : 2.1); nghieng = w > h ? .235 : .3; P = R * 1.85; san.style.perspective = P + 'px'; san.style.setProperty('--W', W + 'px'); san.style.setProperty('--H', H + 'px'); cu = '';
  };
  const chu = (i) => {
    const b = BAI[i]; truoc = i;
    A.noi(`<h2>${b[1]}</h2><dl class="cs"><div><dt>ATK</dt><dd>${b[2]}</dd></div><div><dt>DEF</dt><dd>${b[3]}</dd></div><div><dt>SPD</dt><dd>${b[4]}</dd></div><div><dt>HP</dt><dd>${b[5]}</dd></div></dl><p class="ky">Kỹ năng ${b[6]}</p>${A.nut('dc')}`);
    la.forEach((l, j) => l.classList.toggle('truoc', j === i));
  };
  const ve = (t) => {
    const r = R * (mo < 1 ? .12 + .88 * (1 - Math.pow(1 - mo, 3)) : 1), xoay = (1 - mo) * (1 - mo) * 7.5;
    const khoa = g.toFixed(4) + mo.toFixed(4); if (khoa !== cu) {
      cu = khoa;
      la.forEach((l, i) => {
        let a = ((i - g - xoay) * buoc) % (2 * Math.PI); if (a > Math.PI) a -= 2 * Math.PI; if (a < -Math.PI) a += 2 * Math.PI;
        const e = em(Math.max(0, 1 - Math.abs(a) / buoc)) * mo, c = Math.cos(a);
        l.style.transform = `translate3d(${(r * Math.sin(a)).toFixed(1)}px,${(-(1 - c) * h * nghieng - e * h * .012).toFixed(1)}px,${(r * (c - 1) + e * R * .16).toFixed(1)}px) rotateY(${a.toFixed(4)}rad)`;
      });
    }
    trang.style.transform = `translate(-50%,-50%) translateZ(${(-R).toFixed(1)}px) rotate(${(t / 900 % 360).toFixed(2)}deg)`;
  };
  const dungLap = lapHinh((dt, t) => {
    if (vao && mo < 1) mo = Math.min(1, mo + dt / 1.7);
    if (!keo) { if (t - lanLuc > 130) muc = Math.round(muc); g += (muc - g) * (1 - Math.exp(-dt * 8)); if (Math.abs(muc - g) < .0004) g = muc; }
    const i = ((Math.round(g) % n) + n) % n; if (vao && i !== truoc && Math.abs(g - Math.round(g)) < .3 && mo > .5) chu(i);
    ve(t);
  });
  goc.addEventListener('pointerdown', (e) => { if (keo) return; keo = { id: e.pointerId, x: e.clientX, g, xa: 0, v: 0, lx: e.clientX, t: e.timeStamp, la: e.target.closest('.la') }; goc.setPointerCapture(e.pointerId); });
  goc.addEventListener('pointermove', (e) => { if (!keo || e.pointerId !== keo.id) return; const dx = e.clientX - keo.x; keo.xa = Math.max(keo.xa, Math.abs(dx)); const m = R * buoc * .95; g = keo.g - dx / m; const d = Math.max(1, e.timeStamp - keo.t); keo.v = keo.v * .6 + (-(e.clientX - keo.lx) / m / d) * .4; keo.lx = e.clientX; keo.t = e.timeStamp; });
  const tha = (e) => {
    if (!keo || e.pointerId !== keo.id) return; const k = keo; keo = null;
    if (k.xa < 7) { if (k.la && e.type === 'pointerup') { let d = (+k.la.dataset.i - Math.round(g)) % n; if (d > n / 2) d -= n; if (d < -n / 2) d += n; muc = Math.round(g) + d; } else muc = Math.round(g); return; }
    muc = Math.round(g + (e.timeStamp - k.t > 90 ? 0 : kep(-6, k.v * 260, 6)));
  };
  goc.addEventListener('pointerup', tha); goc.addEventListener('pointercancel', tha);
  const ro = new ResizeObserver(khung); ro.observe(goc); khung();
  return {
    vao() { vao = 1; const i = BAI.findIndex((b) => b[0] === A.nguoi()); g = muc = i < 0 ? 0 : i; },
    phim(e) { const d = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 }[e.key]; if (d) { e.preventDefault(); muc = Math.round(muc) + d; } },
    lan(e) { muc = kep(g - 5, muc + kep(-240, Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX, 240) / 260, g + 5); lanLuc = performance.now(); },
    dong() { dungLap(); ro.disconnect(); }
  };
};

/* ===== After Curfew: toà B và nhóm chat ===== */
const NHOM = `silas|chào mừng mọi người
silas|nhóm này lập ra vì ba lý do
silas|một, thông báo của ban tự quản
silas|hai, báo cáo tình trạng thang máy
silas|ba, tôi thích nhóm chat
luke|Lý do ba là lý do thật.
silas|tòa không bình luận
sylvie|em mở dịch vụ trong nhóm được không
silas|dịch vụ gì
sylvie|mua đồ dưới căng tin rồi giao lên tận phòng
sylvie|bằng Gale
silas|Gale đang bị tịch thu
sylvie|anh hai tịch thu thì anh hai giao
silas|...
noah|Em đặt một ly trà sữa được không ạ
noid|Mười giờ rồi. Căng tin đóng cửa rồi.
noah|Thế mai
noid|Mai bảy giờ có định hướng.
noah|Mày ngủ đi
noid|Mày ngủ đi.
riina|mấy anh chị ơi
riina|trưởng CLB kiếm đạo có trong nhóm không
luke|Có.
riina|tên em là gì
luke|Riina. Hai chữ i.
riina|ok thề đúng là nhớ thật
riina|anh mạnh nhất CLB có trong nhóm không
leon|Có.
riina|tuần sau em vào CLB
riina|rồi tính
leon|Ừ.
clevia|Em cảm ơn mọi người vì hôm nay ạ.
clevia|Phòng em hôm nay ồn hơn cả năm ngoái cộng lại ạ.
riina|chị khen hay chê đấy
clevia|Chị chưa biết.
silas|thôi mọi người ngủ đi
silas|mai bảy giờ định hướng, ban tự quản phải có mặt từ sáu rưỡi
silas|Leon dậy được không
leon|Ô kê con dê.
silas|...
silas|cậu vừa nói gì
luke|Leon.
luke|Cậu học câu đó ở đâu.
sylvie|anh leon ơi anh bị hack acc hả
noah|Ủa
noid|Ủa.
riina|em chụp màn hình rồi nha
riina|lưu làm bằng chứng
leon|Ngủ.`.split('\n').map((x) => x.split('|'));
/* chỗ đứng trong tranh 1536 x 1024: tâm đầu, cỡ đầu, chỗ cắm bong bóng, bong bóng nằm trên hay dưới */
const CHO_O = { leon: [333, 197, 150, 300, 0], silas: [556, 197, 160, 300, 0], noah: [787, 178, 150, 290, 0], noid: [948, 206, 135, 290, 0], sylvie: [1227, 169, 190, 262, 0], riina: [202, 455, 170, 340, 1], clevia: [596, 540, 260, 372, 1], luke: [914, 459, 270, 318, 1] };
HINH_PHONG.ac = () => ['anh/comic/toab.webp'];
PHONG.ac = (goc, A) => {
  const MO = 35; let i = MO, hen = [], tu = 1;
  goc.innerHTML = `<div class="canhkhung"><div class="canh"><img src="anh/comic/toab.webp" alt="Toà B lúc mười giờ tối: cả đám ngồi ở cửa sổ và bậc thềm" draggable="false">${Object.entries(CHO_O).map(([k, c]) => `<button class="nguoi" type="button" data-ai="${k}" aria-label="Nghe ${NHAN_VAT[k].ten} nói" style="left:${c[0] / 15.36}%;top:${c[1] / 10.24}%;width:${c[2] / 15.36}%"></button>`).join('')}<div class="bong" hidden></div></div></div>
  <div class="chat"><header><b>Tòa B (thang máy hỏng)</b><span>${Object.keys(CHO_O).map((k) => `<img src="anh/dau/${k}.webp" alt="">`).join('')}</span></header><div class="ds" tabindex="0" aria-label="Tin nhắn trong nhóm"><p class="he">Silas đã thêm bạn vào nhóm.</p></div><p class="go"><i></i><span>Bấm vào ai trong tranh, người đó nói.</span></p></div>`;
  const khung = goc.querySelector('.canhkhung'), canh = goc.querySelector('.canh'), bong = goc.querySelector('.bong'), ds = goc.querySelector('.ds'), go = goc.querySelector('.go span'), dang = goc.querySelector('.go');
  let W = 0, H = 0, b = 1, z = 1;
  const may = (x, y, zz) => {
    z = zz; const cw = 1536 * b * z, ch = 1024 * b * z, tx = kep(W - cw, W / 2 - x * b * z, 0), ty = kep(H - ch, H / 2 - y * b * z, 0);
    canh.style.transform = `translate3d(${tx.toFixed(1)}px,${ty.toFixed(1)}px,0) scale(${z})`; canh.style.setProperty('--ng', (1 / z).toFixed(4));
  };
  const xaRa = () => { bong.hidden = true; may(768, 420, 1); };
  const co = () => { W = khung.clientWidth; H = khung.clientHeight; b = Math.max(W / 1536, H / 1024); canh.style.width = 1536 * b + 'px'; canh.style.height = 1024 * b + 'px'; canh.style.transition = 'none'; may(768, 420, 1); canh.offsetWidth; canh.style.transition = ''; };
  const them = (j, moi) => {
    const [ai, loi] = NHOM[j], dau = j === 0 || NHOM[j - 1][0] !== ai;
    const t = A.el(`<button type="button" class="tin${dau ? ' moi-nguoi' : ''}" data-j="${j}" style="--m:${NHAN_VAT[ai].mau}">${dau ? `<img src="anh/dau/${ai}.webp" alt=""><b>${NHAN_VAT[ai].ten}</b>` : ''}<span>${loi}</span></button>`);
    const sat = ds.scrollHeight - ds.scrollTop - ds.clientHeight < 90; ds.append(t);
    if (moi) { if (!A.it.matches) t.animate([{ transform: 'translateY(16px) scale(.96)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 240, easing: 'cubic-bezier(.2,.9,.3,1.2)' }); if (sat) ds.scrollTo({ top: ds.scrollHeight, behavior: A.it.matches ? 'auto' : 'smooth' }); }
    return t;
  };
  const noiLen = (j) => {
    const [ai, loi] = NHOM[j], c = CHO_O[ai];
    bong.hidden = false; bong.className = 'bong ' + (c[4] ? 'tren' : 'duoi'); bong.style.cssText = `left:${c[0] / 15.36}%;top:${c[3] / 10.24}%;--m:${NHAN_VAT[ai].mau}`; bong.innerHTML = `<b>${NHAN_VAT[ai].ten}</b>${loi}`;
    may(c[0], c[1] + (c[4] ? -30 : 60), W > 620 ? 1.42 : 2.15);
    if (!A.it.matches) bong.animate([{ scale: .4, opacity: 0 }, { scale: 1.06, opacity: 1, offset: .7 }, { scale: 1 }], { duration: 280, easing: 'ease-out' });
  };
  const doi = (ms, f) => hen.push(setTimeout(f, ms)), xoaHen = () => { hen.forEach(clearTimeout); hen = []; };
  const tiep = () => {
    if (i >= NHOM.length) { tu = 0; dang.classList.remove('dang'); go.textContent = 'Bấm vào ai trong tranh, người đó nói.'; doi(2600, xaRa); return; }
    const [ai, loi] = NHOM[i]; go.textContent = `${NHAN_VAT[ai].ten} đang nhập`; dang.classList.add('dang');
    doi(520 + Math.min(loi.length, 40) * 16, () => { dang.classList.remove('dang'); go.textContent = 'Bấm vào ai trong tranh, người đó nói.'; them(i, 1); noiLen(i); const cho = 1050 + loi.length * 30; i++; doi(cho, tiep); });
  };
  const lap = {}; let nghi = 0;
  const bam = (ai, j) => {
    xoaHen(); dang.classList.remove('dang'); while (i < NHOM.length && tu) them(i++); tu = 0; go.textContent = 'Bấm vào ai trong tranh, người đó nói.';
    if (j == null) { const m = NHOM.map((x, k) => k).filter((k) => NHOM[k][0] === ai); lap[ai] = ((lap[ai] ?? -1) + 1) % m.length; j = m[lap[ai]]; }
    noiLen(j); const t = ds.querySelector(`[data-j="${j}"]`); ds.querySelectorAll('.sang').forEach((x) => x.classList.remove('sang')); t.classList.add('sang'); ds.scrollTo({ top: t.offsetTop - ds.clientHeight / 2 + 20, behavior: A.it.matches ? 'auto' : 'smooth' });
    clearTimeout(nghi); nghi = setTimeout(xaRa, 5200);
  };
  goc.addEventListener('click', (e) => { const n = e.target.closest('.nguoi'), t = e.target.closest('.tin'); if (n) bam(n.dataset.ai); else if (t) bam(NHOM[+t.dataset.j][0], +t.dataset.j); });
  goc.addEventListener('focusin', (e) => { const n = e.target.closest('.nguoi'); if (n?.matches(':focus-visible')) { const c = CHO_O[n.dataset.ai]; may(c[0], c[1], W > 620 ? 1.42 : 2.15); } });
  for (let j = 0; j < MO; j++) them(j);
  const ro = new ResizeObserver(() => { co(); ds.scrollTop = ds.scrollHeight; }); ro.observe(khung); co(); ds.scrollTop = ds.scrollHeight;
  return { vao() { doi(1300, tiep); }, phim() {}, dong() { xoaHen(); clearTimeout(nghi); ro.disconnect(); } };
};

/* ===== Hội Đồng Phạm: Lysandra đọc tội rồi đá từng vị thần xuống trần ===== */
const TOI = [
  ['leon', 'Ba nghìn năm đã xem tin nhắn khẩn của Ngọc Hoàng. Không trả lời lần nào.', 'Đã xem.'],
  ['silas', 'Tung tin khắp thiên đình rằng Ngọc Hoàng đội tóc giả.', 'Nói thêm một câu thôi: tin đó đúng mà.'],
  ['luke', 'Chửi thề trong đại hội thiên đình bốn nghìn lần. Sau đó chém đôi bàn họp.', 'Cái #@%&amp; gì—'],
  ['riina', 'Ngày Cá tháng Tư, đổi toàn bộ nước thánh thành nước mắm.', 'Cá tháng Tư!'],
  ['noid', 'Trốn họp ba trăm năm. Đổi mật khẩu wifi thiên đình. Mật khẩu là gì?', '...Không nói.'],
  ['noah', 'Tự nguyện sửa cổng trời. Cổng sập.', 'Em tự nguyện mà!'],
  ['sylvie', 'Sòng phẳng.', 'Trước khi đi, xin nhắc: phán quan còn nợ em ba đồng.', 1]
];
/* bảy ngôi sao chổi trong tranh thành phố: chủ nhân, khung hình (trái, trên, ngang, dọc), đầu sao */
const CHOI = [['leon', .1175, .0843, .1645, .2907, .1375, .337], ['silas', .2375, .0218, .197, .3125, .264, .288], ['luke', .3345, 0, .203, .3929, .356, .329], ['riina', .429, 0, .254, .4196, .47, .341], ['noah', .5695, .0159, .1845, .3492, .594, .32], ['noid', .667, .0258, .2195, .379, .697, .333], ['sylvie', .7945, .0337, .1955, .3452, .822, .325]];
HINH_PHONG.hd = () => ['anh/phong/troi.webp', 'anh/dan/lysandra.webp', 'anh/dan/lysandra-da.webp', ...TOI.map((t) => `anh/dan/hd-${t[0]}.webp`), 'anh/phong/pho.webp', ...CHOI.map((c, i) => `anh/phong/choi${i}.webp`)];
PHONG.hd = (goc, A) => {
  goc.innerHTML = `<div class="tang thien"><div class="nen"></div><div class="san-may"></div>${TOI.map((t) => `<img class="than" data-ai="${t[0]}" src="anh/dan/hd-${t[0]}.webp" alt="${NHAN_VAT[t[0]].ten}" draggable="false">`).join('')}
  <svg class="no" viewBox="0 0 200 200" aria-hidden="true"><path d="M100 4l17 52 45-34-18 52 54 2-45 30 41 38-55-7 7 55-37-41-31 45-3-55-52 16 34-43-53-17 53-17L22 40l52 17z" fill="#ffd34d" stroke="#e08a1a" stroke-width="7" stroke-linejoin="round"/></svg>
  <div class="lys"><img class="dung" src="anh/dan/lysandra.webp" alt="Lysandra cầm cáo trạng" draggable="false"><img class="da" src="anh/dan/lysandra-da.webp" alt="" draggable="false"></div>
  <p class="loi cua-lys" aria-live="polite"></p><p class="loi cua-than" aria-live="polite"></p>
  <div class="nut-da"><button type="button" class="n1">Đá xuống trần</button><button type="button" class="n2" hidden>Đá hết luôn</button></div></div>
  <div class="tang pho"><div class="cuon"><div class="toan-canh"><img src="anh/phong/pho.webp" alt="Thành phố ban đêm bên sông" draggable="false">${CHOI.map((c, i) => `<img class="choi" src="anh/phong/choi${i}.webp" alt="" draggable="false" style="left:${c[1] * 100}%;top:${c[2] * 100}%;width:${c[3] * 100}%"><span class="ten-choi" style="left:${c[5] * 100}%;top:${c[6] * 100}%">${NHAN_VAT[c[0]].ten}</span>`).join('')}</div></div><button type="button" class="lai">Xử lại từ đầu</button></div>`;
  const $ = (s) => goc.querySelector(s), than = [...goc.querySelectorAll('.than')], lys = $('.lys'), no = $('.no'), l1 = $('.cua-lys'), l2 = $('.cua-than'), n1 = $('.n1'), n2 = $('.n2'), choi = [...goc.querySelectorAll('.choi')], ten = [...goc.querySelectorAll('.ten-choi')], cuon = $('.cuon');
  let k = 0, ban = 1, hen = [], het = 0, song = 1;
  const doi = (ms) => new Promise((r) => hen.push(setTimeout(r, ms)));
  const xep = () => { /* vị trí từng vị: đang bị xử, hay còn xếp hàng */
    const w = goc.clientWidth, h = goc.clientHeight, ngang = w > h, sanY = ngang ? h * .87 : h * .84, H = ngang ? h * .56 : Math.min(h * .37, w * .72);
    goc.style.setProperty('--H', H + 'px'); goc.style.setProperty('--san', h - sanY + 'px');
    const cuoi = than[than.length - 1], buoc = Math.min(w * .042, 66, (w * .245 - H * .3 * (cuoi.naturalWidth / cuoi.naturalHeight || .6) - 8) / (than.length - 2));
    than.forEach((t, i) => {
      if (i < k) return; const tl = t.naturalWidth / t.naturalHeight || .47;
      t.style.height = H + 'px'; let x, y, s;
      if (i === k) { x = ngang ? w * .37 : w * .29; y = 0; s = .94; }
      else { const o = i - k - 1; if (ngang) { s = .6; x = w * .755 + o * buoc; y = -h * .035 - (o % 2) * h * .03; } else { s = .42; x = w * .13 + o * w * .148; y = -(sanY - h * .205) ; } }
      t.style.zIndex = i === k ? 30 : 20 - i; t.style.transform = `translate(${(x - H * tl / 2).toFixed(1)}px,${y.toFixed(1)}px) scale(${s})`;
    });
  };
  const chu = () => { const t = TOI[k]; A.noi(`<h2>${NHAN_VAT[t[0]].ten}</h2><p>${NHAN_VAT[t[0]].vai[3]}. Danh sách bị cắt còn ${7 - k} vị.</p>${A.nut('hd')}`); };
  const noi = (p, s) => { p.innerHTML = s; p.classList.add('hien'); if (!A.it.matches) p.animate([{ scale: .5, opacity: 0 }, { scale: 1.05, opacity: 1, offset: .7 }, { scale: 1 }], { duration: 260, easing: 'ease-out' }); };
  const im = () => { l1.classList.remove('hien'); l2.classList.remove('hien'); };
  const xu = async () => {
    const t = TOI[k], kk = k; xep(); chu(); im(); if (!A.it.matches) than[k].animate([{ translate: '0 0' }, { translate: '0 -70px', offset: .45 }, { translate: '0 0' }], { duration: 520, easing: 'ease-in-out' });
    await doi(430); if (k !== kk || !song) return; ban = 0; noi(t[3] ? l2 : l1, t[3] ? t[2] : t[1]);
    await doi(t[3] ? 1500 : 1250); if (k !== kk || ban || !song) return; noi(t[3] ? l1 : l2, t[3] ? t[1] : t[2]);
  };
  const da = async (nhanh) => {
    if (ban || het) return; ban = 1; const t = than[k], w = goc.clientWidth, h = goc.clientHeight, cu = t.style.transform; im();
    lys.classList.add('dang-da'); no.classList.add('hien');
    if (A.it.matches) { t.style.opacity = 0; } else {
      no.animate([{ scale: .2, rotate: '-30deg', opacity: 1 }, { scale: 1.15, rotate: '6deg', opacity: 1, offset: .5 }, { scale: 1.3, rotate: '14deg', opacity: 0 }], { duration: 420, easing: 'ease-out', fill: 'forwards' });
      goc.animate([{ translate: '0 0' }, { translate: '-9px 5px' }, { translate: '7px -4px' }, { translate: '0 0' }], { duration: 190 });
      const n = t.offsetHeight / 2, q = (x, y, r, s) => `${cu} translate(${x.toFixed(1)}px,${(y - n).toFixed(1)}px) rotate(${r}deg) scale(${s}) translate(0,${n}px)`;
      t.animate([{ transform: q(0, 0, 0, 1) }, { transform: q(-w * .15, -h * .24, -170, 1), offset: .36, easing: 'cubic-bezier(.5,0,.9,.6)' }, { transform: q(-w * .27, h * 1.05, -560, .75) }], { duration: nhanh ? 560 : 860, easing: 'cubic-bezier(.15,.7,.4,1)', fill: 'forwards' });
    }
    await doi(nhanh ? 300 : 480); if (!song) return; lys.classList.remove('dang-da'); no.classList.remove('hien'); t.classList.add('roi'); k++;
    if (k < 7) { n2.hidden = false; if (nhanh) { xep(); chu(); await doi(260); if (!song) return; ban = 0; da(1); } else xu(); } else ket();
  };
  const ket = async () => {
    het = 1; await doi(420); if (!song) return; noi(l1, 'Xong.'); goc.classList.add('xong'); await doi(1250); if (!song) return; im(); goc.classList.add('xuong');
    A.noi(`<h2>Hội Đồng Phạm</h2><p>Bảy vị rơi hết xuống trần rồi. Giờ tụi nó phải đi làm thêm để sống.</p>${A.nut('hd')}`);
    await doi(A.it.matches ? 60 : 900); if (!song) return;
    const xa = cuon.scrollWidth - cuon.clientWidth; if (xa > 4 && !A.it.matches) { const t0 = performance.now(); const ch = (t) => { const x = Math.min((t - t0) / 5200, 1); cuon.scrollLeft = xa * em(x); if (x < 1 && song && het) requestAnimationFrame(ch); }; requestAnimationFrame(ch); }
    for (let i = 0; i < 7; i++) {
      choi[i].classList.add('hien'); if (!A.it.matches) choi[i].animate([{ transform: 'translate(150%,-190%)', opacity: 1 }, { transform: 'translate(-5%,6%)', opacity: 1, offset: .8 }, { transform: 'none', opacity: 1 }], { duration: 760, easing: 'cubic-bezier(.3,.6,.4,1)' });
      const j = i; hen.push(setTimeout(() => ten[j].classList.add('hien'), A.it.matches ? 0 : 620)); await doi(A.it.matches ? 0 : xa > 4 ? 640 : 340); if (!song) return;
    }
    $('.lai').classList.add('hien');
  };
  const lai = () => { hen.forEach(clearTimeout); hen = []; k = 0; het = 0; ban = 1; n2.hidden = true; goc.classList.remove('xuong', 'xong'); $('.lai').classList.remove('hien'); choi.forEach((c) => c.classList.remove('hien')); ten.forEach((c) => c.classList.remove('hien')); than.forEach((t) => { t.getAnimations().forEach((a) => a.cancel()); t.classList.remove('roi'); t.style.opacity = ''; }); xep(); hen.push(setTimeout(xu, 700)); };
  n1.onclick = () => da(); n2.onclick = () => da(1); $('.lai').onclick = lai; lys.onclick = () => da(); than.forEach((t) => { t.onclick = () => { if (than[k] === t) da(); }; });
  const ro = new ResizeObserver(xep); ro.observe(goc); than.forEach((t) => t.decode?.().then(xep).catch(() => {})); xep(); chu();
  return { vao() { hen.push(setTimeout(xu, 1000)); }, phim(e) { if ((e.key === ' ' || e.key === 'Enter') && !e.target.closest('button,a')) { e.preventDefault(); da(); } }, dong() { song = 0; hen.forEach(clearTimeout); ro.disconnect(); } };
};

/* ===== Vườn Sao Chổi: cuốn tập lật hoài không hết, vẽ bậy được ===== */
const TRANG_TAP = [['clevia', 'Sao Dzậy'], ['leon', 'Sao Cũng Được'], ['luke', 'Sao Chửi'], ['noah', 'Sao Hoả'], ['noid', 'Sao Đâu'], ['riina', 'Sao Sao á'], ['silas', 'Sao Nói Hoài Vậy'], ['sylvie', 'Sao Kê']];
const SAP = [['đỏ', '#e2403a'], ['cam', '#f58a2a'], ['vàng', '#ffc41f'], ['lá', '#58a845'], ['dương', '#2f74d4'], ['tím', '#7c55bd'], ['đen', '#3a3230']];
HINH_PHONG.vs = () => [...TRANG_TAP.map((t) => `anh/so/${t[0]}.webp`), ...TRANG_TAP.map((t) => `anh/dan/vs-${t[0]}.webp`)];
PHONG.vs = (goc, A) => {
  const n = TRANG_TAP.length;
  goc.innerHTML = `<div class="ban-hoc"><div class="xem">${TRANG_TAP.map((t, i) => `<button type="button" class="dua" data-i="${i}" aria-label="Mở trang của ${NHAN_VAT[t[0]].ten}"><img src="anh/dan/vs-${t[0]}.webp" alt="" draggable="false"></button>`).join('')}</div>
  <div class="tap"><div class="chong"></div>${TRANG_TAP.map((t, i) => `<div class="to" data-i="${i}"><img src="anh/so/${t[0]}.webp" alt="Trang ${t[1]} của ${NHAN_VAT[t[0]].ten}" draggable="false"></div>`).join('')}<div class="lo-xo"></div></div>
  <div class="hop">${SAP.map((s, i) => `<button type="button" class="sap" data-i="${i}" style="--s:${s[1]}" aria-label="Sáp màu ${s[0]}" aria-pressed="false"><i></i></button>`).join('')}</div></div>`;
  const to = [...goc.querySelectorAll('.to')], dua = [...goc.querySelectorAll('.dua')], sap = [...goc.querySelectorAll('.sap')], tap = goc.querySelector('.tap'), cv = {};
  let p = Math.max(0, TRANG_TAP.findIndex((t) => t[0] === A.nguoi())), mau = 0, ban = 0, net = null, cho = 0, tich = 0;
  const bo = SAP.map(([, m]) => [0, 1, 2, 3].map(() => { const c = document.createElement('canvas'); c.width = c.height = 30; const x = c.getContext('2d'); x.fillStyle = m; for (let k = 0; k < 170; k++) { const r = Math.sqrt(Math.random()) * 14, a = Math.random() * 6.283; x.globalAlpha = .2 + Math.random() * .6; x.fillRect(15 + r * Math.cos(a), 15 + r * Math.sin(a), 1.9, 1.9); } return c; }));
  const i_ = (x) => ((x % n) + n) % n;
  const xep = () => {
    to.forEach((t, i) => { const d = i_(i - p); t.style.zIndex = n - d; t.style.visibility = d < 2 ? 'visible' : 'hidden'; });
    dua.forEach((d, i) => d.classList.toggle('len', i === i_(p)));
    const t = TRANG_TAP[i_(p)]; A.noi(`<h2>${t[1]}</h2><p>Trang của ${NHAN_VAT[t[0]].ten}. Lấy sáp vẽ bậy lên thoải mái.</p><div class="nut-hang"><button type="button" class="nut" data-lat>Lật trang</button>${A.link('vs', 1)}</div>`);
  };
  const lat = (d, nhay) => {
    if (ban) return; net = null; const cu = to[i_(p)], q = nhay ?? p + d, moi = to[i_(q)]; if (cu === moi) return;
    if (A.it.matches) { p = q; xep(); return; }
    ban = 1; const K = ['perspective(1700px) rotateX(0deg)', 'perspective(1700px) rotateX(82deg)', 'perspective(1700px) rotateX(176deg)'];
    if (d > 0) { moi.style.visibility = 'visible'; moi.style.zIndex = 40; cu.style.zIndex = 50; const a = cu.animate(K.map((t) => ({ transform: t })), { duration: 560, easing: 'cubic-bezier(.45,.05,.35,1)' }); a.onfinish = () => { p = q; ban = 0; xep(); }; }
    else { moi.style.visibility = 'visible'; moi.style.zIndex = 50; const a = moi.animate([...K].reverse().map((t) => ({ transform: t })), { duration: 520, easing: 'cubic-bezier(.3,.1,.3,1)' }); a.onfinish = () => { p = q; ban = 0; xep(); }; }
    dua[i_(q)].firstElementChild.animate([{ translate: '0 0' }, { translate: '0 -44px', offset: .4 }, { translate: '0 0', offset: .8 }, { translate: '0 -8px', offset: .9 }, { translate: '0 0' }], { duration: 620, delay: 160, easing: 'ease-out' });
  };
  const giay = () => { const i = i_(p); if (!cv[i]) { const c = document.createElement('canvas'); c.width = 768; c.height = 1024; to[i].append(c); cv[i] = c.getContext('2d'); } return cv[i]; };
  const cham = (e) => { const b = tap.getBoundingClientRect(); return [(e.clientX - b.left) / b.width * 768, (e.clientY - b.top) / b.height * 1024]; };
  const dam = (x, a, b) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]), s = Math.max(1, Math.round(d / 3)); for (let k = 1; k <= s; k++) { const u = a[0] + (b[0] - a[0]) * k / s, v = a[1] + (b[1] - a[1]) * k / s; x.globalAlpha = .5; x.drawImage(bo[mau][(tich++) % 4], u - 15 + (Math.random() - .5) * 2, v - 15 + (Math.random() - .5) * 2); } };
  tap.addEventListener('pointerdown', (e) => { if (ban || net || (e.pointerType === 'mouse' && e.button)) return; const c = cham(e); net = { id: e.pointerId, c }; tap.setPointerCapture(e.pointerId); dam(giay(), c, [c[0] + .5, c[1]]); });
  tap.addEventListener('pointermove', (e) => { if (!net || e.pointerId !== net.id) return; (e.getCoalescedEvents?.() || [e]).concat(e).forEach((q) => { const c = cham(q); dam(giay(), net.c, c); net.c = c; }); });
  const tha = (e) => { if (net && e.pointerId === net.id) net = null; }; tap.addEventListener('pointerup', tha); tap.addEventListener('pointercancel', tha);
  const chon = (i) => { mau = i; sap.forEach((s, j) => s.setAttribute('aria-pressed', j === i)); tap.style.setProperty('--s', SAP[i][1]); };
  goc.addEventListener('click', (e) => { const s = e.target.closest('.sap'), d = e.target.closest('.dua'); if (s) chon(+s.dataset.i); else if (d) { const i = +d.dataset.i, k = i_(i - p); if (k) lat(1, p + k); } });
  const bar = (e) => { if (e.target.closest('[data-lat]')) lat(1); }; A.thanh.addEventListener('click', bar);
  chon(0); xep();
  return { vao() {}, phim(e) { const d = { ArrowDown: 1, ArrowRight: 1, PageDown: 1, ' ': 1, ArrowUp: -1, ArrowLeft: -1, PageUp: -1 }[e.key]; if (d && !(e.key === ' ' && e.target.closest('button,a'))) { e.preventDefault(); lat(d); } }, lan(e) { const t = performance.now(); if (t - cho < 420 || Math.abs(e.deltaY) < 8) return; cho = t; lat(e.deltaY > 0 ? 1 : -1); }, dong() { A.thanh.removeEventListener('click', bar); } };
};

/* ===== Project Artos 07: tám đôi mắt, bảy bài nhạc ===== */
const NHAC = [['op', 'ただいまの鍵', 'Nhạc mở đầu', 'clevia'], ['ed', '帰り道のひかり', 'Nhạc kết', 'clevia'], ['op2', 'Flight Beyond Reach', 'Nhạc mở đầu 2', 'sylvie'], ['ed2', 'ここにいたよ', 'Nhạc kết 2', 'clevia'], ['luke', 'Standing Still', 'Nhạc của Luke', 'luke'], ['leon', 'Chain', 'Nhạc của Leon', 'leon'], ['lastcall', 'Last Call', 'Nhạc của Vesper', '']];
const MAT07 = ['clevia', 'luke', 'leon', 'silas', 'sylvie', 'riina', 'noah', 'noid'];
HINH_PHONG.pa = () => [...MAT07.map((m) => `anh/mat/${m}.webp`), ...NHAC.map((b) => `anh/phong/bia-${b[0]}.webp`)];
PHONG.pa = (goc, A) => {
  goc.innerHTML = `<div class="tuong">${MAT07.map((m) => `<button type="button" class="mat" data-ai="${m}" style="--m:${NHAN_VAT[m].mau}"><i style="background-image:url(anh/mat/${m}.webp)"></i><b>${NHAN_VAT[m].ten}</b></button>`).join('')}</div><div class="dia">${NHAC.map((b) => `<button type="button" class="bia-nhac" data-k="${b[0]}" aria-pressed="false"><img src="anh/phong/bia-${b[0]}.webp" alt="" draggable="false"><span><b lang="${/[a-z]/i.test(b[1]) ? 'en' : 'ja'}">${b[1]}</b>${b[2]}</span></button>`).join('')}</div>`;
  const nut = [...goc.querySelectorAll('.mat')], dia = [...goc.querySelectorAll('.bia-nhac')], am = new Audio(); am.preload = 'none';
  const st = nut.map((b, i) => ({ b, i: b.firstElementChild, f: 0, m: 0, cu: -1, nhay: 0, sau: 1e9 }));
  let chon = '', bai = null, vao = 0, thanh = null;
  const mo = () => A.noi(`<h2>Project Artos 07</h2><p>Tám đôi mắt đang nhìn cậu. Bật một bài lên, tụi nó nghe chung.</p>${A.nut('pa')}`);
  const chuMat = (id) => A.noi(`<h2>${NHAN_VAT[id].ten}</h2><p>${NHAN_VAT[id].vai[0]}.</p>${A.nut('pa')}`);
  const chuNhac = () => { A.noi(`<h2 class="ten-bai">${bai[1]}</h2><div class="dang-phat"><p>${bai[2]}</p><div class="chay"><i></i></div></div>${A.nut('pa')}`); thanh = A.thanh.querySelector('.chay i'); };
  const dungLap = lapHinh((dt, t) => {
    let L = -1; if (bai && !am.paused) { const s = SONG[bai[0]], x = am.currentTime * 12, a = +(s[Math.floor(x)] ?? 0), b = +(s[Math.floor(x) + 1] ?? a); L = (a + (b - a) * (x % 1)) / 9; if (thanh) thanh.style.transform = `scaleX(${(am.currentTime / (am.duration || s.length / 12)).toFixed(4)})`; }
    st.forEach((s) => {
      const id = s.b.dataset.ai, chinh = id === chon || (L >= 0 && bai[3] === id);
      if (t > s.sau && !A.it.matches) { s.nhay = 1; s.sau = t + 2600 + Math.random() * 5200; }
      let muc = !vao || t < s.mo ? 0 : chinh ? (L >= 0 ? 6 + Math.min(2, L * 3.4) : 8) : L >= 0 ? 1.7 + L * 4.2 : 5;
      if (s.nhay) { muc = 0; if (s.f < .6) s.nhay = 0; }
      const toc = s.nhay || s.f < 1 ? 34 : L >= 0 ? 26 : 13; s.f += kep(-toc * dt, muc - s.f, toc * dt);
      const f = Math.round(kep(0, s.f, 8)); if (f !== s.cu) { s.cu = f; s.i.style.backgroundPosition = `${(f % 3) * 50}% ${Math.floor(f / 3) * 50}%`; s.b.classList.toggle('nang', f > 5); }
    });
  });
  const phat = (k) => {
    const b = NHAC.find((x) => x[0] === k); if (bai === b && !am.paused) { am.pause(); dia.forEach((d) => d.setAttribute('aria-pressed', false)); mo(); return; }
    if (bai !== b) { bai = b; am.src = `nhac/${k}.mp3`; } chon = ''; nut.forEach((x) => x.classList.remove('chon'));
    dia.forEach((d) => d.setAttribute('aria-pressed', d.dataset.k === k)); chuNhac();
    am.play().catch((e) => { if (e.name === 'AbortError') return; dia.forEach((d) => d.setAttribute('aria-pressed', false)); A.noi(`<h2>${b[1]}</h2><p>Trình duyệt chưa cho phát nhạc. Bấm vào bìa thêm một lần nữa là được.</p>${A.nut('pa')}`); });
  };
  am.addEventListener('ended', () => { const j = NHAC.indexOf(bai); phat(NHAC[(j + 1) % NHAC.length][0]); });
  goc.addEventListener('click', (e) => { const m = e.target.closest('.mat'), d = e.target.closest('.bia-nhac'); if (d) phat(d.dataset.k); else if (m) { const id = m.dataset.ai; chon = chon === id ? '' : id; nut.forEach((x) => x.classList.toggle('chon', x.dataset.ai === chon)); if (chon) chuMat(chon); else if (bai && !am.paused) chuNhac(); else mo(); } });
  if (matchMedia('(hover: hover)').matches) nut.forEach((b) => b.addEventListener('pointerenter', () => { if (chon !== b.dataset.ai && !(bai && !am.paused)) { chon = b.dataset.ai; nut.forEach((x) => x.classList.toggle('chon', x === b)); chuMat(chon); } }));
  mo();
  return { vao() { const t = performance.now(); vao = 1; const tt = st.map((_, i) => i).sort(() => Math.random() - .5); tt.forEach((i, j) => { st[i].mo = t + 750 + j * 170; st[i].sau = st[i].mo + 2500 + Math.random() * 4000; }); }, phim() {}, dong() { dungLap(); am.pause(); am.removeAttribute('src'); am.load(); } };
};

/* ===== Mở đầu: gom lại được bao nhiêu ===== */
const SO_LIEU = [[54, 'chương truyện chữ'], [538, 'trang comic'], [19, 'lá bài nhân vật'], [41, 'trò chơi nhỏ'], [7, 'bài nhạc']];
PHONG.mo = (goc, A) => {
  goc.innerHTML = `<div class="tong"><div class="bang">${SO_LIEU.map(([s, c], i) => `<p><span class="cuon-so" role="img" aria-label="${s}">${String(s).split('').map((d, j) => `<i style="--d:${d};--t:${i * 2 + j}"><u>${'0123456789012345678901234567890123456789'.split('').map((x) => `<s>${x}</s>`).join('')}</u></i>`).join('')}</span><span>${c}</span></p>`).join('')}</div>
  <div class="cong"><h3>Ai làm mấy cái này</h3><p>Tui nghĩ ra thế giới, nhân vật với mọi quyết định. June phụ tá và chuốt lời văn. Tranh với một phần chữ có AI phụ.</p><p>Đọc, chơi, nghe đều miễn phí.</p><a class="nut" href="https://frioscrt.github.io/project-artos-07/tacgia.html" target="_blank" rel="noopener">Nhắn cho tui</a></div></div>`;
  A.noi('<h2>Chao xìn, tui là Clair.</h2><p>Năm vũ trụ gom lại được chừng này.</p>');
  return { vao() { requestAnimationFrame(() => goc.classList.add('tha-so')); }, phim() {}, dong() {} };
};
