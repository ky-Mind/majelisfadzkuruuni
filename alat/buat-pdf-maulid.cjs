/* alat/buat-pdf-maulid.cjs - Membuat ulang PDF tiap maulid/qasidah (data/maulid/<id>.pdf) LANGSUNG dari data yang tampil di
   aplikasi (data/maulid/<id>.js), agar file "Ke perangkat" selalu identik dengan isi aplikasi.
   Jalankan setiap kali teks maulid berubah, dengan server lokal aplikasi menyala:
     PC=<puppeteer-core> node alat/buat-pdf-maulid.cjs [http://localhost:8766/] [id …] */
const pc = require(process.env.PC || 'puppeteer-core');
const path = require('path');
const ASAL = (process.argv[2] || 'http://localhost:8766/').replace(/\/?$/, '/');
const PILIH = process.argv.slice(3);
const esc = (s) =>
  String(s || '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const lembar = (d, m) => `<!doctype html><html lang="id"><head><meta charset="utf-8">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&display=block">
<style>
@page { size: A4; margin: 18mm 16mm 20mm; }
body { font-family: 'Times New Roman', Times, serif; color: #111; font-size: 11.5pt; line-height: 1.5; }
.sampul { text-align: center; padding: 60mm 0 0; page-break-after: always; }
.sampul h1 { font-size: 26pt; margin: 0 0 6mm; }
.sampul .ar { font-size: 30pt; margin: 0 0 8mm; }
.sampul p { color: #444; margin: 2mm 0; }
h2 { font-size: 15pt; margin: 0 0 4mm; padding-bottom: 2mm; border-bottom: 1px solid #999; page-break-after: avoid; }
.bg { page-break-before: always; }
.b { display: flex; gap: 4mm; padding: 3mm 0; border-bottom: 1px solid #ddd; page-break-inside: avoid; }
.nada { text-align: center; font-family: 'Amiri', serif; font-size: 16pt; letter-spacing: 3mm; color: #234a7d; padding: 3mm 0 1mm; page-break-after: avoid; }
.n { flex: none; width: 7mm; height: 7mm; border: 1px solid #555; border-radius: 50%; font-size: 8.5pt; display: grid; place-items: center; margin-top: 2mm; }
.t { flex: 1; min-width: 0; }
.ar { font-family: 'Amiri', serif; direction: rtl; text-align: right; font-size: 18pt; line-height: 2.1; }
.lt { font-style: italic; margin: 1mm 0 0; }
.id { color: #333; margin: 1mm 0 0; }
</style></head><body>
<div class="sampul"><h1>${esc(m.judul || d.judul)}</h1>${d.arab ? `<div class="ar">${esc(d.arab)}</div>` : ''}${m.sumber ? `<p>${esc(m.sumber)}</p>` : ''}<p>Arab · Latin · Terjemah</p><p style="margin-top:30mm">Majelis Fadzkuruuni · majelisfadzkuruuni.web.id</p></div>
${m.bagian
  .map(
    (b, i) =>
      `<section class="${i ? 'bg' : ''}"><h2>${esc(b.judul)}</h2>${b.isi
        .map(
          (x) =>
            `${x.pisah ? '<div class="nada">❖ ۞ ❖</div>' : ''}<div class="b"><span class="n">${esc(x.no)}</span><div class="t"><div class="ar">${esc(x.ar)}</div>${x.lt ? `<p class="lt">${esc(x.lt)}</p>` : ''}${x.id ? `<p class="id">${esc(x.id)}</p>` : ''}</div></div>`
        )
        .join('')}</section>`
  )
  .join('')}
</body></html>`;
(async () => {
  const b = await pc.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox'] });
  const p = await b.newPage();
  await p.goto(ASAL + '?pdf=1#/', { waitUntil: 'networkidle2' });
  const daftar = await p.evaluate(() =>
    MAULID_DAFTAR.filter((x) => x.berkas && x.majelis != 'sholawat').map((x) => ({
      id: x.id,
      judul: x.judul,
      arab: x.arab,
    }))
  );
  for (const d of daftar) {
    if (PILIH.length && !PILIH.includes(d.id)) continue;
    const m = await p.evaluate(async (id) => JSON.parse(JSON.stringify(await maulidAmbil(id))), d.id);
    if (!m) continue;
    const q = await b.newPage();
    await q.setContent(lembar(d, m), { waitUntil: 'networkidle0' });
    await q.evaluate(() => document.fonts.ready);
    const out = path.join(__dirname, '..', 'data', 'maulid', d.id + '.pdf');
    await q.pdf({
      path: out,
      format: 'A4',
      printBackground: true,
      displayHeaderFooter: true,
      headerTemplate: '<span></span>',
      footerTemplate: `<div style="width:100%;font-size:8pt;color:#777;text-align:center;font-family:serif">${esc(m.judul || d.judul)} · Majelis Fadzkuruuni · <span class="pageNumber"></span>/<span class="totalPages"></span></div>`,
      margin: { top: '18mm', bottom: '20mm', left: '16mm', right: '16mm' },
    });
    await q.close();
    console.log('PDF', d.id, m.bagian.length, 'bagian');
  }
  await b.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
