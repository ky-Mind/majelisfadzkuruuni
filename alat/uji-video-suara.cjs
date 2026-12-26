/* alat/uji-video-suara.cjs - Tombol Landscape/Potret pemutar video (termasuk saat HP tidak bisa memutar layar) dan pesan
   suara Fadz AI (mikrofon & server tiruan).
     PC=<puppeteer-core> node alat/uji-video-suara.cjs [http://localhost:8766/] [folder foto] */
const pc = require(process.env.PC || 'puppeteer-core');
const A = (process.argv[2] || 'http://localhost:8766/').replace(/\/?$/, '/'),
  F = process.argv[3],
  T = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  const br = await pc.launch({
    executablePath: process.env.CHROME || '/usr/bin/google-chrome',
    headless: true,
    args: ['--no-sandbox', '--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream', '--autoplay-policy=no-user-gesture-required'],
  });
  let ok = 0,
    no = 0;
  const galat = [];
  const cek = (n, b, k = '') => (b ? ok++ : no++, console.log((b ? 'ok    ' : 'GAGAL ') + n, k));
  const hal = async () => {
    const p = await br.newPage();
    p.on('pageerror', (e) => galat.push(e.message));
    await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    await p.evaluateOnNewDocument(() => setInterval(() => document.querySelectorAll('.back-d').forEach((e) => e.remove()), 100));
    return p;
  };
  const foto = (p, n) => F && p.screenshot({ path: `${F}/${n}.png` });
  const p = await hal();
  await p.goto(A + '#/tutorial/quran', { waitUntil: 'domcontentloaded' });
  await p.waitForSelector('.vp [data-vp=penuh]');
  await T(1200);
  const tulis = () => p.evaluate(() => { const b = document.querySelector('.vpmr'); return b.hidden ? '-' : b.querySelector('.vpmt').textContent; });
  cek('tombol tersembunyi sebelum layar penuh', (await tulis()) == '-');
  await (await p.$('[data-vp=penuh]')).tap();
  await T(800);
  cek('layar penuh: tombol Landscape', (await tulis()) == 'Landscape', await tulis());
  const penuh = () => p.evaluate(() => document.querySelector('[data-vp=penuh]').getAttribute('aria-label'));
  cek('tombol layar penuh jadi tombol keluar', (await penuh()) == 'Keluar layar penuh');
  await (await p.$('.vpmr')).tap();
  await T(1700);
  cek('sesudah ditekan jadi Potret', (await tulis()) == 'Potret', await tulis());
  const k = await p.evaluate(() => { const r = document.querySelector('.vpl').getBoundingClientRect(); return [r.width, r.height, innerWidth, innerHeight].map(Math.round); });
  cek('gambar memenuhi layar secara mendatar', k[1] > k[3] * 0.9 || (k[2] > k[3] && k[0] > k[2] * 0.9), k.join(' '));
  await foto(p, 'landscape');
  await (await p.$('.vpmr')).tap();
  await T(1300);
  cek('ditekan lagi kembali tegak', (await tulis()) == 'Landscape' && !(await p.$('.vpputar')), await tulis());
  await foto(p, 'potret');
  await (await p.$('.vpmr')).tap();
  await T(1500);
  await (await p.$('[data-vp=penuh]')).tap();
  await T(900);
  cek('tombol keluar mengakhiri layar penuh dan kembali jadi Layar penuh', (await penuh()) == 'Layar penuh' && !(await p.evaluate(() => !!document.fullscreenElement)));
  cek('keluar layar penuh mengembalikan semuanya', !(await p.$('.vpputar')) && (await tulis()) == '-');
  await p.close();

  const q = await hal();
  await q.setRequestInterception(true);
  q.on('request', (r) => {
    if (r.url().includes('/api/stt')) return r.respond({ status: 200, contentType: 'application/json', body: '{"teks":"di mana bait thalaal badru"}' });
    if (r.url().includes('/api/ai')) return r.respond({ status: 200, contentType: 'text/event-stream', body: 'data: {"choices":[{"delta":{"content":"Ada di Mahallul Qiyam."}}]}\n' });
    if (r.url().includes('/api/')) return r.abort();
    r.continue();
  });
  await q.goto(A + '#/ai', { waitUntil: 'networkidle2' });
  await T(1200);
  const m = await q.evaluate(() => { const r = document.querySelector('#aikb').getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; });
  await q.mouse.move(...m);
  await q.mouse.down();
  await T(2600);
  await foto(q, 'rekam');
  cek('merekam: lingkaran mikrofon mengikuti suara', await q.evaluate(() => document.querySelector('#aikb').classList.contains('rek') && +document.querySelector('#aikb').style.getPropertyValue('--lv') >= 0));
  await q.mouse.up();
  await T(1500);
  cek('hasil suara tampil dulu untuk diperiksa', (await q.evaluate(() => document.querySelector('#aiq').value)) == 'di mana bait thalaal badru');
  await q.evaluate(() => document.querySelector('#aif').requestSubmit());
  await T(3500);
  const g = await q.evaluate(() => { const e = document.querySelector('.aivn'); return e && [e.querySelectorAll('.aivng i').length, e.querySelector('small').textContent, e.classList.contains('mati'), e.closest('.aim').innerText.includes('thalaal badru')]; });
  cek('gelembung pesan suara lengkap dengan teks', g && g[0] == 34 && !g[2] && g[3], JSON.stringify(g));
  await foto(q, 'suara');
  await q.evaluate(() => aiStop());
  await (await q.$('[data-vnp]')).tap();
  await T(1100);
  cek('bisa diputar, gelombang terisi', await q.evaluate(() => !!AIVNP && !AIVNP.a.paused && document.querySelectorAll('.aivng i.on').length > 2));
  await (await q.$('[data-vnp]')).tap();
  await T(200);
  cek('bisa dijeda', await q.evaluate(() => AIVNP && AIVNP.a.paused));
  await q.reload({ waitUntil: 'networkidle2' });
  await T(1200);
  cek('setelah dimuat ulang: gelombang dan teks tetap ada', await q.evaluate(() => !!document.querySelector('.aivn.mati') && document.querySelector('#aic').innerText.includes('thalaal')));
  cek('tanpa galat', !galat.length, galat.slice(0, 3).join(' | '));
  console.log(`Total: ${ok + no}, lulus: ${ok}, gagal: ${no}`);
  await br.close();
  process.exit(no ? 1 : 0);
})().catch((e) => { console.log('GAGAL', e.message); process.exit(1); });
