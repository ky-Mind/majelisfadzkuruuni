/* alat/uji-kata.cjs - Kata Mutiara: mahfuzhat per tema, kartu bagikan, salin, pencarian, dan kartu ayat tetap utuh.
     PC=<puppeteer-core> node alat/uji-kata.cjs [http://localhost:8766/] [folder foto] */
const pc = require(process.env.PC || 'puppeteer-core');
const A = (process.argv[2] || 'http://localhost:8766/').replace(/\/?$/, '/'),
  F = process.argv[3],
  T = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  const br = await pc.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', headless: true, args: ['--no-sandbox'] });
  let ok = 0,
    no = 0;
  const galat = [];
  const cek = (n, b, k = '') => (b ? ok++ : no++, console.log((b ? 'ok    ' : 'GAGAL ') + n, k));
  const p = await br.newPage();
  p.on('pageerror', (e) => galat.push(e.message));
  await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await p.goto(A + '#/mutiara', { waitUntil: 'networkidle2' });
  await T(3500);
  await p.evaluate(() => {
    document.querySelectorAll('.back-d').forEach((e) => e.remove());
    window.__u = [];
    HTMLAnchorElement.prototype.click = function () {
      __u.push(this.download);
    };
    window.__s = '';
    navigator.clipboard.writeText = async (t) => void (__s = t);
  });
  const foto = (n) => F && p.screenshot({ path: `${F}/${n}.png` });
  const jml = () => p.$$eval('#mtl .mtk', (L) => L.length);
  const n = await jml();
  cek('lebih dari 100 kata tampil', n > 100, n);
  cek('tanpa mahfuzhat kembar', await p.evaluate(() => new Set(MAHF.map((m) => m.ar)).size == MAHF.length && MAHF.every((m) => m.ar && m.lt && m.t)));
  await foto('kata1');
  await p.evaluate(() => document.querySelector('[data-mtg=Waktu]').click());
  cek('saring tema', (await jml()) == (await p.evaluate(() => MAHFUZHAT.Waktu.length)), await jml());
  const buka = async (jenis) => {
    await p.evaluate(() => document.querySelector('[data-mtsh]').click());
    await T(400);
    await p.evaluate((j) => document.querySelector(`[data-kj=${j}]`).click(), jenis);
    await T(500);
  };
  await p.evaluate(() => document.querySelector('[data-mtsh]').click());
  await T(700);
  await foto('kata2');
  cek('lembar bagikan: Gambar, Teks, Salin', (await p.$$('[data-kj]')).length == 3);
  await p.evaluate(() => document.querySelector('.kt2-jenis').remove());
  await buka('s');
  cek('salin lengkap', await p.evaluate(() => __s.includes('Al-waqtu') && __s.includes('Mahfuzhat')), await p.evaluate(() => __s.slice(0, 40)));
  const kartu = async (nama) => {
    await buka('g');
    await p.evaluate(() => document.querySelectorAll('[data-k2l]')[1].click());
    await T(1500);
    await foto(nama);
    const s = await p.$eval('#k2pv .kk', (e) => ({ t: e.innerText, h: e.querySelector('.isi').scrollHeight }));
    await p.evaluate(() => document.querySelector('[data-k2s]').click());
    await T(1800);
    const u = await p.evaluate(() => __u.pop() || '');
    await p.evaluate(() => document.querySelector('.kt2').remove());
    return { ...s, u };
  };
  const a = await kartu('kata3');
  cek('kartu mahfuzhat tanpa "berfirman"', !a.t.includes('berfirman') && a.t.includes('Mahfuzhat · Waktu') && a.u.startsWith('kata-mutiara-'), a.u);
  await p.evaluate(() => document.querySelector('[data-mtg=Harian]').click());
  const b = await kartu('kata4');
  cek('kartu kata harian', b.t.includes('Kata Mutiara') && b.u.endsWith('.png'), b.u);
  /* Semua kartu muat pada ukuran bawaan */
  const luber = await p.evaluate(() => {
    const L = [...MAHF].sort((x, y) => y.ar.length + y.t.length - x.ar.length - x.t.length).slice(0, 5);
    return L.map((m) => m.ar.length + '/' + m.t.length).join(' ');
  });
  await p.evaluate(() => {
    const m = [...MAHF].sort((x, y) => y.ar.length + y.t.length - x.ar.length - x.t.length)[0];
    bagikanAyat({ ar: m.ar, lt: m.lt, tr: m.t, ref: 'x', kata: 1, berkas: 'x' }, '');
    document.querySelector('[data-kj=g]').click();
    document.querySelectorAll('[data-k2l]')[1].click();
  });
  await T(1500);
  cek('kata terpanjang muat di kartu', await p.$eval('#k2pv .isi', (e) => e.scrollHeight <= 1080 && e.firstElementChild.offsetTop >= 0), luber);
  await foto('kata5');
  await p.evaluate(() => document.querySelector('.kt2').remove());
  /* Kartu ayat tetap seperti semula */
  await p.evaluate(() => {
    bagikanAyat({ n: 1, k: 2, ar: 'اَلْحَمْدُ لِلّٰهِ رَبِّ الْعٰلَمِيْنَ', lt: 'al-ḥamdu', tr: 'Segala puji', ref: 'QS. Al-Fatihah 1: Ayat 2' }, 'x');
    document.querySelector('[data-kj=g]').click();
    document.querySelectorAll('[data-k2l]')[1].click();
  });
  await T(3000);
  const q = await p.$eval('.kt2', (e) => e.innerText + e.querySelector('#k2pv').innerText + e.querySelectorAll('[data-k2c]').length);
  cek('kartu ayat tetap utuh', q.includes('berfirman') && q.includes('(QS. Al-Fatihah 1: Ayat 2)') && q.endsWith('5'));
  const c = await p.evaluate(async () => {
    const h = (x) => cariHasil(x);
    return JSON.stringify([h('man jadda wajada'), h('من جد وجد'), h('mahfudzat waktu')]).includes('bersungguh');
  }).catch((e) => e.message);
  cek('muncul di pencarian', c === true, c);
  cek('tanpa galat', !galat.length, galat.join(' | '));
  console.log(`Total: ${ok + no}, lulus: ${ok}, gagal: ${no}`);
  await br.close();
  process.exit(no ? 1 : 0);
})().catch((e) => { console.log('GAGAL', e.message); process.exit(1); });
