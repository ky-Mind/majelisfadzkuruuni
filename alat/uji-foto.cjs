/* alat/uji-foto.cjs - Foto layar penuh di dashboard admin (js/core/foto-penuh.js), dengan data tiruan: tidak menyentuh
   data asli.   PC=<puppeteer-core> node alat/uji-foto.cjs [http://localhost:8766/] [folder foto] */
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
  p.on('dialog', (d) => (galat.push('dialog bawaan: ' + d.message()), d.dismiss()));
  await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await p.goto(A + 'admin.html', { waitUntil: 'networkidle2' });
  await p.evaluate(() => {
    const c = document.createElement('canvas');
    c.width = c.height = 192;
    const g = c.getContext('2d');
    g.fillStyle = '#2f7d5b';
    g.fillRect(0, 0, 192, 192);
    g.fillStyle = '#fff';
    g.font = '80px serif';
    g.fillText('A', 65, 120);
    const D = { foto: c.toDataURL(), nama: 'Contoh', t: null };
    window.__D = D;
    window.__tulis = [];
    window.__unduh = [];
    HTMLAnchorElement.prototype.click = function () {
      __unduh.push([this.download, this.href.slice(0, 22)]);
    };
    let kabar;
    /* Versi tajam 1200 px dengan kunci foto yang sama */
    const t = document.createElement('canvas');
    t.width = t.height = 1200;
    t.getContext('2d').fillRect(0, 0, 1200, 1200);
    window.__besar = { foto: t.toDataURL('image/jpeg'), kunci: '' };
    const besar = () => ({
      get: async () => ({ exists: !!__besar, data: () => __besar }),
      delete: async () => void (__besar = null),
    });
    const snap = () => kabar({ docs: D.foto === undefined ? [] : [{ id: 'u1', data: () => ({ ...D }) }] });
    db.collection = () => ({
      doc: () => ({
        collection: () => ({ doc: besar }),
        update: async (u) => {
          __tulis.push(Object.keys(u).join());
          if ('foto' in u) (D.foto = u.foto), (D.dihapus = {});
          else if (u.peringatan.kunci) D.peringatan = { kunci: u.peringatan.kunci };
          else delete D.peringatan;
          snap();
        },
      }),
      orderBy: () => ({ limit: () => ({ onSnapshot: (f) => ((kabar = f), snap(), () => {}) }) }),
    });
    document.querySelector('#root').innerHTML = '<main id="isi"></main>';
    tabProfil();
  });
  const buka = async () => {
    await (await p.$('[data-prz]')).tap();
    await T(700);
  };
  const skala = () => p.evaluate(() => new DOMMatrix(getComputedStyle(document.querySelector('.fpn-p img')).transform).a);
  const ada = () => p.evaluate(() => !!document.querySelector('.fpn'));
  const tekan = async (s) => {
    await (await p.$(s)).tap();
    await T(500);
  };
  /* Kotak konfirmasi melayang: harus muncul dulu, Batal tidak melakukan apa pun */
  const tanya = async (s, nama) => {
    const n = () => p.evaluate(() => __tulis.length + __unduh.length),
      a = await n();
    await tekan(s);
    const j = await p.evaluate(() => document.querySelector('.yak b')?.innerText);
    if (F) await p.screenshot({ path: `${F}/yakin-${nama}.png` });
    await tekan('.yak [data-y="0"]');
    cek(nama + ': ditanya dulu, Batal tidak mengubah apa pun', !!j && (await n()) == a && !(await p.$('.yak')) && (await ada()), j);
    await tekan(s);
    await tekan('.yak [data-y="1"]');
  };
  await buka();
  const lebar = () => p.evaluate(() => [document.querySelector('.fpn-p img').naturalWidth, document.querySelector('.fpn-p img').offsetWidth].join('/'));
  cek('foto kecil tidak ditarik lebih dari 2x', (await lebar()) == '192/384', await lebar());
  await p.keyboard.press('Escape');
  await T(500);
  await p.evaluate(() => (__besar.kunci = profilKunci(__D.foto)));
  await buka();
  cek('versi tajam dimuat saat dibuka', (await lebar()) == '1200/390', await lebar());
  const k = await p.evaluate(() => { const r = document.querySelector('.fpn').getBoundingClientRect(), i = document.querySelector('.fpn-p img').getBoundingClientRect(); return [r.width, r.height, i.width, i.height]; });
  cek('foto memenuhi layar', k[0] == 390 && k[1] == 844 && k[2] == 390, k.join(' '));
  const teks = () => p.$$eval('.fpn-b button', (B) => B.map((b) => b.innerText.trim()).join());
  cek('tombol lengkap', (await teks()) == 'Peringatan,Hapus,Simpan', await teks());
  if (F) await p.screenshot({ path: F + '/foto1.png' });
  await tekan('[data-fp=besar]');
  cek('tombol perbesar', Math.abs((await skala()) - 1.5) < 0.05, await skala());
  await tekan('[data-fp=kecil]');
  cek('tombol perkecil', (await skala()) == 1);
  await p.touchscreen.tap(195, 420);
  await p.touchscreen.tap(195, 420);
  await T(500);
  cek('ketuk dua kali memperbesar', (await skala()) == 2.5, await skala());
  if (F) await p.screenshot({ path: F + '/foto2.png' });
  const a = await p.touchscreen.touchStart(195, 420);
  await a.move(120, 420);
  await a.end();
  const x = await p.evaluate(() => new DOMMatrix(getComputedStyle(document.querySelector('.fpn-p img')).transform).e);
  cek('digeser saat diperbesar', x < -40, x);
  await p.touchscreen.tap(195, 420);
  await p.touchscreen.tap(195, 420);
  await T(500);
  const c = await p.createCDPSession(),
    j = (type, L) => c.send('Input.dispatchTouchEvent', { type, touchPoints: L.map(([x, y], id) => ({ x, y, id })) });
  await j('touchStart', [[170, 420], [220, 420]]);
  for (let i = 1; i <= 8; i++) await j('touchMove', [[170 - i * 8, 420], [220 + i * 8, 420]]);
  await j('touchEnd', []);
  const cb = await skala();
  cek('cubit memperbesar', cb > 2, cb);
  await tanya('[data-fpt="2"]', 'simpan');
  await T(400);
  const u = await p.evaluate(() => JSON.stringify(__unduh));
  cek('simpan mengunduh PNG', u.includes('foto-Contoh.png') && u.includes('data:image/png'), u);
  await tanya('[data-fpt="0"]', 'peringatan');
  cek('peringatan terkirim, tombol jadi Batalkan', (await teks()) == 'Batalkan,Hapus,Simpan', await teks());
  await tekan('[data-fpt="0"]');
  cek('peringatan dibatalkan', (await teks()) == 'Peringatan,Hapus,Simpan');
  await p.evaluate(() => history.back());
  await T(600);
  cek('tombol kembali HP menutup foto saja', !(await ada()) && (await p.evaluate(() => !!document.querySelector('[data-prz]'))));
  await buka();
  const s = await p.touchscreen.touchStart(195, 300);
  for (let y = 330; y <= 560; y += 40) await s.move(195, y);
  await s.end();
  await T(600);
  cek('tarik ke bawah menutup', !(await ada()));
  await buka();
  await p.keyboard.press('Escape');
  await T(600);
  cek('Esc menutup', !(await ada()));
  await buka();
  await tekan('[data-fpt="1"]');
  await p.keyboard.press('Escape');
  await T(400);
  cek('Esc hanya menutup konfirmasi, foto tetap terbuka', (await ada()) && !(await p.$('.yak')));
  await tanya('[data-fpt="1"]', 'hapus');
  await T(500);
  cek('hapus mengosongkan foto lalu menutup', !(await ada()) && (await p.evaluate(() => __D.foto === '' && __tulis.length == 3 && __besar === null)));
  cek('tanpa galat', !galat.length, galat.join(' | '));
  console.log(`Total: ${ok + no}, lulus: ${ok}, gagal: ${no}`);
  await br.close();
  process.exit(no ? 1 : 0);
})().catch((e) => { console.log('GAGAL', e.message); process.exit(1); });
