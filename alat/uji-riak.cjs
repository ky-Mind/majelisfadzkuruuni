/* alat/uji-riak.cjs - Tes otomatis riak sentuh (js/core/gerak.js) di HP tiruan (375×812, layar sentuh, ketukan asli).
   Untuk setiap Ukuran tampilan (kecil / sedang / besar), setiap halaman, sebelum dan sesudah digulir, beberapa elemen
   yang bisa diketuk disentuh lalu diperiksa:
   - kotak riak (span.rpl) sama dengan kotak elemen yang ditekan (selisih ≤ 1,5 px; ikon menu: bulatan ikonnya)
   - pusat lingkaran riak tepat di titik jari (≤ 2 px)
   - riak ada di dalam elemen yang ditekan (bukan lapisan global)
   - elemen tidak mengecil/bergeser dan latarnya tidak berubah saat ditekan (satu elemen satu efek)
   Juga: ketukan cepat tetap menampilkan riak, jari yang bergeser (menggulir) membatalkannya, pindah halaman membersihkannya,
   serta tombol di dialog dan lembar.
   Jalankan dengan server lokal aplikasi menyala:
     PC=<puppeteer-core> node alat/uji-riak.cjs [http://localhost:8766/] */
const pc = require(process.env.PC || 'puppeteer-core');
const ASAL = (process.argv[2] || 'http://localhost:8766/').replace(/\/?$/, '/');
const CHROME = process.env.CHROME || '/usr/bin/google-chrome';
const tidur = (ms) => new Promise((r) => setTimeout(r, ms));
const HAL = ['#/', '#/menu', '#/quran', '#/wirid', '#/tahlil', '#/hadits', 'HADIS', '#/maulid/amaliyah', '#/pengaturan'];
/* Argumen kedua (mis. sedang) membatasi ke satu ukuran, supaya ketiganya bisa dijalankan bersamaan */
const UKURAN = process.argv[3] ? [process.argv[3]] : ['kecil', 'sedang', 'besar'];

