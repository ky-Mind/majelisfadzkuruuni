/* alat/buat-kitab-amaliyah.cjs - Membuat ulang kitab gambar Amaliyah (kitab/amaliyah) LANGSUNG dari teks di aplikasi, supaya
   kitab gambar selalu sama dengan bacaan di Maulid › Amaliyah. Sampul diambil dari halaman 1 PDF yang ada.
     PC=<puppeteer-core> node alat/buat-kitab-amaliyah.cjs keluaran.pdf
     python3 ../template-kitab/buat_halaman.py keluaran.pdf --kitab amaliyah --tujuan kitab
     node alat/uji-selaras.cjs --catat */
const pc = require(process.env.PC || 'puppeteer-core'), fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const R = path.join(__dirname, '..'), out = process.argv[2];
if (!out) { console.error('Sebutkan berkas keluaran.pdf'); process.exit(1); }
const muat = (f) => { let k; new Function('registerMaulid', fs.readFileSync(path.join(R, f), 'utf8'))((x) => (k = x)); return k.bagian; };
const A = muat('data/maulid/amaliyah.js'), arab = { 6: 'محل القيام', 7: 'النبي يا من حضر', 8: 'الدعاء', 9: 'إن قيل زرتم' };
/* Urutan seperti cetakan Majelis: Qad Kafani dan Ma fil Wujud dibaca sebelum Doa */
const G = A.map((b, i) => ({ judul: arab[i] || '', isi: b.isi, mq: i == 6 }));
G.splice(8, 0, { judul: 'قد كفاني', isi: muat('data/sholawat/qad-kafani.js')[0].isi }, { judul: 'ما في الوجود', isi: muat('data/maulid/ma-fil-wujud.js')[0].isi });
const isi = (G) => {
  const E = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;'), el = (h) => { const t = document.createElement('template'); t.innerHTML = h; return t.content.firstChild; };
  let B; const baru = () => { const p = el('<section class="p"><div class="b"></div></section>'); document.body.append(p); B = p.firstChild; }, penuh = () => B.scrollHeight > B.clientHeight + 1;
  let n = 0;
  for (const g of G) {
    baru();
    if (g.judul) B.append(el(`<h2>﴿ ${E(g.judul)} ﴾</h2>`));
    for (const x of g.isi) {
      const hias = x.pisah ? el('<div class="h">❖ ۞ ❖</div>') : null, r = el(`<p class="${x.ar.includes(' ۞ ') ? 's' : x.ar.length > 90 ? 'l' : 't'}${g.mq && x.ar.includes('(') ? ' u' : ''}"><span>${E(x.ar)}</span></p>`);
      if (hias) B.append(hias);
      B.append(r); n++;
      /* satu bait satu baris; yang terlalu lebar dirapatkan */
      if (r.classList.contains('s')) { const u = r.firstChild, w = u.offsetWidth + (r.classList.contains('u') ? 34 : 0), c = B.clientWidth; if (w > c - 8) u.style.fontSize = ((c - (r.classList.contains('u') ? 34 : 0)) / w) * 0.985 + 'em'; }
      if (penuh()) { if (hias) hias.remove(); r.remove(); baru(); if (hias) B.append(hias); B.append(r); if (penuh()) throw new Error('bait tidak muat: ' + x.ar); }
    }
  }
  return { halaman: document.querySelectorAll('.p').length, bait: n };
};
const css = `@page{size:210mm 297mm;margin:0}*{box-sizing:border-box}body{margin:0;direction:rtl;font-family:'Scheherazade New';color:#000}
.p{position:relative;width:210mm;height:297mm;padding:22mm 17mm;break-after:page;overflow:hidden}.p:last-child{break-after:auto}
.p::before,.p::after{content:'';position:absolute;inset:10.5mm;border:.5mm dotted #000}.p::after{inset:11.7mm}
.b{height:100%;display:flex;flex-direction:column;justify-content:safe center;gap:1.2mm}.b>*{flex:none}
p{margin:0;text-align:center;font-size:23pt;line-height:1.72}.s{white-space:nowrap}.s span{display:inline-block}.l{text-align:justify;text-align-last:center;font-size:21.5pt}
.u{border-block:.35mm solid #000;align-self:center;padding:0 4mm;margin-block:-.35mm 0}h2{margin:0 0 5mm;text-align:center;font-size:25pt;line-height:1.6}.h{text-align:center;font-family:Amiri;font-size:17pt;line-height:1.7;letter-spacing:3mm}`;
(async () => {
  const b = await pc.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox'] }), p = await b.newPage();
  await p.setContent(`<!doctype html><html lang="ar"><meta charset="utf-8"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Scheherazade+New:wght@400;700&family=Amiri&display=block"><style>${css}</style><body></body></html>`, { waitUntil: 'networkidle0' });
  const f = await p.evaluate(async () => { await document.fonts.load('400 20px "Scheherazade New"', 'ابن'); await document.fonts.load('700 20px "Scheherazade New"', 'ابن'); await document.fonts.load('20px Amiri', '۞'); return document.fonts.check('400 20px "Scheherazade New"', 'ابن'); });
  if (!f) throw new Error('huruf belum termuat');
  console.log(await p.evaluate(isi, G));
  await p.pdf({ path: out + '.isi', preferCSSPageSize: true, printBackground: true });
  await b.close();
  execFileSync('pdfseparate', ['-f', '1', '-l', '1', path.join(R, 'kitab/amaliyah/pdf/juz-1.pdf'), out + '.sampul']);
  execFileSync('pdfunite', [out + '.sampul', out + '.isi', out]);
  [out + '.sampul', out + '.isi'].forEach((x) => fs.unlinkSync(x));
})().catch((e) => { console.error(e); process.exit(1); });
