/* alat/uji-wa.cjs - Nomor WhatsApp di Akun & Profil, ajakan saluran, kiriman ke server (tiruan), dan tampilannya di
   dashboard admin.   PC=<puppeteer-core> node alat/uji-wa.cjs [port lokal, bawaan 8766] [folder foto] */
const pc = require(process.env.PC || 'puppeteer-core');
/* Nama host bukan "localhost" supaya pencatatan pengguna aktif; diarahkan ke komputer ini saja */
const A = `http://fz.test:${process.argv[2] || 8766}/`,
  F = process.argv[3],
  T = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  const br = await pc.launch({
    executablePath: process.env.CHROME || '/usr/bin/google-chrome',
    headless: true,
    args: ['--no-sandbox', '--host-resolver-rules=MAP fz.test 127.0.0.1'],
  });
  let ok = 0,
    no = 0,
    lama = 0;
  const galat = [],
    K = [];
  const cek = (n, b, k = '') => (b ? ok++ : no++, console.log((b ? 'ok    ' : 'GAGAL ') + n, k));
  const p = await br.newPage();
  p.on('pageerror', (e) => galat.push(e.message));
  await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await p.setBypassServiceWorker(true);
  await p.setRequestInterception(true);
  p.on('request', (q) => {
    const u = q.url();
    if (u.startsWith(A) || u.startsWith('data:') || u.startsWith('blob:') || u.startsWith('https://www.gstatic.com/firebasejs/')) return q.continue();
    if (u.includes(':commit') && q.method() == 'POST') {
      const w = JSON.parse(q.postData()).writes[0];
      if (w.update?.name.includes('/pengguna/')) {
        K.push(Object.assign({ _hari: w.updateTransforms.some((x) => x.fieldPath == 'hari') }, w.update.fields));
        if (lama && 'wa' in w.update.fields)
          return q.respond({ status: 403, headers: { 'access-control-allow-origin': '*' }, body: '{}' });
      }
      return q.respond({ status: 200, headers: { 'access-control-allow-origin': '*' }, contentType: 'application/json', body: '{}' });
    }
    if (q.method() == 'OPTIONS')
      return q.respond({ status: 200, headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' } });
    q.abort();
  });
  await p.evaluateOnNewDocument(() => setInterval(() => document.querySelectorAll('.back-d').forEach((e) => /diperbarui|Pasang/i.test(e.textContent) && e.remove()), 100));
  const foto = (n) => F && p.screenshot({ path: `${F}/${n}.png` });
  await p.goto(A + '#/pengaturan/akun', { waitUntil: 'domcontentloaded' });
  await p.waitForSelector('a[href="#/pengaturan/akun/wa"]');
  await T(1200);
  cek('belum diisi: tanpa ajakan saluran', await p.evaluate(() => !document.querySelector('.pfsl')));
  const R = await p.evaluate(() =>
    ['0812 3456 7890', '+62 812-3456-7890', '6281234567890', '81234567890', '+62 0812 3456 7890', '0062 81234567890', '+60 12-345 6789', '021 555 1234', '0812', 'abc'].map(waRapi)
  );
  cek('bentuk nomor', R.slice(0, 6).every((x) => x == '6281234567890') && R[6] == '60123456789' && !R[7] && !R[8] && !R[9], R.join(','));
  const buka = async () => {
    await p.evaluate(() => (location.hash = '#/pengaturan/akun/wa'));
    await p.waitForSelector('#wan');
    await T(900);
  };
  const isi = async (v) => {
    await p.$eval('#wan', (e, v) => (e.value = v), v);
    await p.evaluate(() => document.querySelector('[data-wsimpan]').click());
  };
  await buka();
  await foto('wa-isi');
  await isi('0812');
  await T(300);
  cek('nomor salah ditolak', await p.evaluate(() => !S.wa && location.hash.endsWith('/wa')));
  K.length = 0;
  await isi('0812 3456 7890');
  await T(1900);
  cek('nomor tersimpan', await p.evaluate(() => S.wa == '6281234567890' && location.hash == '#/pengaturan/akun'));
  cek('terkirim ke daftar pengguna', K.at(-1)?.wa?.stringValue == '6281234567890', K.length);
  const saluran = 'https://whatsapp.com/channel/0029VbElrrAHbFV8PCHboP0x';
  cek('ajakan saluran muncul', await p.evaluate((s) => document.querySelector('.back-d a.btn')?.href == s, saluran));
  await foto('wa-saluran');
  await p.evaluate(() => document.querySelector('.back-d button[data-x]')?.click());
  await T(500);
  cek('Nanti menutup ajakan', await p.evaluate(() => !document.querySelector('.back-d')));
  cek('kotak saluran tetap ada di profil', await p.evaluate((s) => document.querySelector('.pfsl')?.href == s, saluran));
  await foto('wa-profil');
  await buka();
  await isi('0812 3456 7890');
  await T(1700);
  cek('nomor sama: ajakan tidak muncul lagi', await p.evaluate(() => !document.querySelector('.back-d')));
  lama = 1;
  K.length = 0;
  await p.evaluate(() => penggunaUlang());
  await T(1300);
  cek('aturan server lama: dikirim ulang tanpa nomor', K.length == 2 && !('wa' in K[1]) && 'jk' in K[1], K.length);
  cek('profil diubah di hari yang sama: hari aktif tidak bertambah', K.every((k) => !k._hari));
  /* Nomor pernah ditolak server: dikirim lagi saat aplikasi dibuka, begitu aturan baru terbit */
  await p.evaluate(() => (localStorage.removeItem('fzWaKirim'), penggunaCatat()));
  await T(700);
  cek('masih ditolak: belum dianggap terkirim', await p.evaluate(() => !localStorage.fzWaKirim));
  lama = 0;
  K.length = 0;
  await p.evaluate(() => penggunaCatat());
  await T(700);
  cek('aturan baru terbit: nomor menyusul', K.length == 1 && K[0].wa?.stringValue == '6281234567890' && !K[0]._hari, K.length);
  await p.evaluate(() => penggunaCatat());
  await T(700);
  cek('sesudah diterima: tidak dikirim lagi', K.length == 1, K.length);
  await p.evaluate(() => (localStorage.removeItem('fzpengguna'), penggunaCatat()));
  await T(700);
  cek('hari baru: hari aktif bertambah', K.length == 2 && K[1]._hari);
  await buka();
  K.length = 0;
  await p.evaluate(() => document.querySelector('[data-whapus]').click());
  await T(400);
  await p.evaluate(() => document.querySelector('.back-d [data-ya]').click());
  await T(1700);
  cek('hapus: kosong di HP dan di server', (await p.evaluate(() => S.wa === '' && !document.querySelector('.pfsl'))) && K.at(-1)?.wa?.stringValue === '');
  K.length = 0;
  await p.evaluate(() => penggunaUlang());
  await T(1200);
  cek('tidak pernah mengisi: kolom tidak dikirim', K.length == 1 && !('wa' in K[0]));

  /* Dashboard admin dengan data tiruan */
  await p.goto(A + 'admin.html', { waitUntil: 'domcontentloaded' });
  await T(1200);
  await p.evaluate(() => {
    const D = [
      { nama: 'Contoh A', wa: '6281234567890', perangkat: 'SM-A055F', jenis: 'android', versi: 'apk 2.6.44' },
      { nama: 'Contoh B', tamu: true, perangkat: 'iPhone', jenis: 'browser', versi: 'web 3.6.1' },
      { nama: 'Contoh C', wa: '62"><img src=x onerror=alert(1)>', perangkat: 'X', jenis: 'browser', versi: 'web 3.6.1' },
    ];
    db.collection = () => ({ orderBy: () => ({ limit: () => ({ get: async () => ({ docs: D.map((d, i) => ({ id: 'u' + i, data: () => d })) }) }) }) });
    document.querySelector('#root').innerHTML = '<main id="isi"></main>';
    tabPengguna();
  });
  await T(1500);
  const D = await p.evaluate(() => [...document.querySelectorAll('.org')].map((o) => [...o.querySelectorAll('a.watt')].map((a) => a.href + ' ' + a.textContent)));
  cek('dashboard: tautan wa.me', D[0]?.[0] == 'https://wa.me/6281234567890 WhatsApp +62 812-3456-7890', JSON.stringify(D));
  cek('dashboard: tanpa nomor / nomor aneh tidak bertautan', D.length == 3 && !D[1].length && !D[2].length && !(await p.$('.org img')));
  await foto('wa-dashboard');
  cek('tanpa galat', !galat.length, galat.join(' | '));
  await br.close();
  console.log(`Total: ${ok + no}, lulus: ${ok}, gagal: ${no}`);
  process.exit(no ? 1 : 0);
})();
