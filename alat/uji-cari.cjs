/* alat/uji-cari.cjs - Pencarian Beranda (seluruh isi: Arab, latin, Indonesia) dan Pengaturan (sampai tiap pilihan).
     PC=<puppeteer-core> node alat/uji-cari.cjs [http://localhost:8766/] [folder foto] */
const pc = require(process.env.PC || 'puppeteer-core');
const A = (process.argv[2] || 'http://localhost:8766/').replace(/\/?$/, '/'),
  F = process.argv[3];
const T = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  const br = await pc.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', headless: true, args: ['--no-sandbox'] });
  const p = await br.newPage(),
    galat = [];
  p.on('pageerror', (e) => galat.push(e.message));
  await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await p.evaluateOnNewDocument(() => setInterval(() => document.querySelectorAll('.back-d').forEach((e) => e.remove()), 100));
  let ok = 0,
    no = 0;
  const cek = (n, b, k = '') => (b ? ok++ : no++, console.log((b ? 'ok    ' : 'GAGAL ') + n, k));
  const foto = (n) => F && p.screenshot({ path: `${F}/cari-${n}.png` });
  const isi = async (kolom, q) => {
    await p.evaluate((k, q) => { const e = document.querySelector(k); e.focus(); e.value = q; e.dispatchEvent(new Event('input', { bubbles: true })); }, kolom, q);
    await T(450);
    return p.evaluate(() => [...document.querySelectorAll('.cr-r')].map((r) => r.getAttribute('href') + ' | ' + r.innerText.replace(/\n/g, ' ')));
  };
  await p.goto(A + '#/', { waitUntil: 'networkidle2' });
  await T(700);
  const sr = await p.$('#sr');
  await sr.tap();
  await T(900);
  cek('layar pencarian terbuka dengan saran', await p.evaluate(() => document.querySelectorAll('#sl [data-crq]').length > 3 && !document.querySelector('#view .hero')?.offsetParent));
  await foto('kosong');
  await p.waitForFunction('CARIQ > 1', { timeout: 30000 });
  await T(1500);
  cek('teks ayat Al-Qur\'an termuat', await p.evaluate('CARIQ == 2 && CARIX.length > 9000'), await p.evaluate('cariIndeks().length'));
  const uji = [
    ['Arab tanpa harakat (ayat kursi)', 'الله لا اله الا هو الحي القيوم', '#/quran/2/255'],
    ['Arab berharakat (bait)', 'طَلَعَ الْبَدْرُ عَلَيْنَا', '#/maulid/amaliyah/6'],
    ['latin bait', 'wakfina kullal balaya', '#/maulid/amaliyah/6'],
    ['latin ejaan lain', 'in kila zurtum', 'in-qila-zurtum'],
    ['latin ayat', 'qul huwa allahu ahad', '#/quran/112/1'],
    ['terjemah ayat', 'jalan yang lurus', '#/quran/1/6'],
    ['surah', 'yasin', '#/quran/36'],
    ['shalawat = sholawat', 'shalawat', '#/sholawat'],
    ['doa', 'sebelum makan', '#/bacaan/d/0/2'],
    ['hadis Arab', 'انما الاعمال بالنيات', '#/hadits'],
    ['bab kitab', 'rukun puasa', '#/kitab/'],
    ['pengaturan', 'tema', '#/pengaturan/tampilan/tema'],
    ['salah ketik', 'tasbeh', '#/tasbih'],
  ];
  for (const [n, q, h] of uji) {
    const R = await isi('#sr', q);
    cek(n, R.some((x) => x.includes(h)), `${q} -> ${R.length} baris; ${(R.find((x) => x.includes(h)) || R[0] || '-').slice(0, 90)}`);
    if (['Arab berharakat (bait)', 'terjemah ayat', 'bab kitab'].includes(n)) await foto(n.split(' ')[0]);
  }
  const lama = await p.evaluate(() => ['ya', 'allah', 'puasa', 'الله', 'bismillah'].map((q) => { const t = performance.now(); cariHasil(q); return Math.round(performance.now() - t); }));
  cek('pencarian cepat', Math.max(...lama) < 250, lama.join(', ') + ' ms');
  cek('tanpa hasil', (await isi('#sr', 'zzxxqqw')).length == 0);
  await isi('#sr', 'wakfina kullal balaya');
  await (await p.$('.cr-r[href="#/maulid/amaliyah/6"]')).tap();
  await T(2600);
  cek('bait yang dicari digulir ke tengah', await p.evaluate(() => { const e = [...document.querySelectorAll('#view .ay2')].find((a) => a.querySelector('.n')?.textContent == '21'), r = e?.getBoundingClientRect(); return !!r && r.top > 0 && r.bottom < innerHeight; }));
  await foto('sorot');
  await p.goto(A + '#/pengaturan', { waitUntil: 'networkidle2' });
  await T(900);
  await (await p.$('#setq')).tap();
  await T(900);
  for (const [q, h] of [['gelap', '#/pengaturan/tampilan/tema'], ['tasbih melayang', '#/pengaturan/tampilan/tasbih'], ['adzan', '#/pengaturan/salat/adzan'], ['mikrofon', '#/pengaturan/izin'], ['huruf arab', '#/pengaturan/tampilan/']]) {
    const R = await isi('#setq', q);
    cek('pengaturan: ' + q, R.some((x) => x.includes(h)), (R.find((x) => x.includes(h)) || R[0] || '-').slice(0, 100));
    if (q == 'gelap') await foto('setelan');
  }
  await isi('#setq', 'gelap');
  await (await p.$('.cr-r[href="#/pengaturan/tampilan/tema"]')).tap();
  await T(1800);
  cek('hasil membuka subhalamannya', await p.evaluate(() => location.hash == '#/pengaturan/tampilan/tema'));
  await foto('sorot2');
  await p.goto(A + '#/pengaturan', { waitUntil: 'networkidle2' });
  await T(700);
  await (await p.$('#setq')).tap();
  await T(900);
  cek('pencarian terakhir diingat', await p.evaluate(() => document.querySelector('#setl [data-crq]')?.innerText.trim() == 'gelap'));
  await (await p.$('.cr-x:not([hidden])')).tap();
  await T(400);
  cek('Batal mengembalikan halaman', await p.evaluate(() => !!document.querySelector('.setg')?.offsetParent && !document.querySelector('#setl').innerHTML));
  cek('tanpa galat', !galat.length, galat.slice(0, 3).join(' | '));
  console.log(`Total: ${ok + no}, lulus: ${ok}, gagal: ${no}`);
  await br.close();
  process.exit(no ? 1 : 0);
})().catch((e) => { console.log('GAGAL', e.message); process.exit(1); });
