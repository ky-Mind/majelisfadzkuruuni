/* alat/uji-halus.cjs - Kalkulator waris berganti pasangan tanpa menghentak, dan foto profil dikirim tajam (server tiruan).
     PC=<puppeteer-core> node alat/uji-halus.cjs [http://localhost:8766/] */
const pc = require(process.env.PC || 'puppeteer-core');
const fs = require('fs'),
  os = require('os'),
  path = require('path');
const A = (process.argv[2] || 'http://localhost:8766/').replace(/\/?$/, '/'),
  T = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  const br = await pc.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', headless: true, args: ['--no-sandbox'] });
  let ok = 0,
    no = 0;
  const galat = [];
  const cek = (n, b, k = '') => (b ? ok++ : no++, console.log((b ? 'ok    ' : 'GAGAL ') + n, k));
  const p = await br.newPage();
  p.on('pageerror', (e) => galat.push(e.message));
  await p.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
  await p.evaluateOnNewDocument(() => {
    window.__profilUji = 1;
    window.__kirim = [];
    const f = window.fetch;
    window.fetch = (u, o = {}) =>
      String(u).includes('firestore.googleapis.com')
        ? (__kirim.push([o.method || 'GET', String(u).split('?')[0].split('/documents')[1], o.body || '']), Promise.resolve(new Response('{}')))
        : f(u, o);
    setInterval(() => document.querySelectorAll('.back-d:not(.fpl)').forEach((e) => e.remove()), 100);
  });
  await p.goto(A + '#/waris', { waitUntil: 'networkidle2' });
  await T(3000);
  const ganti = (v) =>
    p.evaluate(
      (v) =>
        new Promise((r) => {
          const h = document.querySelector('.list.sg'),
            Y = [h.getBoundingClientRect().top],
            W = [performance.now()];
          document.querySelector(`#sp [data-v="${v}"]`).click();
          (function l() {
            Y.push(h.getBoundingClientRect().top);
            W.push(performance.now());
            W[W.length - 1] - W[0] < 900 ? requestAnimationFrame(l) : r({ Y, W });
          })();
        }),
      v
    );
  for (const [v, n] of [['suami', 'Tidak ada ke Suami'], ['istri', 'Suami ke Istri'], ['', 'Istri ke Tidak ada']]) {
    const { Y, W } = await ganti(v),
      jarak = Math.abs(Y[Y.length - 1] - Y[0]);
    /* Kecepatan terbesar per 16,7 ms, supaya frame yang terlewat tidak salah dihitung */
    let m = 0;
    for (let i = 1; i < Y.length; i++) m = Math.max(m, (Math.abs(Y[i] - Y[i - 1]) * 16.7) / Math.max(16.7, W[i] - W[i - 1]));
    cek(n + ' bergeser halus', jarak > 20 && m < jarak * 0.2, `jarak ${Math.round(jarak)}px, terbesar ${Math.round(m)}px per frame`);
  }
  await p.evaluate(() => ['suami', 'istri', '', 'istri', ''].forEach((v) => document.querySelector(`#sp [data-v="${v}"]`).click()));
  await T(900);
  cek('ditekan beruntun tetap benar', await p.evaluate(() => document.querySelector('#nir').hidden && !document.querySelector('#rs').getAnimations().length));

  /* Pil sebaris: isi lama dan isi baru tidak saling menimpa, judul dan baris pil diam */
  const pil = (sel, isi) =>
    p.evaluate(
      (sel, isi) =>
        new Promise((r) => {
          const y0 = document.querySelector('.chips').getBoundingClientRect().top,
            t0 = performance.now();
          let tindih = 0,
            frame = 0,
            geserAtas = 0,
            lapis = 0;
          document.querySelector(sel).click();
          (function l() {
            const a = document.querySelector('#view > .tpeek'),
              b = document.querySelector(isi);
            if (a && b) {
              const x = a.getBoundingClientRect(),
                y = b.getBoundingClientRect();
              frame++;
              tindih = Math.max(tindih, Math.min(x.right, y.right) - Math.max(x.left, y.left));
            }
            lapis += document.querySelectorAll('.vpeek.vlama').length;
            geserAtas = Math.max(geserAtas, Math.abs(document.querySelector('.chips').getBoundingClientRect().top - y0));
            performance.now() - t0 < 1100 ? requestAnimationFrame(l) : r({ tindih: Math.round(tindih), frame, geserAtas, lapis, sisa: document.querySelectorAll('#view > .tpeek').length, on: document.querySelector('.chip2.on').textContent });
          })();
        }),
      sel,
      isi
    );
  const rapi = (r, on) => r.frame > 8 && r.tindih <= 0 && r.geserAtas < 1 && !r.lapis && !r.sisa && r.on == on;
  await p.evaluate(() => (location.hash = '#/zakat/dagang'));
  await T(1500);
  let r = await pil('.chips [href="#/zakat/tambak"]', '#view > .zk');
  cek('zakat: Perdagangan ke Tambak tidak saling timpa', rapi(r, 'Tambak / perikanan'), JSON.stringify(r));
  r = await pil('.chips [href="#/zakat/dagang"]', '#view > .zk');
  cek('zakat: kembali ke Perdagangan', rapi(r, 'Perdagangan'), JSON.stringify(r));
  await p.evaluate(() => (location.hash = '#/mutiara'));
  await T(1500);
  r = await pil('[data-mtg="Waktu"]', '#mtl');
  cek('Kata Mutiara: ganti tema tidak saling timpa', rapi(r, 'Waktu'), JSON.stringify(r));
  const tarik = async (nama) => {
    const k = await p.evaluate(() => {
      const c = document.querySelector('.chips');
      c.scrollTo({ left: 0, behavior: 'instant' });
      const b = c.getBoundingClientRect();
      return [b.left + 250, b.top + 18, location.hash + document.querySelector('.chip2.on').textContent];
    });
    await p.mouse.move(k[0], k[1]);
    await p.mouse.down();
    for (let i = 1; i <= 10; i++) await p.mouse.move(k[0] - i * 15, k[1]), await T(12);
    const saat = await p.evaluate(() => document.querySelector('.chips').scrollLeft);
    await p.mouse.up();
    await T(1200);
    const akhir = await p.evaluate(() => [document.querySelector('.chips').scrollLeft, location.hash + document.querySelector('.chip2.on').textContent]);
    cek(nama, saat > 130 && saat < 170 && akhir[0] > saat && akhir[1] == k[2], JSON.stringify([saat, akhir[0]]));
  };
  await tarik('Kata Mutiara: baris pil ditarik kursor');
  await p.evaluate(() => (location.hash = '#/zakat/tani'));
  await T(1500);
  await tarik('zakat: baris pil ditarik kursor, tidak ikut terpilih');
  await p.evaluate(() => (location.hash = '#/mutiara'));
  await T(1200);
  cek('teks pil satu baris', await p.evaluate(() => [...document.querySelectorAll('.chip2')].every((e) => e.offsetHeight < 45) && document.querySelector('.mtc').scrollWidth > document.querySelector('.mtc').clientWidth));

  /* Foto profil */
  await p.evaluate(() => (location.hash = '#/pengaturan/akun'));
  await T(1500);
  const b64 = await p.evaluate(() => {
    const c = document.createElement('canvas');
    c.width = 3000;
    c.height = 2000;
    const g = c.getContext('2d');
    for (let i = 0; i < 4000; i++) {
      g.fillStyle = `hsl(${(i * 47) % 360} 60% 50%)`;
      g.fillRect((i * 97) % 3000, (i * 61) % 2000, 90, 70);
    }
    return c.toDataURL('image/jpeg', 0.9).split(',')[1];
  });
  const berkas = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'fz-')), 'uji.jpg');
  fs.writeFileSync(berkas, Buffer.from(b64, 'base64'));
  await (await p.$('#fpi')).uploadFile(berkas);
  await T(1500);
  await p.evaluate(() => document.querySelector('[data-fsimpan]').click());
  await T(3000);
  const h = await p.evaluate(async () => {
    const b = await idbAmbil('fotoBesar'),
      i = new Image();
    i.src = b.u;
    await i.decode();
    const k = __kirim.find((x) => x[0] == 'PATCH'),
      f = k && JSON.parse(k[2]).fields;
    return { px: i.width, kb: Math.round(b.u.length / 1024), cocok: b.kunci == profilKunci(S.foto), url: k && k[1], sama: !!f && f.foto.stringValue == b.u && f.kunci.stringValue == b.kunci, kecil: S.foto.length };
  });
  cek('versi tajam seukuran asli, bukan 192 px', h.px >= 1080 && h.kb <= 880 && h.cocok, JSON.stringify(h));
  cek('versi tajam terkirim terpisah', /\/profil\/.+\/besar\/foto$/.test(h.url) && h.sama);
  cek('versi kecil tetap ringan', h.kecil < 60000);
  await p.evaluate(() => {
    __kirim.length = 0;
    const b = document.createElement('button');
    b.dataset.fdel = '';
    document.body.append(b);
    b.click();
    b.remove();
  });
  await T(1500);
  cek('foto dihapus: versi tajam ikut dihapus', await p.evaluate(async () => __kirim.some((x) => x[0] == 'DELETE' && x[1].endsWith('/besar/foto')) && !(await idbAmbil('fotoBesar'))));
  cek('tanpa galat', !galat.length, galat.join(' | '));
  console.log(`Total: ${ok + no}, lulus: ${ok}, gagal: ${no}`);
  await br.close();
  process.exit(no ? 1 : 0);
})().catch((e) => { console.log('GAGAL', e.message); process.exit(1); });
