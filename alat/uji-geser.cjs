/* alat/uji-geser.cjs - Tes otomatis pager halaman bacaan & tab (geser jari dan tombol), di HP tiruan 375×812 dengan
   sentuhan asli. Untuk setiap aksi dicatat per frame lalu diperiksa:
   - satu geseran = SATU transisi geser (transitionstart transform di area isi) dan SATU pemasangan (mount) halaman/tab
   - judul halaman dan bilah tombol bawah diam (bergeser ≤ 1 px), hanya area bacaan yang bergerak
   - tidak ada yang memudar/transparan (opacity #view dan area isi tetap 1) dan tidak ada transisi rute (lapisan .vlama)
   - di halaman pertama/terakhir: efek mentok lalu kembali, tanpa pindah halaman
   - geser vertikal (menggulir) dan sentuhan di 24 px tepi kanan tidak memindah halaman
   - geser beruntun cepat tidak melompati halaman
   Jalankan dengan server lokal aplikasi menyala:
     PC=<puppeteer-core> node alat/uji-geser.cjs [http://localhost:8766/] */
const pc = require(process.env.PC || 'puppeteer-core');
const ASAL = (process.argv[2] || 'http://localhost:8766/').replace(/\/?$/, '/');
const CHROME = process.env.CHROME || '/usr/bin/google-chrome';
const tidur = (ms) => new Promise((r) => setTimeout(r, ms));