(async () => {
  const br = await pc.launch({ executablePath: CHROME, headless: true, args: ['--no-sandbox'] });
  const pg = await br.newPage();
  await pg.setViewport({ width: 375, height: 812, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  await pg.goto(ASAL + '#/', { waitUntil: 'networkidle2' });
  await pg.evaluate(async () => {
    for (const r of (await navigator.serviceWorker?.getRegistrations?.()) || []) await r.unregister();
    /* Dialog otomatis (diperbarui, unduh saat Wi-Fi, pasang aplikasi) muncul kapan saja di peramban baru dan bisa
       menutupi tombol yang sedang diuji: langsung dibuang, kecuali dialog milik tes ini */
    new MutationObserver(() => window.__dlgUji || document.querySelectorAll('.back-d').forEach((e) => e.remove())).observe(document.body, { childList: true });
  });
  /* Kode lama (sebelum riak ditulis ulang) tidak punya RIAK/riakWadah: pakai daftar yang sama agar tes tetap bisa
     dijalankan dan menunjukkan kegagalannya */
  await pg.evaluate(() => {
    if (typeof RIAK == 'undefined')
      window.RIAK = {
        pilih: 'a[href],button,.row,.srw,[role=button],[data-tab],summary',
        tolak: '.tsf,#fc,#ftb,#ftp,.tg,input,select,textarea,[contenteditable],.vpeek,.tpeek,.bx,.dlgx,[data-noripple],.kz,.melayang,.cal,.vtr',
      };
    if (typeof riakWadah == 'undefined')
      window.riakWadah = (e) => (e.matches('.g2 a, .grid a') && e.querySelector(':scope > b')) || e;
  });
  /* Ketukan tidak boleh benar-benar membuka halaman/menjalankan tombol selama tes */
  const pasangPenahan = () =>
    pg.evaluate(() => {
      if (window.__tahan) return;
      window.__tahan = 1;
      addEventListener(
        'click',
        (e) => {
          if (window.__bolehKlik) return;
          e.preventDefault();
          e.stopImmediatePropagation();
        },
        true
      );
    });
  const buka = async (h) => {
    await pg.evaluate((h) => {
      window.__bolehKlik = 1;
      document.querySelectorAll('.back-d').forEach((e) => e.remove());
      if (h == 'HADIS') {
        const a = [...document.querySelectorAll('#view a[href^="#/hadits/"]')].find((x) => /\/hadits\/[a-z]/.test(x.getAttribute('href')) && !/info/.test(x.getAttribute('href')));
        location.hash = a ? a.getAttribute('href') : '#/hadits';
      } else location.hash = h;
    }, h);
    await tidur(900);
    await pg.evaluate(() => {
      document.getAnimations().forEach((a) => {
        try {
          a.finish();
        } catch (e) {}
      });
      window.dorongSelesai && dorongSelesai();
      document.querySelectorAll('.back-d').forEach((e) => e.remove());
      window.__bolehKlik = 0;
    });
    await tidur(250);
  };
  /* Pilih sampai 7 elemen yang bisa diketuk dan terlihat penuh, menyebar di halaman (termasuk ikon menu dan menu bawah) */
  const calon = () =>
    pg.evaluate(() => {
      const ok = (e) => {
        const b = e.getBoundingClientRect();
        return b.width > 12 && b.height > 12 && b.top >= 60 && b.bottom <= innerHeight - 4 && b.left >= 0 && b.right <= innerWidth;
      };
      const semua = [...document.querySelectorAll(RIAK.pilih)].filter(
        /* Tautan di dalam kalimat (display inline) sengaja tanpa riak */
        (e) => !e.disabled && !e.closest(RIAK.tolak) && ok(e) && e.closest('#view,#nav,.back-d') && getComputedStyle(e).display != 'inline'
      );
      const unik = [],
        sudah = new Set();
      for (const e of semua) {
        const b = e.getBoundingClientRect(),
          x = b.left + b.width * 0.3,
          y = b.top + b.height * 0.62,
          t = document.elementFromPoint(x, y),
          tg = t && t.closest(RIAK.pilih);
        if (tg !== e || sudah.has(e)) continue;
        const bb = riakWadah(e).getBoundingClientRect();
        if (bb.width * bb.height > innerWidth * innerHeight * 0.5) continue;
        sudah.add(e);
        unik.push({ x, y, nama: (e.className && typeof e.className == 'string' ? '.' + e.className.split(' ')[0] : e.tagName.toLowerCase()) + ' "' + (e.textContent || e.getAttribute('aria-label') || '').trim().slice(0, 24) + '"' });
      }
      const n = unik.length,
        k = Math.min(7, n),
        pilih = [];
      for (let i = 0; i < k; i++) pilih.push(unik[Math.floor((i * n) / k)]);
      return pilih;
    });
  const ukur = (x, y) =>
    pg.evaluate(
      (x, y) => {
        const tg = document.elementFromPoint(x, y)?.closest(RIAK.pilih);
        if (!tg) return { galat: 'tidak ada elemen' };
        const h = riakWadah(tg),
          w = h.querySelector(':scope > .rpl'),
          global = [...document.querySelectorAll('.rpl')].filter((e) => !e.parentElement.contains(tg) && e.parentElement !== h).length;
        if (!w) return { galat: 'riak tidak muncul', global };
        const a = w.getBoundingClientRect(),
          cs = getComputedStyle(h),
          z = h.getBoundingClientRect().width / h.offsetWidth || 1,
          bl = parseFloat(cs.borderLeftWidth) * z,
          bt = parseFloat(cs.borderTopWidth) * z,
          br = parseFloat(cs.borderRightWidth) * z,
          bb = parseFloat(cs.borderBottomWidth) * z,
          r = h.getBoundingClientRect(),
          kotak = { l: r.left + bl, t: r.top + bt, r: r.right - br, b: r.bottom - bb },
          beda = Math.max(Math.abs(a.left - kotak.l), Math.abs(a.top - kotak.t), Math.abs(a.right - kotak.r), Math.abs(a.bottom - kotak.b)),
          i = w.querySelector('i'),
          c = i.getBoundingClientRect(),
          pusat = Math.hypot((c.left + c.right) / 2 - Math.min(Math.max(x, kotak.l), kotak.r), (c.top + c.bottom) / 2 - Math.min(Math.max(y, kotak.t), kotak.b));
        return {
          beda: +beda.toFixed(2),
          pusat: +pusat.toFixed(2),
          bulat: getComputedStyle(w).borderTopLeftRadius,
          ikon: h !== tg,
          tf: getComputedStyle(tg).transform,
          bg: getComputedStyle(tg).backgroundColor,
          global,
        };
      },
      x,
      y
    );
  const latar = (x, y) => pg.evaluate((x, y) => { const t = document.elementFromPoint(x, y)?.closest(RIAK.pilih); return t ? getComputedStyle(t).backgroundColor : ''; }, x, y);
  const hasil = [],
    gagal = [];
  const catat = (uk, hal, gulir, el, m) => {
    let s = 'LULUS',
      ket = '';
    if (m.galat) (s = 'GAGAL'), (ket = m.galat);
    else {
      const masalah = [];
      if (m.beda > 1.5) masalah.push('kotak meleset ' + m.beda + 'px');
      if (m.pusat > 2) masalah.push('pusat meleset ' + m.pusat + 'px');
      if (m.global) masalah.push(m.global + ' riak di luar elemen');
      if (m.tf != 'none') masalah.push('elemen berubah ukuran/posisi: ' + m.tf);
      if (m.bgUbah) masalah.push('latar berubah saat ditekan');
      if (m.ikon && m.bulat != '50%') masalah.push('ikon menu bukan lingkaran');
      if (masalah.length) (s = 'GAGAL'), (ket = masalah.join('; '));
      else ket = `selisih ${m.beda}px, pusat ${m.pusat}px${m.ikon ? ', lingkaran ikon' : ''}`;
    }
    const baris = { uk, hal, gulir, el, s, ket };
    hasil.push(baris);
    if (s != 'LULUS') gagal.push(baris);
  };
  /* Dialog yang muncul sendiri (mis. tawaran aplikasi Android) ditutup dulu agar tidak menutupi elemen yang diuji */
  const bersihDialog = () => pg.evaluate(() => document.querySelectorAll('.back-d').forEach((e) => e.remove()));
  const ketuk = async (uk, hal, gulir) => {
    await bersihDialog();
    /* Isi yang masih dimuat (peramban baru): tunggu; bila tetap kosong, dicatat sebagai dilewati */
    let L = await calon();
    for (let i = 0; !L.length && i < 10; i++) {
      await tidur(400);
      L = await calon();
    }
    if (!L.length) console.log('Dilewati, tidak ada tombol yang bisa diuji:', uk, hal, gulir);
    for (const c of L) {
      await bersihDialog();
      const bgSebelum = await latar(c.x, c.y);
      await pg.touchscreen.touchStart(c.x, c.y);
      await tidur(140);
      const m = await ukur(c.x, c.y);
      if (!m.galat) m.bgUbah = m.bg != bgSebelum && !m.ikon;
      await pg.touchscreen.touchEnd();
      catat(uk, hal, gulir, c.nama, m);
      await tidur(420);
    }
  };
  await pasangPenahan();
  for (const uk of UKURAN) {
    await pg.evaluate((v) => ukuranGanti(v), uk);
    await tidur(700);
    for (const h of HAL) {
      await buka(h);
      const hal = await pg.evaluate(() => location.hash || '#/');
      await ketuk(uk, hal, 'atas');
      const bisa = await pg.evaluate(() => {
        const v = document.querySelector('#view');
        if (v.scrollHeight - v.clientHeight < 200) return false;
        v.scrollTop = Math.round((v.scrollHeight - v.clientHeight) * 0.45);
        return true;
      });
      if (bisa) {
        await tidur(500);
        await ketuk(uk, hal, 'digulir');
      }
    }
    /* Dialog & lembar */
    await buka('#/');
    for (const jenis of ['dialog', 'lembar']) {
      await pg.evaluate((j) => {
        window.__dlgUji = 1;
        if (j == 'dialog') konfirmasi('Uji', 'Dialog uji riak', 'Ya', () => {});
        else msheet('Uji', '<p>Lembar uji riak</p>');
      }, jenis);
      await tidur(400);
      const c = await pg.evaluate(() => {
        const b = document.querySelector('.back-d button:last-of-type') || document.querySelector('.back-d button');
        const r = b.getBoundingClientRect();
        return { x: r.left + r.width * 0.3, y: r.top + r.height * 0.6, nama: '.btn "' + b.textContent.trim() + '"' };
      });
      await pg.touchscreen.touchStart(c.x, c.y);
      await tidur(140);
      const m = await ukur(c.x, c.y);
      await pg.touchscreen.touchEnd();
      catat(uk, jenis, '-', c.nama, m);
      await pg.evaluate(() => {
        window.__dlgUji = 0;
        document.querySelectorAll('.back-d').forEach((e) => e.remove());
      });
      await tidur(300);
    }
  }
  /* Perilaku: ketukan cepat, gulir membatalkan, pindah halaman membersihkan */
  await pg.evaluate((v) => ukuranGanti(v), 'kecil');
  await buka('#/menu');
  const [c] = await calon();
  await pg.touchscreen.touchStart(c.x, c.y);
  await pg.touchscreen.touchEnd();
  await tidur(30);
  const cepat = await pg.evaluate(() => document.querySelectorAll('.rpl').length);
  await tidur(600);
  await pg.touchscreen.touchStart(c.x, c.y);
  await pg.touchscreen.touchMove(c.x, c.y - 30);
  await tidur(160);
  const geser = await pg.evaluate(() => document.querySelectorAll('.rpl').length);
  await pg.touchscreen.touchEnd();
  await tidur(300);
  await pg.touchscreen.touchStart(c.x, c.y);
  await tidur(140);
  const sebelumPindah = await pg.evaluate(() => document.querySelectorAll('.rpl').length);
  await pg.evaluate(() => {
    window.__bolehKlik = 1;
    location.hash = '#/tahlil';
  });
  await tidur(60);
  const sesudahPindah = await pg.evaluate(() => document.querySelectorAll('.rpl').length);
  await pg.touchscreen.touchEnd();
  const perilaku = [
    ['Ketukan cepat menampilkan riak', cepat == 1],
    ['Jari bergeser 30 px (menggulir): riak tidak muncul', geser == 0],
    ['Pindah halaman membersihkan riak', sebelumPindah == 1 && sesudahPindah == 0],
  ];
  perilaku.forEach(([n, ok]) => !ok && gagal.push({ uk: '-', hal: '-', gulir: '-', el: n, s: 'GAGAL', ket: '' }));
  await br.close();

  const pad = (s, n) => String(s).padEnd(n).slice(0, n);
  console.log(pad('Ukuran', 7), pad('Halaman', 26), pad('Gulir', 8), pad('Elemen', 40), pad('Hasil', 6), 'Keterangan');
  hasil.forEach((h) => console.log(pad(h.uk, 7), pad(h.hal, 26), pad(h.gulir, 8), pad(h.el, 40), pad(h.s, 6), h.ket));
  console.log('\nPerilaku:');
  perilaku.forEach(([n, ok]) => console.log((ok ? 'LULUS ' : 'GAGAL ') + n));
  console.log(`\nTotal ketukan: ${hasil.length}, lulus: ${hasil.length - gagal.filter((g) => g.hal != '-').length}, gagal: ${gagal.length}`);
  process.exit(gagal.length ? 1 : 0);
})().catch((e) => {
  console.error(e);
  process.exit(2);
});
