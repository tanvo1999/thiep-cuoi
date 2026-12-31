/* Thiệp cưới: phần chạy. Nội dung cần thay nằm hết trong thong-tin.js, không phải ở đây. */
(() => {
'use strict';

const $ = (s, goc = document) => goc.querySelector(s);
const $$ = (s, goc = document) => [...goc.querySelectorAll(s)];
const T = window.THIEP, goc = document.documentElement;

if (!T) return;      // index.html lo phần báo lỗi

/* ---------- Tiện ích ---------- */
const bo = v => String(v ?? '').replace(/[[\]]/g, '').trim();      // bỏ dấu [ ] của chỗ chưa điền
const chuaDien = v => typeof v === 'string' && /[[\]]/.test(v);
const lay = duong => bo(duong.split('.').reduce((o, k) => o?.[k], T));
const hai = n => String(n).padStart(2, '0');
const cho = ms => new Promise(xong => setTimeout(xong, ms));
function tao(the, thuocTinh = {}, ...con) {
  const e = document.createElement(the);
  for (const [k, v] of Object.entries(thuocTinh)) k in e ? e[k] = v : e.setAttribute(k, v);
  e.append(...con.filter(c => c != null && c !== '' && c !== false));
  return e;
}
/* địa chỉ ưu tiên xuống dòng ở dấu phẩy, không ngắt giữa tên ấp, tên xã; chật quá mới ngắt trong cụm */
const cumDiaChi = v => v.split(/,\s*/).flatMap((x, i, ds) => [i ? ' ' : '', tao('span', { className: 'cum' }, x + (i < ds.length - 1 ? ',' : ''))]);

/* ---------- Khách nào, nhà nào: lấy từ link ?khach=Anh+Nam&nha=trai ---------- */
const thamSo = new URLSearchParams(location.search);
const khach = (thamSo.get('khach') || '').normalize('NFC').replace(/\s+/g, ' ').trim().slice(0, 80);
const nha = ['trai', 'gai'].includes(thamSo.get('nha')) ? thamSo.get('nha') : '';

/* ---------- Ngày giờ ---------- */
const THU = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
const loiDien = [];
function docNgay(v, cuaAi) {
  const m = bo(v).match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/);
  if (m) {
    const [d, t, n] = m.slice(1).map(Number), x = new Date(Date.UTC(n, t - 1, d));
    if (x.getUTCDate() === d && x.getUTCMonth() === t - 1) return { d, t, n, thu: x.getUTCDay() };
  }
  if (bo(v)) loiDien.push(`${cuaAi}: ngày "${bo(v)}" chưa đúng dạng ngày/tháng/năm`);
  return null;
}
function docGio(v) {
  const m = bo(v).match(/^(\d{1,2})\s*(?:[:.h]|g(?:iờ)?)\s*(?:(\d{2})\s*(?:p|phút)?)?$/i);
  return m && +m[1] < 24 && +(m[2] || 0) < 60 ? { h: +m[1], p: +(m[2] || 0) } : null;
}
const thoiDiem = (ng, g) => new Date(Date.UTC(ng.n, ng.t - 1, ng.d, (g?.h ?? 0) - 7, g?.p ?? 0));   // giờ Việt Nam, UTC+7
const ngayDayDu = ng => `${THU[ng.thu]}, ngày ${hai(ng.d)} tháng ${hai(ng.t)} năm ${ng.n}`;
/* link bản đồ: lấy đúng phần link trong đoạn chép từ Google Maps, thiếu https:// thì thêm vào */
const docBanDo = v => bo(v).match(/https?:\/\/[^\s"'<>]+/)?.[0] || (/^[\w-]+(\.[\w-]+)+\/\S+$/.test(bo(v)) ? 'https://' + bo(v) : '');

/* toạ độ chép từ Google Maps: "10.127338, 106.344948" */
const docToaDo = v => { const m = bo(v).match(/^\(?(-?\d{1,2}\.\d{3,})\s*,\s*(-?\d{1,3}\.\d{3,})\)?$/); return m ? `${m[1]},${m[2]}` : '' };

/* Đổi dương lịch sang âm lịch Việt Nam, theo thuật toán của Hồ Ngọc Đức (múi giờ 7) */
const amLich = (() => {
  const { PI, sin, floor } = Math, TZ = 7;
  const jd = (d, t, n) => {
    const a = floor((14 - t) / 12), y = n + 4800 - a, m = t + 12 * a - 3;
    return d + floor((153 * m + 2) / 5) + 365 * y + floor(y / 4) - floor(y / 100) + floor(y / 400) - 32045;
  };
  const trangNon = k => {
    const T = k / 1236.85, T2 = T * T, T3 = T2 * T, r = PI / 180;
    const J = 2415020.75933 + 29.53058868 * k + 0.0001178 * T2 - 0.000000155 * T3 + 0.00033 * sin((166.56 + 132.87 * T - 0.009173 * T2) * r);
    const M = 359.2242 + 29.10535608 * k - 0.0000333 * T2 - 0.00000347 * T3;
    const P = 306.0253 + 385.81691806 * k + 0.0107306 * T2 + 0.00001236 * T3;
    const F = 21.2964 + 390.67050646 * k - 0.0016528 * T2 - 0.00000239 * T3;
    const C = (0.1734 - 0.000393 * T) * sin(M * r) + 0.0021 * sin(2 * r * M) - 0.4068 * sin(P * r) + 0.0161 * sin(2 * r * P)
      - 0.0004 * sin(3 * r * P) + 0.0104 * sin(2 * r * F) - 0.0051 * sin(r * (M + P)) - 0.0074 * sin(r * (M - P))
      + 0.0004 * sin(r * (2 * F + M)) - 0.0004 * sin(r * (2 * F - M)) - 0.0006 * sin(r * (2 * F + P))
      + 0.0010 * sin(r * (2 * F - P)) + 0.0005 * sin(r * (2 * P + M));
    const lech = T < -11 ? 0.001 + 0.000839 * T + 0.0002261 * T2 - 0.00000845 * T3 - 0.000000081 * T * T3 : -0.000278 + 0.000265 * T + 0.000262 * T2;
    return floor(J + C - lech + 0.5 + TZ / 24);
  };
  const cung = ngay => {
    const T = (ngay - 0.5 - TZ / 24 - 2451545) / 36525, T2 = T * T, r = PI / 180;
    const M = 357.5291 + 35999.0503 * T - 0.0001559 * T2 - 0.00000048 * T * T2;
    const L = (280.46645 + 36000.76983 * T + 0.0003032 * T2 + (1.9146 - 0.004817 * T - 0.000014 * T2) * sin(r * M)
      + (0.019993 - 0.000101 * T) * sin(2 * r * M) + 0.00029 * sin(3 * r * M)) * r;
    return floor((L - 2 * PI * floor(L / (2 * PI))) / PI * 6);
  };
  const thang11 = n => {
    const k = floor((jd(31, 12, n) - 2415021) / 29.530588853), x = trangNon(k);
    return cung(x) >= 9 ? trangNon(k - 1) : x;
  };
  const nhuan = a11 => {
    const k = floor((a11 - 2415021.076998695) / 29.530588853 + 0.5);
    let i = 1, truoc, c = cung(trangNon(k + 1));
    do { truoc = c; i++; c = cung(trangNon(k + i)) } while (c !== truoc && i < 14);
    return i - 1;
  };
  return ({ d, t, n }) => {
    const ngay = jd(d, t, n), k = floor((ngay - 2415021.076998695) / 29.530588853);
    let dau = trangNon(k + 1); if (dau > ngay) dau = trangNon(k);
    let a11 = thang11(n), b11 = a11, nam;
    if (a11 >= dau) { nam = n; a11 = thang11(n - 1) } else { nam = n + 1; b11 = thang11(n + 1) }
    const cach = floor((dau - a11) / 29);
    let thang = cach + 11, laNhuan = false;
    if (b11 - a11 > 365) { const x = nhuan(a11); if (cach >= x) { thang = cach + 10; laNhuan = cach === x } }
    if (thang > 12) thang -= 12;
    if (thang >= 11 && cach < 4) nam--;
    const can = ['Giáp', 'Ất', 'Bính', 'Đinh', 'Mậu', 'Kỷ', 'Canh', 'Tân', 'Nhâm', 'Quý'][(nam + 6) % 10];
    const chi = ['Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'][(nam + 8) % 12];
    return { d: ngay - dau + 1, t: thang, nhuan: laNhuan, nam: `${can} ${chi}` };
  };
})();
const ngayThangAm = a => `${a.d < 10 ? 'mùng ' : ''}${a.d} tháng\u00a0${a.t}${a.nhuan ? ' nhuận' : ''}`;

/* ---------- Điền chữ ---------- */
const suKien = (T.suKien || []).filter(s => !nha || !s.nha || s.nha === nha)
  .map(s => {
    const ten = bo(s.ten), g = docGio(s.gio), banDo = docBanDo(s.banDo), toaDo = docToaDo(s.toaDo);
    if (bo(s.gio) && !g && !chuaDien(s.gio)) loiDien.push(`${ten}: giờ "${bo(s.gio)}" chưa đúng dạng giờ:phút, vd 11:00`);
    if (bo(s.banDo) && !banDo && !chuaDien(s.banDo)) loiDien.push(`${ten}: link bản đồ phải là link chép từ Google Maps, bắt đầu bằng https://`);
    if (bo(s.toaDo) && !toaDo && !chuaDien(s.toaDo)) loiDien.push(`${ten}: toạ độ phải là dãy số chép từ Google Maps, vd 10.127338, 106.344948`);
    const ng = docNgay(s.ngay, ten), am = ng && `${ngayThangAm(amLich(ng))} năm ${amLich(ng).nam}`.replace(/\s/g, ' ');
    if (am && bo(s.amLich) && bo(s.amLich) !== am && !chuaDien(s.amLich)) loiDien.push(`${ten}: dòng amLich không khớp với ngày, đúng ra là "${am}"`);
    return { ...s, ten, ng, g, banDo, toaDo };
  });
const chinh = suKien.find(s => s.chinh) || suKien[suKien.length - 1];
const ngayCuoi = chinh?.ng;
const quaLe = !!ngayCuoi && Date.now() >= +thoiDiem({ ...ngayCuoi, d: ngayCuoi.d + 1 });   // đã qua hết ngày cưới
const hanTraLoi = docNgay(T.hanTraLoi, 'Hạn trả lời');

const giaTri = { 'chuRe.vaiVe': lay('chuRe.vaiVe') || 'Con', 'coDau.vaiVe': lay('coDau.vaiVe') || 'Con' };
$$('[data-o]').forEach(e => { const v = giaTri[e.dataset.o] ?? lay(e.dataset.o); e.replaceChildren(...v && e.dataset.o.endsWith('.diaChi') ? cumDiaChi(v) : [v]) });
$$('[data-an]').forEach(e => e.hidden = $$('[data-o]', e).some(x => !x.textContent));
$$('[data-khach]').forEach(e => e.textContent = khach || 'Quý khách');
$$('[data-khach-ngan]').forEach(e => e.textContent = khach || 'quý khách');
$$('[data-ngay]').forEach(e => {
  if (!ngayCuoi) return e.hidden = true;
  const so = `${hai(ngayCuoi.d)}.${hai(ngayCuoi.t)}.${ngayCuoi.n}`;
  e.textContent = { so, ngan: `${THU[ngayCuoi.thu]}, ${so}`, 'day-du': ngayDayDu(ngayCuoi), 'am-lich': `Nhằm ngày ${ngayThangAm(amLich(ngayCuoi))} năm ${amLich(ngayCuoi).nam}` }[e.dataset.ngay];
});
const tenRe = lay('chuRe.ten'), tenDau = lay('coDau.ten');
goc.style.setProperty('--dai', Math.max(8, tenRe.length, tenDau.length + 2));   // tên dài thì chữ tự nhỏ lại
goc.style.setProperty('--dai-ca', tenRe.length + tenDau.length + 3);
/* "Lễ Tân Hôn của con chúng tôi": lấy theo tên lễ trong thong-tin.js, khách nhà nào thì theo lễ của nhà đó */
const leBaoTin = [suKien.find(s => nha && s.nha === nha), chinh, ...suKien].find(s => /^lễ/i.test(s?.ten || ''));
if (leBaoTin) $('#loaiLe').textContent = `${leBaoTin.ten} của con chúng tôi`;
if (T.hienLoiChuc !== false) $('.phu', $('#form')).textContent = '(không bắt buộc, sẽ hiện trên thiệp)';
if (hanTraLoi) $('#traLoiPhu').append(` Xin trả lời trước ngày ${hanTraLoi.d} tháng ${hanTraLoi.t}.`);

/* ---------- Tờ lịch và đếm ngược ---------- */
if (ngayCuoi) {
  const { d, t, n } = ngayCuoi, trong = (new Date(Date.UTC(n, t - 1, 1)).getUTCDay() + 6) % 7, soNgay = new Date(Date.UTC(n, t, 0)).getUTCDate();
  const hang = tao('tr', {}, ...['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map((x, i) => tao('th', { scope: 'col', className: i === 6 ? 'cn' : '' }, x)));
  const than = tao('tbody');
  for (let i = 0; i < Math.ceil((trong + soNgay) / 7); i++) {
    than.append(tao('tr', {}, ...Array.from({ length: 7 }, (_, j) => {
      const so = i * 7 + j - trong + 1;
      if (so < 1 || so > soNgay) return tao('td');
      const o = tao('td', { className: `${j === 6 ? 'cn' : ''} ${so === d ? 'cuoi' : ''}`.trim() }, tao('span', {}, String(so)));
      if (so === d) o.setAttribute('aria-label', `${d}, ngày cưới`);
      return o;
    })));
  }
  $('#lich').append(tao('table', { className: 'lich' }, tao('caption', {}, `Tháng ${hai(t)} năm ${n}`), tao('thead', {}, hang), than));

  const moc = thoiDiem(ngayCuoi, chinh.g), demNguoc = $('#demNguoc');
  const dem = () => {
    const con = moc - Date.now(), ngay = Math.floor(con / 864e5), gio = Math.floor(con / 36e5) % 24, phut = Math.floor(con / 6e4) % 60;
    demNguoc.textContent = con > 864e5 ? `Còn ${ngay} ngày ${gio} giờ` : con > 0 ? `Còn ${gio} giờ ${phut} phút`
      : !quaLe ? 'Hôm nay là ngày vui của chúng tôi' : 'Cảm ơn quý khách đã chung vui cùng chúng tôi';
  };
  dem(); setInterval(dem, 3e4);
}

/* ---------- Lễ và tiệc ---------- */
const UA = navigator.userAgent;
const laIOS = /iP(hone|ad|od)/.test(UA) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const safariIOS = laIOS && /Version\/[\d.]+ (Mobile\/\w+ )?Safari\/[\d.]+$/.test(UA);   // chỉ Safari mở được file lịch; Chrome trên iPhone, Zalo thì dùng Google Lịch
const kieuUTC = x => x.toISOString().replace(/[-:]|\.\d+/g, '');
function linkLich(s) {
  const dau = thoiDiem(s.ng, s.g), cuoi = new Date(+dau + 3 * 36e5), tieuDe = `${s.ten} ${tenRe} & ${tenDau}`, noi = [bo(s.noi), bo(s.diaChi)].filter(Boolean).join(', ');
  if (safariIOS) {
    const sach = v => v.replace(/([\\;,])/g, '\\$1');
    const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Thiep cuoi//VI', 'BEGIN:VEVENT', `UID:${+dau}-${s.ten.length}@thiep-cuoi`, `DTSTAMP:${kieuUTC(new Date())}`,
      `DTSTART:${kieuUTC(dau)}`, `DTEND:${kieuUTC(cuoi)}`, `SUMMARY:${sach(tieuDe)}`, `LOCATION:${sach(noi)}`, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    return { href: 'data:text/calendar;charset=utf-8,' + encodeURIComponent(ics), download: 'le-cuoi.ics' };
  }
  return { href: 'https://calendar.google.com/calendar/render?' + new URLSearchParams({ action: 'TEMPLATE', text: tieuDe, dates: `${kieuUTC(dau)}/${kieuUTC(cuoi)}`, location: noi }), target: '_blank', rel: 'noopener' };
}
/* Khung bản đồ Google: khách cuộn tới gần mới nạp, lúc mở thiệp không phải tải thêm. Ảnh vệ tinh có tên đường, đủ rộng để thấy chợ và quốc lộ. */
function khungBanDo(s) {
  const o = tao('div', { className: 'le__map' }, 'Đang tải bản đồ…');
  const nap = () => o.append(tao('iframe', { title: `Bản đồ đến ${bo(s.noi) || s.ten}`, src: 'https://www.google.com/maps?' + new URLSearchParams({ q: s.toaDo, t: 'h', z: 14, hl: 'vi', output: 'embed' }) }));
  new IntersectionObserver((ds, mat) => { if (ds.some(x => x.isIntersecting)) { mat.disconnect(); nap() } }, { rootMargin: '700px 0px' }).observe(o);
  return o;
}
$('#suKien').append(...suKien.map(s => {
  const noi = bo(s.noi), diaChi = bo(s.diaChi);
  /* tư gia mà không có link bản đồ thì không hiện "Chỉ đường": tìm theo tên ấp dễ dẫn khách đi sai chỗ */
  const banDo = s.banDo || !/^tư gia/i.test(noi) && (noi || diaChi) && 'https://www.google.com/maps/search/?' + new URLSearchParams({ api: 1, query: [noi, diaChi].filter(Boolean).join(', ') });
  return tao('li', { className: s.toaDo ? 'co-map' : '' },
    s.g && tao('span', { className: 'le__gio' }, `${hai(s.g.h)}:${hai(s.g.p)}`),
    tao('h3', {}, s.ten),
    s.ng && tao('p', {}, ngayDayDu(s.ng)),
    s.ng && tao('p', { className: 'mo' }, `Âm lịch: ${ngayThangAm(amLich(s.ng))}`),
    bo(s.ghiChu) && tao('p', { className: 'mo' }, bo(s.ghiChu)),
    noi && tao('p', { className: 'le__noi' }, noi),
    diaChi && tao('p', {}, ...cumDiaChi(diaChi)),
    s.toaDo && khungBanDo(s),
    tao('div', { className: 'le__nut' },
      banDo && tao('a', { href: banDo, target: '_blank', rel: 'noopener', 'aria-label': `Chỉ đường đến ${s.ten}` }, 'Chỉ đường'),
      s.ng && s.g && tao('a', { ...linkLich(s), 'aria-label': `Lưu ${s.ten} vào lịch` }, 'Lưu vào lịch')));
}));

/* ---------- Số điện thoại ---------- */
const lienHe = (T.lienHe || []).filter(l => bo(l.soDienThoai));
$('#lienHe').append(...lienHe.map(l => tao('a', { href: chuaDien(l.soDienThoai) ? '#' : `tel:${bo(l.soDienThoai).replace(/[^\d+]/g, '')}` }, `Gọi ${bo(l.ten).toLowerCase()}: ${bo(l.soDienThoai)}`)));

/* ---------- Nhạc nền ---------- */
const nhac = (() => {
  const nut = $('#nhac'), file = bo(T.nhac);
  if (!file) return { bat() {} };
  const may = new Audio(); may.preload = 'none'; may.loop = true; may.volume = .7; may.src = file;
  let muon = false;
  const ve = () => { const dang = !may.paused; nut.setAttribute('aria-pressed', dang); nut.setAttribute('aria-label', dang ? 'Tắt nhạc' : 'Bật nhạc') };
  const phat = () => may.play().catch(() => {}).finally(ve);
  nut.addEventListener('click', () => { muon = may.paused; muon ? phat() : may.pause(); ve() });
  may.addEventListener('pause', ve); may.addEventListener('playing', ve);
  document.addEventListener('visibilitychange', () => document.hidden ? may.pause() : muon && phat());   // rời thiệp thì nhạc ngừng
  let yCu = 0;
  addEventListener('scroll', () => { const y = scrollY; if (Math.abs(y - yCu) < 8) return; nut.classList.toggle('tranh', y > yCu && y > 80); yCu = y }, { passive: true });
  return { bat() { nut.hidden = false; muon = true; phat() } };
})();

/* ---------- Cổng đá ----------
   Cổng ở gần, hai người ở xa. Khi mở thiệp, "máy quay" đi tới: cổng phóng to nhanh và trôi ra sau lưng,
   hai người lớn dần rồi dừng đúng khung ảnh đầu thiệp. Hai lớp dùng chung một quãng đường nên có chiều sâu thật. */
const cong = $('#cong'), tuong = $('#tuong'), oCong = $('#congO'), canh = $('#canh'), anhVuon = $('#anhVuon'), ria = $('#ria'), vuon = $('#vuon'), thiep = $('#thiep'), tenDoi = $('#tenDoi');
/* vị trí cặp đôi trong từng ảnh, tính theo tỉ lệ ảnh. Đổi ảnh đầu thiệp thì chỉnh lại các số này. */
const TAM = {
  doc:   { x: .497, y: .635, cao: .613, dinh: .055, ten: .2,   tiLe: 1440 / 1682 },
  ngang: { x: .505, y: .722, cao: .491, dinh: 0,    ten: .362, tiLe: 2200 / 1467 }
};
let hinh, daMo = false;
const khung = (s, x, y) => { const h = hinh; return `translate(${(x - s * h.x * h.W - h.L).toFixed(2)}px, ${(y - s * h.y * h.H - h.D).toFixed(2)}px) scale(${s.toFixed(4)})` };
function doCanh() {
  const w = vuon.clientWidth, h = vuon.clientHeight, doc = matchMedia('(max-aspect-ratio: 4/5)').matches, t = TAM[doc ? 'doc' : 'ngang'];
  let H = doc ? Math.max(h / (1 - t.dinh), w / t.tiLe) : Math.max(h, w / t.tiLe);
  const W = H * t.tiLe, L = Math.min(0, Math.max(w - W, w / 2 - t.x * W)), D = doc ? h - H : (h - H) * .75;
  Object.assign(canh.style, { left: L + 'px', top: D + 'px', width: W + 'px', height: H + 'px' });
  vuon.style.setProperty('--ten-y', `${D + t.ten * H}px`);
  /* máy đặt chữ to (Zalo trên Android phóng riêng phần chữ) làm tên rộng quá màn hình: co lại cho vừa */
  tenDoi.style.setProperty('--co', 1);
  const chu = document.createRange(); chu.selectNodeContents(tenDoi);
  const cho = tenDoi.clientWidth - 2 * parseFloat(getComputedStyle(tenDoi).paddingLeft), rong = chu.getBoundingClientRect().width;
  if (rong > cho + 1) tenDoi.style.setProperty('--co', cho / rong);
  if (!cong.isConnected || daMo) return;
  const o = oCong.getBoundingClientRect(), r = Math.min(o.width, o.height) / 2.62, cx = o.left + o.width / 2, cy = o.top + o.height / 2, y0 = cy + r * .06;
  const s0 = Math.max(r * 1.64 / (t.cao * H), (r + 3) / (t.x * W), (r + 3) / ((1 - t.x) * W), (r * 1.06 + 3) / (t.y * H), (r * .94 + 3) / ((1 - t.y) * H));
  hinh = { x: t.x, y: t.y, W, H, L, D, s0, cx, y0, x1: L + t.x * W, y1: D + t.y * H };
  for (const [k, v] of [['--r', r], ['--cx', cx], ['--cy', cy]]) tuong.style.setProperty(k, `${v}px`);
  canh.style.transform = khung(s0, cx, y0);
}
history.scrollRestoration = 'manual'; scrollTo(0, 0);      // tải lại thì bắt đầu từ cổng
doCanh();
addEventListener('resize', doCanh);
document.fonts?.ready.then(doCanh);
/* mạng chậm quá 3 giây thì cho hiện luôn, thiếu gì vào sau */
const phong = ['400 1em Viaoda', '400 1em "Alegreya Sans"', '500 1em "Alegreya Sans"'].map(f => document.fonts?.load(f, 'ạ'));
Promise.race([Promise.all([...phong, $('.cong__da').decode()]).catch(() => {}), cho(3000)]).then(() => { doCanh(); goc.classList.remove('cho') });
anhVuon.decode().catch(() => {}).then(() => goc.classList.remove('dau'));

async function moCong() {
  if (daMo) return;
  daMo = true;
  nhac.bat();                                   // phải gọi ngay trong cú chạm thì trình duyệt mới cho phát nhạc
  const nut = $('#moThiep');
  if (!anhVuon.complete) { nut.disabled = true; nut.textContent = 'Đang mở…'; await Promise.race([anhVuon.decode().catch(() => {}), cho(3000)]) }
  goc.classList.remove('dau');
  goc.classList.add('mo');
  try {
    if (canh.animate) {
      /* máy bật Giảm chuyển động vẫn đi qua cổng, nhưng dịu hơn: vòng đá nở nhẹ rồi tan dần, không lướt sát qua mặt */
      const nhe = matchMedia('(prefers-reduced-motion: reduce)').matches;
      const N = 50, kCong = [], kCanh = [], h = hinh;
      for (let i = 0; i <= N; i++) {
        const p = i / N, di = p < .5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2;      // quãng đường đã đi, 0 → 1
        const c = nhe ? 1 + 1.4 * di : Math.min(1 / Math.max(1 - di / .86, 1e-4), 14), ro = nhe ? Math.max(0, Math.min(1, (.85 - di) / .55)) : +(c < 14), s = 1 / (1 / h.s0 + di * (1 - 1 / h.s0)), u = (s - h.s0) / (1 - h.s0 || 1);
        kCong.push({ transform: `scale(${c.toFixed(4)})`, opacity: ro });
        kCanh.push({ transform: khung(s, h.cx + (h.x1 - h.cx) * u, h.y0 + (h.y1 - h.y0) * u) });
      }
      const lau = { duration: 2800, fill: 'forwards' };
      $('#congChu').animate([{ opacity: 1 }, { opacity: 0 }], { duration: 420, easing: 'ease-out', fill: 'forwards' });
      for (const e of $$('.vuon__ten, .vuon__ngay')) e.animate([{ opacity: 0, filter: nhe ? 'none' : 'blur(10px)' }, { opacity: 1, filter: 'none' }], { delay: 1700, duration: 1300, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' });
      vuon.animate([{ opacity: 0 }, { opacity: 1 }], { pseudoElement: '::after', delay: 1100, duration: 1700, easing: 'ease-out', fill: 'backwards' });
      ria.animate([{ opacity: 0 }, { opacity: 1, offset: .16 }, { opacity: 1, offset: .86 }, { opacity: 0 }], lau.duration);   // ảnh có hạn, nên lúc cổng đã mở rộng mà ảnh chưa phủ kín thì rìa mờ lấp vào
      const anhDi = canh.animate(kCanh, lau);
      await Promise.all([tuong.animate(kCong, lau).finished, anhDi.finished]);
      canh.style.transform = ''; anhDi.cancel();
    }
  } finally {
    canh.style.transform = '';
    cong.remove();
    thiep.inert = false;
    goc.classList.remove('khoa', 'mo');
    history.scrollRestoration = 'auto';           // đi xem bản đồ rồi quay lại thì về đúng chỗ đang đọc
    ria.remove();
    tenDoi.focus({ preventScroll: true });
  }
}
$('#moThiep').addEventListener('click', moCong);
oCong.addEventListener('click', moCong);

/* ---------- Album: xem ảnh lớn, vuốt ngang ---------- */
const xem = $('#xem'), dai = $('#xemDai'), anhAlbum = $$('#album a');
let dangXem = 0;
const denAnh = (i, muot) => dai.scrollTo({ left: i * dai.clientWidth, behavior: muot ? 'smooth' : 'auto' });
const ghiSo = () => $('#xemSo').textContent = `${dangXem + 1} / ${anhAlbum.length}`;
anhAlbum.forEach((a, i) => a.addEventListener('click', e => {
  if (e.metaKey || e.ctrlKey || !xem.showModal) return;
  e.preventDefault();
  if (!dai.children.length) dai.append(...anhAlbum.map(x => tao('div', {}, tao('img', { loading: 'lazy', decoding: 'async', alt: $('img', x).alt, src: x.href }))));
  xem.showModal(); goc.style.overflow = 'hidden';
  history.scrollRestoration = 'manual';         // xoay ngang máy lúc xem ảnh rồi đóng lại thì vẫn ở đúng tấm vừa xem
  history.pushState({ xem: 1 }, '');            // nút Quay lại của điện thoại thì đóng ảnh, không văng khỏi thiệp
  dangXem = i; denAnh(i); ghiSo();
}));
dai.addEventListener('scroll', () => { const i = Math.round(dai.scrollLeft / dai.clientWidth); if (i !== dangXem) { dangXem = i; ghiSo() } }, { passive: true });
const diAnh = b => denAnh(Math.min(anhAlbum.length - 1, Math.max(0, dangXem + b)), true);
xem.addEventListener('click', e => { const n = e.target.closest('button'); if (n) 'dong' in n.dataset ? xem.close() : diAnh(+n.dataset.di) });
xem.addEventListener('keydown', e => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); diAnh(e.key === 'ArrowLeft' ? -1 : 1) } });
xem.addEventListener('close', () => { goc.style.overflow = ''; anhAlbum[dangXem].focus({ preventScroll: true }); if (history.state?.xem) history.back() });
addEventListener('popstate', () => { if (xem.open) xem.close(); setTimeout(() => history.scrollRestoration = 'auto') });      // Safari khôi phục chỗ cuộn sau sự kiện này, nên đổi lại muộn một nhịp
addEventListener('resize', () => { if (xem.open) denAnh(dangXem) });

/* ---------- Xác nhận tham dự và lời chúc: gửi tới noiNhan trong thong-tin.js, chưa có nơi nhận thì ẩn cả phần này ---------- */
const form = $('#form'), baoTin = $('#bao'), nutGui = $('#gui'), oTen = $('#f-ten'), oSo = $('#f-so'), oLoi = $('#f-loi');
const CHO = bo(T.noiNhan), NHO = `thiep-cuoi:${khach}`, gon = v => v.replace(/\s+/g, ' ').trim().toLowerCase();
/* Máy này nhớ những câu đã gửi từ link này, mỗi tên một mã. Mở lại thiệp thì điền sẵn, gửi lại thì sửa đúng câu cũ, không bị đếm
   hai lần. Trả lời hộ người khác trên cùng máy thì tên khác, mã khác, không đè mất câu của người trước. */
const docNho = () => { try { return JSON.parse(localStorage.getItem(NHO)).filter(x => /^[a-f0-9]{32}$/.test(x.ma) && typeof x.ten === 'string') } catch { return [] } };
let daGui = docNho();
const nho = () => { try { localStorage.setItem(NHO, JSON.stringify(daGui.slice(-20))) } catch {} };
const cua = ten => daGui.find(x => gon(x.ten) === gon(ten));
const nhanNut = () => nutGui.textContent = quaLe ? 'Gửi lời chúc' : 'den' in (cua(oTen.value) || {}) ? 'Gửi lại nếu có thay đổi' : 'Gửi xác nhận';
const ketChao = den => $('#ketChao').textContent = den && !quaLe ? 'Hẹn gặp' : 'Cảm ơn';

$('#tra-loi').hidden = !CHO;
const cu = daGui.filter(x => 'den' in x).pop();
oTen.value = cu ? cu.ten : khach;
/* mời cả nhà hay từ hai người thì không đoán số người, để trống cho khách tự điền kẻo đếm thiếu chỗ */
if (/gia đình|cả nhà|vợ chồng|ông bà|anh chị|cô chú|thầy cô|chú thím|cậu mợ|(dì|cô) dượng|(ba|bố|cha) (mẹ|má)|hai bác|^nhà\s|^hai (em|cháu|bạn|anh|chị)(\s|$)|(^|\s)(và|cùng|với|các|gđ|-)(\s|$)|[&+,/]/iu.test(khach)) oSo.value = '';
if (quaLe) {                                    // qua ngày cưới: chỉ còn gửi lời chúc
  $('#h-tra-loi').textContent = 'Gửi lời chúc';
  $('#traLoiPhu').textContent = 'Quý khách có thể để lại lời chúc cho cô dâu, chú rể.';
  $('.phu', form).textContent = T.hienLoiChuc !== false ? '(sẽ hiện trên thiệp)' : '';
  $('#o-den').hidden = $('#o-so').hidden = true;
}
/* điền lại câu đã gửi: lúc mở thiệp, và khi khách gõ lại một tên đã trả lời trên máy này (trừ khi đang sửa dở) */
const soSan = oSo.value;
let hien;                                       // câu đã gửi đang hiện trong form
const ghiCau = c => { hien = c; if (!quaLe) $('#traLoiPhu').textContent = `${c.ten} đã báo ${c.den ? `sẽ đến, ${c.so} người` : 'không đến được'}. Nếu có thay đổi, xin sửa lại rồi gửi.` };
const dien = c => { ghiCau(c); oLoi.value = c.loi; if (!quaLe) { form.den.value = String(c.den); $('#o-so').hidden = !c.den; oSo.value = c.den ? c.so : soSan } };
if (cu) dien(cu);
ketChao(!cu || cu.den); nhanNut();

const loiO = (o, co) => { $('#' + o.getAttribute('aria-describedby')).hidden = !co; co ? o.setAttribute('aria-invalid', 'true') : o.removeAttribute('aria-invalid') };
const kepSo = () => { if (oSo.value) oSo.value = Math.min(20, Math.max(1, Math.round(+oSo.value) || 1)) };
$$('[data-buoc]').forEach(n => n.addEventListener('click', () => { oSo.value = (+oSo.value || 0) + +n.dataset.buoc; kepSo(); loiO(oSo, false) }));
oSo.addEventListener('change', kepSo);
oSo.addEventListener('input', () => loiO(oSo, false));
oTen.addEventListener('input', () => { loiO(oTen, false); nhanNut() });
oTen.addEventListener('change', () => {         // rời ô tên mới nạp: đang gõ "Hoa Lan" thì không nạp nhầm câu của "Hoa"
  const c = cua(oTen.value), nguyen = hien && oLoi.value.trim() === hien.loi && (quaLe || +form.den.value === hien.den && (!hien.den || +oSo.value === hien.so));
  if (nguyen && c && c.ma !== hien.ma && 'den' in c) { dien(c); loiO(oSo, false) }
});
$('#o-den').addEventListener('change', () => $('#o-so').hidden = form.den.value === '0');

const bao = (loai, chu) => { baoTin.dataset.loai = loai; baoTin.textContent = chu; baoTin.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }) };
let dangGui = false;
form.addEventListener('submit', async e => {
  e.preventDefault();
  if (dangGui) return;
  const ten = oTen.value.replace(/\s+/g, ' ').trim(), loi = oLoi.value.trim();
  const luu = docNho(); daGui = [...luu, ...daGui.filter(x => !luu.some(y => y.ma === x.ma))];      // có thể vừa gửi từ một tab khác
  let toi = cua(ten);
  const den = quaLe ? toi?.den ?? 2 : +form.den.value;       // 1 đến, 0 không đến, 2 chỉ gửi lời chúc sau ngày cưới
  if (!ten) { loiO(oTen, true); return oTen.focus() }
  if (!quaLe && den && !oSo.value) { loiO(oSo, true); return oSo.focus() }
  if (quaLe && !loi && !toi?.loi) { bao('loi', 'Xin viết đôi lời chúc trước khi gửi.'); return oLoi.focus({ preventScroll: true }) }
  const so = den === 1 ? quaLe ? toi.so : +oSo.value : 0;
  if (!toi) daGui.push(toi = { ten, ma: [...crypto.getRandomValues(new Uint8Array(16))].map(b => hai(b.toString(16))).join('') });
  nho();                                        // nhớ mã trước khi gửi: mạng chập chờn phải gửi lại thì vẫn là một câu
  const goi = new URLSearchParams(new FormData(form)), dut = new AbortController(), hen = setTimeout(() => dut.abort(), 45000);      // mạng treo thì thôi chờ, báo để khách gửi lại
  for (const [k, v] of Object.entries({ ten, den, so, loi, nha, ma: toi.ma })) goi.set(k, v);
  dangGui = true; nutGui.setAttribute('aria-disabled', 'true'); nutGui.textContent = 'Đang gửi…'; baoTin.textContent = '';
  try {
    const tl = await fetch(CHO, { method: 'POST', body: goi, signal: dut.signal }), kq = await tl.json();
    if (!kq.ok) throw new Error(kq.loi);
    if (T.hienLoiChuc !== false) { dsLoi = [...(loi ? [{ ten, loi }] : []), ...dsLoi.filter(x => x.ten !== toi.ten || x.loi !== toi.loi)]; veLoiChuc() }
    const moi = { ma: toi.ma, ten, den, so, loi };
    daGui = [...daGui.filter(x => x !== toi), moi]; nho();
    ghiCau(moi); ketChao(den);
    bao('xong', quaLe ? `Đã gửi. Cảm ơn ${ten}!` : den ? `Đã gửi. Cảm ơn ${ten}, hẹn gặp ở ngày vui!` : `Đã gửi. Cảm ơn ${ten} đã báo tin cho hai gia đình.`);
  } catch {
    const goiAi = lienHe.find(l => !chuaDien(l.soDienThoai));
    bao('loi', location.protocol === 'file:' ? 'Đang mở thiệp trực tiếp trên máy nên chưa gửi được. Đưa thiệp lên server có PHP thì phần này chạy.'
      : `Chưa gửi được. Xin quý khách thử lại${goiAi ? `, hoặc gọi ${bo(goiAi.ten).toLowerCase()} theo số ${bo(goiAi.soDienThoai)}` : ' giúp chúng tôi'}.`);
  } finally { clearTimeout(hen); dangGui = false; nutGui.removeAttribute('aria-disabled'); nhanNut() }
});

let dsLoi = [], soHien = 9;
function veLoiChuc() {
  $('#loiChuc').hidden = !dsLoi.length;
  $('#dsLoiChuc').replaceChildren(...dsLoi.slice(0, soHien).map(x => tao('li', {}, tao('p', {}, x.loi), tao('strong', {}, x.ten))));
  $('#xemThem').hidden = dsLoi.length <= soHien;
}
$('#xemThem').addEventListener('click', () => { soHien += 12; veLoiChuc() });
if (CHO && T.hienLoiChuc !== false && location.protocol !== 'file:')
  fetch(CHO).then(r => r.json()).then(kq => { if (Array.isArray(kq.ds)) { dsLoi = [...dsLoi, ...kq.ds]; veLoiChuc() } }).catch(() => {});

/* ---------- Nhãn bản nháp: liệt kê chỗ còn trong ngoặc vuông ---------- */
{
  const TEN = { ten: 'tên', hoTen: 'họ tên', vaiVe: 'thứ bậc', cha: 'tên cha', me: 'tên mẹ', diaChi: 'địa chỉ', ngay: 'ngày', amLich: 'ngày âm lịch', gio: 'giờ', ghiChu: 'ghi chú', noi: 'nơi tổ chức', banDo: 'link bản đồ', toaDo: 'toạ độ', soDienThoai: 'số điện thoại' };
  const nhom = [['Chú rể', T.chuRe], ['Cô dâu', T.coDau], ...(T.suKien || []).map(s => [bo(s.ten), s]), ...(T.lienHe || []).map(l => [`Điện thoại ${bo(l.ten).toLowerCase()}`, l])]
    .map(([ten, o]) => [ten, Object.entries(o || {}).filter(([, v]) => chuaDien(v)).map(([k]) => TEN[k] || k)]).filter(([, v]) => v.length);
  let dong = nhom.map(([ten, v]) => `${ten}: ${v.join(', ')}`), dem = nhom.reduce((s, [, v]) => s + v.length, 0);
  const dauTrang = [document.title, ...$$('meta[property^="og:"]').map(m => m.content)].filter(chuaDien).length;
  if (dauTrang) {
    const o = location.protocol === 'file:' ? 'địa chỉ web thật của thiệp' : new URL('.', location.href).href.replace(/\/$/, '');
    dong.push(`Đầu file index.html, dòng og:image: thay cụm trong ngoặc vuông bằng ${o} để Zalo, Facebook hiện ảnh`); dem += dauTrang;
  }
  dong = [...loiDien, ...dong]; dem += loiDien.length;
  if (dem) document.body.append(tao('details', { className: 'nhap' }, tao('summary', {}, `Bản nháp: còn ${dem} chỗ cần điền`), tao('ul', {}, ...dong.map(d => tao('li', {}, d)))));
  document.title = `Thiệp cưới ${tenRe} & ${tenDau}`;
}
T.daChay = true;      // chạy trọn tới đây; không thì index.html hiện thiệp dạng chữ
})();
