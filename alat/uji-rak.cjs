/* alat/uji-rak.cjs - Tes otomatis halaman Perpustakaan (js/pages/perpustakaan.js) di HP tiruan 375×812, sentuhan asli.
   Jalankan dengan server lokal aplikasi menyala:
     PC=<puppeteer-core> node alat/uji-rak.cjs [http://localhost:8766/] [folder foto] */
const pc = require(process.env.PC || 'puppeteer-core');
const ASAL = (process.argv[2] || 'http://localhost:8766/').replace(/\/?$/, '/'),
  FOTO = process.argv[3];
const T = (ms) => new Promise((r) => setTimeout(r, ms));
let ok = 0,
  no = 0;
const cek = (n, c, x = '') => {
  c ? ok++ : no++;
  console.log(c ? 'ok   ' : 'GAGAL', n, x);
};
(async () => {
  const br = await pc.launch({
      executablePath: process.env.CHROME || '/usr/bin/google-chrome',
      headless: true,
      args: ['--no-sandbox'],
    }),
    pg = await br.newPage(),
    er = [];
  pg.on('pageerror', (e) => er.push(e.message));
  await pg.setViewport({ width: 375, height: 812, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  await pg.goto(ASAL + '#/', { waitUntil: 'networkidle2' });
  const bersih = () => pg.evaluate(() => document.querySelectorAll('.back-d').forEach((e) => e.remove()));
  const foto = (n) => FOTO && pg.screenshot({ path: `${FOTO}/${n}.png` });
  const ke = async (h) => {
    await pg.evaluate((h) => (location.hash = h), h);
    await T(900);
    await bersih();
  };
  /* Dialog (diperbarui, pasang aplikasi) muncul beberapa detik setelah dibuka: ditutup dulu di Beranda. Menutupnya di
     tengah tes membuat aplikasi mundur satu langkah riwayat (js/core/overlay.js) */
  for (let sepi = 0; sepi < 8; ) {
    await T(500);
    sepi = (await pg.evaluate(() => document.querySelectorAll('.back-d').length)) ? 0 : sepi + 1;
    if (!sepi) await bersih();
  }
  const c = await pg.createCDPSession();
  const usap = async (x1, x2, y, y2 = y, langkah = 14) => {
    await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: x1, y }] });
    for (let i = 1; i <= langkah; i++) {
      await c.send('Input.dispatchTouchEvent', {
        type: 'touchMove',
        touchPoints: [{ x: x1 + ((x2 - x1) * i) / langkah, y: y + ((y2 - y) * i) / langkah }],
      });
      await T(16);
    }
    await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await diam();
  };
  /* Gambar buku menyusul geseran: tunggu sampai tidak ada yang bergerak lagi */
  const diam = () =>
    pg.evaluate(async () => {
      const s = () => [...document.querySelectorAll('#view .pustk-b')].map((b) => b.style.transform).join();
      let a = s(),
        sama = 0;
      for (let i = 0; i < 60 && sama < 4; i++) {
        await new Promise((f) => setTimeout(f, 80));
        const b = s();
        sama = a == b ? sama + 1 : 0;
        a = b;
      }
    });
  const rak = (id) =>
    pg.evaluate((id) => {
      const r = document.querySelector(`#view [data-rak="${id}"]`);
      if (!r) return null;
      const g = r.querySelector('.pustk-g'),
        q = g.getBoundingClientRect(),
        w = [...r.querySelectorAll('.pustk-c')].map((e) => e.getBoundingClientRect());
      return {
        nomor: r.querySelector('.pustk-x small').textContent,
        judul: r.querySelector('.pustk-x b').textContent,
        y: q.top + q.height / 2,
        geser: g.scrollLeft,
        tengah: Math.max(...w.map((z) => z.width)),
        off: Math.abs(w.reduce((a, z) => (z.width > a.width ? z : a)).left + Math.max(...w.map((z) => z.width)) / 2 - innerWidth / 2),
        href: r.querySelector('.pustk-u').getAttribute('href'),
      };
    }, id);

  await ke('#/menu');
  cek('tombol Perpustakaan di Semua Menu', await pg.evaluate(() => !!document.querySelector('#view a[href="#/perpustakaan"]')));
  await foto('rak-menu');
  await pg.evaluate(() => document.querySelector('#view a[href="#/perpustakaan"]').click());
  await T(900);
  const isi = await pg.evaluate(() => ({
    rak: [...document.querySelectorAll('#view .pustk')].map((r) => r.dataset.rak + ':' + r.querySelectorAll('.pustk-b').length),
    kurang: KITAB_DAFTAR.filter((k) => k.berkas && !document.querySelector(`#view .pustk-b[href="${k.teks ? '#/maulid/' + k.teks : '#/kitab/' + k.id}"]`)).map((k) => k.id),
    lebar: document.querySelector('#view').scrollWidth > document.querySelector('#view').clientWidth,
  }));
  cek('semua kitab ada di rak', !isi.kurang.length && !isi.rak.some((x) => x.startsWith('lain')), isi.rak.join(' ') + isi.kurang);
  cek('halaman tidak melebar', !isi.lebar);
  await foto('rak-1');
  let a = await rak('fikih');
  await pg.evaluate((id) => document.querySelector(`#view [data-rak="${id}"]`).scrollIntoView({ block: 'center' }), 'fikih');
  await T(200);
  a = await rak('fikih');
  cek('buku pertama menghadap depan, di tengah', a.nomor.startsWith('1 /') && a.tengah > 130 && a.off < 25, JSON.stringify(a));
  await usap(300, 140, a.y);
  let b = await rak('fikih');
  cek('geser kiri memajukan buku', parseInt(b.nomor) > 1 && b.tengah > 130, b.nomor + ' ' + b.judul);
  await foto('rak-2');
  const jarak = await pg.evaluate(() => RAKL);
  cek('berhenti pas di satu buku', Math.abs(b.geser / jarak - Math.round(b.geser / jarak)) < 0.05, b.geser);
  await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 250, y: b.y }] });
  for (let i = 1; i <= 8; i++) {
    await c.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: 250 - i * 5, y: b.y }] });
    await T(16);
  }
  await foto('rak-tengah');
  await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await diam();
  for (let i = 0; i < 4; i++) await usap(80, 330, b.y, b.y, 6);
  b = await rak('fikih');
  cek('geser kanan di buku pertama tidak keluar halaman', !!b && b.nomor.startsWith('1 /'), b && b.nomor);
  if (!b) await ke('#/perpustakaan');
  for (let i = 0; i < 5; i++) await usap(300, 60, a.y, a.y, 6);
  b = await rak('fikih');
  cek('geser kiri di buku terakhir tetap di rak', b && /^(\d+) \/ \1$/.test(b.nomor), b && b.nomor);
  for (let i = 0; i < 4; i++) await usap(80, 330, a.y, a.y, 6);
  const punggung = await pg.evaluate(() => {
    const r = document.querySelector('#view [data-rak="fikih"] .pustk-b[data-i="2"] .pustk-p').getBoundingClientRect();
    return [r.left + r.width / 2, r.top + r.height / 2];
  });
  await pg.touchscreen.tap(...punggung);
  await T(1500);
  b = await rak('fikih');
  cek('ketuk punggung menampilkan sampulnya', b && b.nomor.startsWith('3 /'), b && b.nomor);
  /* Tombol: putaran buku tujuan direkam tiap frame; harus halus (tanpa lompatan) dan cukup lama terasa */
  const rekam = async (aksi, lama = 2200) => {
    await pg.evaluate((lama) => {
      const r = document.querySelector('#view [data-rak="fikih"]'),
        S = [],
        t0 = performance.now();
      window.__rekam = (async () => {
        while (performance.now() - t0 < lama) {
          /* jam frame yang sama dengan animasinya, supaya frame yang terlewat tidak terbaca sebagai lompatan */
          const t = await new Promise((f) => requestAnimationFrame(f));
          S.push([t - t0, [...r.querySelectorAll('.pustk-b')].map((b) => +b.style.transform.match(/rotateY\((-?[\d.]+)/)[1])]);
        }
        let lompat = 0,
          awal = 0,
          akhir = 0;
        for (let i = 1; i < S.length; i++) {
          const d = Math.max(...S[i][1].map((x, k) => Math.abs(x - S[i - 1][1][k])));
          if (d > 0.05) {
            akhir = S[i][0];
            awal = awal || akhir;
          }
          lompat = Math.max(lompat, d / Math.max(1, Math.max(S[i][0] - S[i - 1][0], i > 1 ? S[i - 1][0] - S[i - 2][0] : 0) / 16.7));
        }
        return { lompat: +lompat.toFixed(1), lama: Math.round(akhir - awal) };
      })();
    }, lama);
    await aksi();
    return pg.evaluate(() => window.__rekam);
  };
  const klik = (kali) => () =>
    pg.evaluate((kali) => {
      const t = document.querySelector('#view [data-rak="fikih"] .pustk-n[data-g="1"]');
      for (let i = 0; i < kali; i++) setTimeout(() => t.click(), i * 150);
    }, kali);
  const h1 = await rekam(klik(1));
  b = await rak('fikih');
  cek('tombol berikutnya', b.nomor.startsWith('4 /'), b.nomor);
  cek('gerakan tombol halus', h1.lompat < 8 && h1.lama > 600 && h1.lama < 1500, JSON.stringify(h1));
  const h2 = await rekam(klik(3));
  b = await rak('fikih');
  cek('tombol ditekan 3x beruntun', b.nomor.startsWith('7 /') && Math.abs(b.geser - 6 * jarak) < 1, b.nomor + ' ' + JSON.stringify(h2));
  /* Geseran jari & tarikan tetikus: selembut tombol, tidak menempel ke tangan */
  const h3 = await rekam(() => usap(80, 330, b.y, b.y, 8), 3500);
  cek('geseran jari cepat tetap lembut', h3.lompat < 7.5 && h3.lama > 700, JSON.stringify(h3));
  await pg.evaluate(() => document.querySelector('#view [data-rak="fikih"] .pustk-b[data-i="5"]').click());
  await diam();
  let m0 = await rak('fikih');
  const h4 = await rekam(async () => {
    await pg.mouse.move(120, m0.y);
    await pg.mouse.down();
    for (let i = 1; i <= 6; i++) {
      await pg.mouse.move(120 + i * 22, m0.y);
      await T(16);
    }
    await pg.mouse.up();
  }, 3500);
  let m1 = await rak('fikih');
  cek('tarikan tetikus lembut dan pas di satu buku', h4.lompat < 7.5 && h4.lama > 700 && parseInt(m1.nomor) == parseInt(m0.nomor) - 3 && m1.geser % jarak == 0, m0.nomor + ' -> ' + m1.nomor + ' ' + JSON.stringify(h4));
  await pg.evaluate(() => document.querySelector('#view [data-rak="fikih"] .pustk-b[data-i="3"]').click());
  await diam();
  b = await rak('fikih');
  await pg.touchscreen.tap(187, b.y);
  await T(1500);
  cek('ketuk sampul membuka kitab', (await pg.evaluate(() => location.hash)) == b.href, b.href);
  await bersih();
  await pg.evaluate(() => history.back());
  await T(1200);
  const d = await rak('fikih');
  cek('kembali tetap di buku yang sama', d && d.nomor == b.nomor && d.tengah > 130, d && d.nomor);
  const y0 = await pg.evaluate(() => document.querySelector('#view').scrollTop);
  await usap(190, 190, 500, 250);
  cek('menggulir ke bawah di atas rak', (await pg.evaluate(() => document.querySelector('#view').scrollTop)) > y0 + 100);
  await foto('rak-3');
  await pg.evaluate(() => { S.theme = 'dark'; accent(); });
  await T(200);
  await foto('rak-gelap');
  const tujuan = await pg.evaluate(() => [...document.querySelectorAll('#view .pustk-b')].map((x) => x.getAttribute('href')));
  cek('alamat tiap buku berbeda', new Set(tujuan).size == tujuan.length, tujuan.length);
  await pg.setViewport({ width: 1100, height: 800 });
  await ke('#/menu');
  await ke('#/perpustakaan');
  const e = await rak('nahwu');
  await pg.mouse.move(600, e.y > 700 ? 300 : e.y);
  await foto('rak-desktop');
  cek('tanpa galat JS', !er.length, er.slice(0, 3).join(' | '));
  console.log(`Total: ${ok + no}, lulus: ${ok}, gagal: ${no}`);
  await br.close();
  process.exit(no ? 1 : 0);
})().catch((e) => {
  console.log('RUSAK', e);
  process.exit(1);
});
