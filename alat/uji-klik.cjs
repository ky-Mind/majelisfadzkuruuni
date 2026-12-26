/* alat/uji-klik.cjs - Kelembutan gerakan klik: pindah halaman, kembali, tab, dan tombol Berikutnya harus mengikuti pegas
   rak Perpustakaan (GERAK.pegas), dan ketukan cepat di tengah gerakan tidak boleh hilang.
     PC=<puppeteer-core> node alat/uji-klik.cjs [http://localhost:8766/] */
const pc = require(process.env.PC || 'puppeteer-core');
const ASAL = (process.argv[2] || 'http://localhost:8766/').replace(/\/?$/, '/');
const T = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  const br = await pc.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', headless: true, args: ['--no-sandbox'] });
  const pg = await br.newPage();
  const galat = [];
  pg.on('pageerror', (e) => galat.push(e.message));
  await pg.setViewport({ width: 375, height: 812, isMobile: true, hasTouch: true });
  await pg.goto(ASAL + '#/menu', { waitUntil: 'networkidle2' });
  await T(800);
  await pg.evaluate(() => document.querySelectorAll('.back-d').forEach((e) => e.remove()));
  await T(700);
  let lulus = 0,
    gagal = 0;
  const cek = (n, ok, ket = '') => {
    ok ? lulus++ : gagal++;
    console.log((ok ? 'ok    ' : 'GAGAL ') + n, ket);
  };
  const titik = (s) =>
    pg.evaluate((s) => {
      /* Dialog "diperbarui" bisa muncul kapan saja di peramban baru */
      document.querySelectorAll('.back-d').forEach((e) => e.remove());
      const e = [...document.querySelectorAll(s)].find((x) => x.getBoundingClientRect().width);
      e.scrollIntoView({ block: 'center' });
      const r = e.getBoundingClientRect();
      return [r.left + r.width / 2, r.top + r.height / 2];
    }, s);
  /* Catat geseran elemen (persen lebar) tiap frame, bandingkan dengan pegas */
  const ukur = async (nama, klik, sel) => {
    const p = await titik(klik);
    await pg.evaluate((sel) => {
      const S = [];
      window.__u = new Promise((f) => {
        const t0 = performance.now(),
          l = () => {
            const e = document.querySelector(sel),
              a = e && e.getAnimations().find((x) => x.effect.getKeyframes().some((k) => k.transform && k.transform != 'none'));
            /* jam animasinya sendiri, supaya waktu menyusun halaman di frame pertama tidak ikut terhitung */
            if (a && a.currentTime != null) S.push([a.currentTime, Math.abs(new DOMMatrix(getComputedStyle(e).transform).m41 / (e.offsetWidth + (e.matches('.tpeek') ? SELA : 0)))]);
            if (performance.now() - t0 < 1700) requestAnimationFrame(l);
            else f(S);
          };
        requestAnimationFrame(l);
      });
    }, sel);
    await pg.touchscreen.tap(p[0], p[1]);
    const r = await pg.evaluate(async () => {
      const S = await window.__u,
        w = GERAK.pegas,
        x = (t) => 1 - (1 + w * t) * Math.exp(-w * t),
        turun = S[0] && S[0][1] > 0.5;
      let beda = 0,
        lama = 0;
      S.forEach(([t, m]) => {
        lama = Math.max(lama, t);
        if (t < GERAK.maju) beda = Math.max(beda, Math.abs((turun ? 1 - m : m) - x(t / 1000) / x(GERAK.maju / 1000)));
      });
      return { frame: S.length, lama: Math.round(lama), beda: +beda.toFixed(3) };
    });
    cek(nama, r.frame > 20 && r.beda < 0.03 && r.lama > 560 && r.lama < 650, JSON.stringify(r));
  };
  await ukur('buka halaman', '#view a[href="#/perpustakaan"]', '#view');
  await ukur('kembali', '#view .bk', '.vlama');
  await ukur('buka Tahlil', '#view a[href^="#/tahlil"]', '#view');
  await ukur('ketuk tab', '#view .tabs [data-tab]:not(.on)', '.tpeek:not(.tsiap)');
  /* Ketukan cepat */
  const tab = () => pg.evaluate(() => document.querySelector('#view .tabs [data-tab].on').textContent.trim());
  const awal = await tab();
  let q = await titik('#view .tabs [data-tab]:not(.on)');
  await pg.touchscreen.tap(q[0], q[1]);
  await T(200);
  q = await titik('#view .tabs [data-tab]:not(.on)');
  await pg.touchscreen.tap(q[0], q[1]);
  await T(1300);
  cek('tab diketuk lagi di tengah gerakan', (await tab()) == awal, awal);
  const k = await titik('#view .bk');
  await pg.touchscreen.tap(k[0], k[1]);
  await T(420);
  const m = await titik('#view a[href="#/perpustakaan"]');
  await pg.touchscreen.tap(m[0], m[1]);
  await T(1600);
  const s = await pg.evaluate(() => [location.hash, document.querySelectorAll('.vlama,.vgelap').length, document.querySelector('#app').className]);
  cek('menu diketuk sebelum gerakan kembali selesai', s[0] == '#/perpustakaan' && !s[1] && !/vtr|vtahan/.test(s[2]), JSON.stringify(s));
  /* Menu bawah: isi bergeser searah letak menunya, menu bawah diam, ketukan beruntun sampai di tujuan terakhir */
  await pg.evaluate(() => (location.hash = '#/'));
  await T(1200);
  const N = await pg.evaluate(() => tataNavR());
  const nav = (r) => `#nav a[data-r="${r}"]`;
  await ukur('menu bawah ke kanan', nav(N[1]), '#view');
  await ukur('menu bawah ke kiri', nav(N[0]), '#view');
  const y0 = await titik(nav(N[1])), y1 = await titik(nav(N[2]));
  await pg.touchscreen.tap(y0[0], y0[1]);
  await T(200);
  const tengah = await pg.evaluate(() => [Math.sign(new DOMMatrix(getComputedStyle(document.querySelector('#view')).transform).m41), document.querySelector('#nav').getAnimations().length]);
  await pg.touchscreen.tap(y1[0], y1[1]);
  await T(1500);
  const akhir = await pg.evaluate(() => [location.hash, document.querySelectorAll('.vlama').length, document.querySelector('#app').className]);
  cek('menu bawah diketuk beruntun', tengah[0] == 1 && !tengah[1] && akhir[0] == '#/' + N[2] && !akhir[1] && !akhir[2], JSON.stringify([tengah, akhir]));
  /* Tombol Berikutnya di halaman bacaan */
  await pg.evaluate(() => (location.hash = '#/maulid/amaliyah/0'));
  await T(2500);
  if (await pg.$('#view .pnav [data-nx]')) {
    const h0 = await pg.evaluate(() => location.hash);
    const n = await titik('#view .pnav [data-nx]');
    const t0 = Date.now();
    await pg.touchscreen.tap(n[0], n[1]);
    await pg.waitForFunction((h) => location.hash != h, { timeout: 4000, polling: 'raf' }, h0).catch(() => {});
    const d = Date.now() - t0;
    cek('tombol Berikutnya', d > 560 && d < 1150, d + ' ms');
  } else cek('tombol Berikutnya', false, 'tidak ada .pnav');
  cek('tanpa galat JS', !galat.length, galat.join(' | '));
  console.log(`Total: ${lulus + gagal}, lulus: ${lulus}, gagal: ${gagal}`);
  await br.close();
  process.exit(gagal ? 1 : 0);
})();