(async () => {
  const br = await pc.launch({ executablePath: CHROME, headless: true, args: ['--no-sandbox'] });
  const pg = await br.newPage();
  await pg.setViewport({ width: 375, height: 812, isMobile: true, hasTouch: true });
  await pg.goto(ASAL + '#/', { waitUntil: 'networkidle2' });
  await pg.evaluate(async () => {
    for (const r of (await navigator.serviceWorker?.getRegistrations?.()) || []) await r.unregister();
    ukuranGanti('kecil');
  });
  await tidur(800);

  const buka = async (h) => {
    await pg.evaluate((h) => (location.hash = h), h);
    await tidur(1300);
    await pg.evaluate(() => {
      document.getAnimations().forEach((a) => {
        try {
          a.finish();
        } catch (e) {}
      });
      window.dorongSelesai && dorongSelesai();
      document.querySelectorAll('.back-d').forEach((e) => e.remove());
    });
    await tidur(300);
    /* Halaman bertab: tunggu pratinjau tab sebelah selesai disiapkan (saat senggang, sebelum jari menyentuh) */
    await pg
      .waitForFunction(() => tabSemua().length < 2 || document.querySelector('.tpeek.tsiap'), { timeout: 4000 })
      .catch(() => {});
    await tidur(200);
  };
  /* Pasang perekam per frame; jenis = 'hal' (pager) atau 'tab' */
  const rekam = (jenis) =>
    pg.evaluate((jenis) => {
      const v = document.querySelector('#view'),
        R = (window.__R = { route: 0, mount: 0, geser: 0, minOp: 1, judul: 0, bawah: 0, vlama: 0, hash: [location.hash], isiMaks: 0, pudar: 0 });
      const isi = () => (jenis == 'tab' ? tabIsi() : [...v.children].find((c) => !c.matches('.bar,.rh,.aibar')));
      R.isiEl = null;
      const onH = () => {
        R.route++;
        R.hash.push(location.hash);
      };
      addEventListener('hashchange', onH);
      const mo = new MutationObserver((ms) =>
        ms.forEach((m) => {
          if (jenis == 'hal' ? m.target === v && m.addedNodes.length : m.target === tabIsi() && m.addedNodes.length && m.removedNodes.length) R.mount++;
        })
      );
      mo.observe(v, { childList: true, subtree: jenis == 'tab' });
      let tAkhir = -1e9;
      const onT = (e) => {
        if (e.propertyName != 'transform') return;
        const t = e.target;
        if (!(jenis == 'tab' ? t === tabIsi() : t.parentElement === v && !t.matches('.bar,.rh,.aibar,.pnav'))) return;
        /* Beberapa elemen isi yang mulai bergeser bersamaan = satu transisi */
        if (e.timeStamp - tAkhir > 60) R.geser++;
        tAkhir = e.timeStamp;
      };
      document.addEventListener('transitionstart', onT, true);
      const asliAnim = Element.prototype.animate;
      Element.prototype.animate = function (k, o) {
        if (v.contains(this) && !this.closest('.rpl') && JSON.stringify(k).includes('opacity')) R.pudar++;
        return asliAnim.call(this, k, o);
      };
      const judul0 = (document.querySelector('#view > .bar,#view > .rh,#view .ktb') || v).getBoundingClientRect().left,
        bawahEl = () => document.querySelector(jenis == 'tab' ? '#view .tabs' : '#view .pnav'),
        judulEl = () => document.querySelector('#view > .bar,#view > .rh,#view .ktb'),
        bawah0 = bawahEl() ? bawahEl().getBoundingClientRect().left : 0;
      let jalan = true;
      const f = () => {
        if (!jalan) return;
        const j = judulEl(),
          b = bawahEl(),
          i = isi();
        const sama = location.hash == R.hash[0] && !R.mount;
        if (j && sama) R.judul = Math.max(R.judul, Math.abs(j.getBoundingClientRect().left - judul0));
        if (b && sama) R.bawah = Math.max(R.bawah, Math.abs(b.getBoundingClientRect().left - bawah0));
        R.minOp = Math.min(R.minOp, +getComputedStyle(v).opacity, i ? +getComputedStyle(i).opacity : 1);
        if (i) {
          const tr = getComputedStyle(i).transform;
          if (tr != 'none') R.isiMaks = Math.max(R.isiMaks, Math.abs(new DOMMatrix(tr).m41));
        }
        if (document.querySelector('.vlama')) R.vlama++;
        requestAnimationFrame(f);
      };
      requestAnimationFrame(f);
      window.__berhenti = () => {
        jalan = false;
        mo.disconnect();
        removeEventListener('hashchange', onH);
        document.removeEventListener('transitionstart', onT, true);
        Element.prototype.animate = asliAnim;
        R.isiAkhir = (() => {
          const i = isi(),
            tr = i && getComputedStyle(i).transform;
          return tr && tr != 'none' ? Math.round(new DOMMatrix(tr).m41) : 0;
        })();
        R.tabOn = document.querySelector('#view .tabs .on')?.textContent || '';
        R.lebar = v.offsetWidth;
        return R;
      };
    }, jenis);
  const selesai = () => pg.evaluate(() => __berhenti());
  /* Geser jari: dari (x0,y) sejauh dx (negatif = ke kiri), langkah 18 px per ~16 ms, dy per langkah opsional */
  const geser = async (x0, y, dx, dy = 0) => {
    const n = Math.max(1, Math.round(Math.abs(dx || dy) / 18));
    await bersihDialog();
    await pg.touchscreen.touchStart(x0, y);
    for (let i = 1; i <= n; i++) {
      await pg.touchscreen.touchMove(x0 + (dx * i) / n, y + (dy * i) / n + 1);
      await tidur(16);
    }
    await pg.touchscreen.touchEnd();
  };
  const ketukTombol = async (sel) => {
    const c = await pg.evaluate((s) => {
      const a = document.querySelector(s);
      a.scrollIntoView({ block: 'center' });
      const r = a.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    }, sel);
    await tidur(200);
    await pg.touchscreen.tap(c.x, c.y);
  };

  const hasil = [];
  /* Dialog/lembar yang muncul sendiri (mis. "Yang baru") menutupi halaman: ditutup sebelum setiap aksi */
  const bersihDialog = () =>
    pg.evaluate(() => {
      document.querySelectorAll('.back-d,#lpt').forEach((e) => e.remove());
      window.dorongSelesai && dorongSelesai();
    });
  const uji = async (nama, jenis, aksi, harap) => {
    await bersihDialog();
    await tidur(100);
    await bersihDialog();
    await rekam(jenis);
    await aksi();
    await tidur(1400);
    const R = await selesai();
    const masalah = [];
    const cek = (ok, pesan) => !ok && masalah.push(pesan);
    if (harap.urut) {
      cek(R.route >= 1 && R.route <= 2 && R.mount == R.route, `geser beruntun: route ${R.route}, mount ${R.mount}`);
    } else if (harap.pindah) {
      cek(jenis == 'tab' ? R.mount == 1 : R.route == 1 && R.mount == 1, `harus 1 pindah & 1 mount, dapat route ${R.route}, mount ${R.mount}`);
      cek(R.geser == 1, `harus 1 transisi geser, dapat ${R.geser}`);
    } else {
      cek(R.route == 0 && R.mount == 0, `tidak boleh pindah, dapat route ${R.route}, mount ${R.mount}`);
    }
    cek(R.judul <= 1, `judul ikut bergeser ${R.judul.toFixed(1)}px`);
    cek(R.bawah <= 1, `bilah ${jenis == 'tab' ? 'tab' : 'bawah'} ikut bergeser ${R.bawah.toFixed(1)}px`);
    cek(R.minOp >= 0.999, `ada yang transparan/memudar (opacity ${R.minOp})`);
    cek(R.pudar == 0, `ada animasi pudar (${R.pudar})`);
    cek(R.vlama == 0, 'transisi rute ikut berjalan');
    cek(R.isiAkhir == 0, `isi tidak kembali ke posisi 0 (${R.isiAkhir}px)`);
    if (harap.mentok) cek(R.isiMaks > 4 && R.isiMaks <= R.lebar * 0.12 + 1, `efek mentok tidak sesuai (maks ${R.isiMaks}px)`);
    if (harap.diam) cek(R.isiMaks <= 1, `isi ikut bergeser ${R.isiMaks}px`);
    if (harap.tab) cek(R.tabOn == harap.tab, `tab aktif "${R.tabOn}", harusnya "${harap.tab}"`);
    if (harap.urut) cek(harap.urut(R.hash), 'urutan halaman melompat: ' + R.hash.join(' → '));
    hasil.push({ nama, ok: !masalah.length, ket: masalah.join('; ') || `route ${R.route}, mount ${R.mount}, geser ${R.geser}, judul ${R.judul.toFixed(1)}px, bawah ${R.bawah.toFixed(1)}px` });
  };
  const no = (h) => +h.split('/').pop();

  /* Maulid (Amaliyah) */
  await buka('#/maulid/amaliyah/0');
  await uji('Amaliyah: geser ke bagian berikutnya', 'hal', () => geser(300, 420, -180), { pindah: 1 });
  await uji('Amaliyah: geser ke bagian sebelumnya', 'hal', () => geser(80, 420, 180), { pindah: 1 });
  await uji('Amaliyah bagian pertama: geser ke sebelumnya (mentok)', 'hal', () => geser(80, 420, 200), { mentok: 1 });
  await uji('Amaliyah: tombol Berikutnya', 'hal', () => ketukTombol('#view .pnav [data-nx]'), { pindah: 1 });
  await buka('#/maulid/amaliyah/1');
  await uji('Amaliyah: tombol Sebelumnya', 'hal', () => ketukTombol('#view .pnav [data-pv]'), { pindah: 1 });
  await buka('#/maulid/amaliyah/0');
  await uji('Amaliyah: geser vertikal (menggulir) tidak pindah', 'hal', () => geser(200, 600, 6, -260), { diam: 1 });
  await uji('Amaliyah: sentuhan di 24 px tepi kanan diabaikan', 'hal', () => geser(368, 420, -200), { diam: 1 });
  await uji(
    'Amaliyah: dua geseran beruntun cepat tidak melompat',
    'hal',
    async () => {
      await geser(300, 420, -180);
      await tidur(120);
      await geser(300, 420, -180);
    },
    { urut: (H) => H.slice(1).every((h, i) => no(h) == no(H[i]) + 1) && H.length <= 3 }
  );
  const terakhir = await pg.evaluate(() => MAULID_ISI.amaliyah.bagian.length - 1);
  await buka('#/maulid/amaliyah/' + terakhir);
  await uji('Amaliyah bagian terakhir: geser ke berikutnya (mentok)', 'hal', () => geser(300, 420, -200), { mentok: 1 });
  /* Jeda sholawat */
  await buka('#/jeda/amaliyah/2');
  await uji('Jeda sholawat: geser ke bagian berikutnya', 'hal', () => geser(300, 300, -180), { pindah: 1 });
  /* Halaman lain ber-.pnav: bacaan doa bersambung, Asmaul Husna, Kitab (juz) */
  for (const [h, nama, y] of [
    ['#/bacaan/d/14/6', 'Bacaan doa bersambung', 420],
    ['#/asma/1', 'Asmaul Husna', 420],
  ]) {
    await buka(h);
    const ada = await pg.evaluate(() => (document.querySelector('#view .pnav') ? !!document.querySelector('#view .pnav [data-nx]') : null));
    if (ada === null) {
      hasil.push({ nama: nama + ': halaman tanpa bilah Sebelumnya/Berikutnya', ok: false, ket: h });
      continue;
    }
    await uji(`${nama}: geser ke ${ada ? 'berikutnya' : 'sebelumnya'}`, 'hal', () => geser(ada ? 300 : 80, y, ada ? -180 : 180), { pindah: 1 });
  }
  /* Kitab: area bacaan dipakai membalik halaman kitab sendiri (geser tidak memindah juz); juz berpindah lewat tombol */
  await buka('#/kitab/alhawi/1');
  await uji('Kitab: tombol Berikutnya (juz)', 'hal', () => ketukTombol('#view .pnav [data-nx]'), { pindah: 1 });
  /* Tab Tahlil | Yasin */
  await buka('#/tahlil');
  await uji('Tahlil → Yasin: geser tab', 'tab', () => geser(300, 500, -180), { pindah: 1, tab: 'Yasin' });
  await uji('Yasin (tab terakhir): geser ke kanan-berikutnya (mentok)', 'tab', () => geser(300, 500, -200), { mentok: 1, tab: 'Yasin' });
  await uji('Yasin → Tahlil: geser tab', 'tab', () => geser(80, 500, 180), { pindah: 1, tab: 'Tahlil' });

  await br.close();
  const lulus = hasil.filter((h) => h.ok).length;
  hasil.forEach((h) => console.log((h.ok ? 'LULUS ' : 'GAGAL ') + h.nama + '  — ' + h.ket));
  console.log(`\nTotal: ${hasil.length}, lulus: ${lulus}, gagal: ${hasil.length - lulus}`);
  process.exit(lulus == hasil.length ? 0 : 1);
})().catch((e) => {
  console.error(e);
  process.exit(2);
});
