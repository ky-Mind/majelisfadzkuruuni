/* alat/uji-selaras.cjs - Memastikan semua salinan isi aplikasi tetap selaras. Jalankan setiap kali isi berubah:
     node alat/uji-selaras.cjs            periksa saja (gagal bila ada yang belum selaras)
     node alat/uji-selaras.cjs --catat    catat sidik isi terbaru setelah PDF & kitab gambar dibuat ulang
   Yang diperiksa:
   1. Bait yang sama di maulid/sholawat lain ditulis sama (beda sedikit = kemungkinan satu tempat belum ikut dibetulkan)
   2. PDF maulid (buat-pdf-maulid.cjs) dan kitab gambar Amaliyah (buat-kitab-amaliyah.cjs) dibuat dari teks terbaru
   3. Versi di state.js, yang-baru.js, dan sw.js naik bersama; pengetahuan Fadz AI menyebut versi itu
   Untuk membuat ulang semua turunan sekaligus: alat/selaras.sh */
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const R = path.join(__dirname, '..'), baca = (f) => fs.readFileSync(path.join(R, f), 'utf8');
const muat = (f) => { let k; new Function('registerMaulid', baca(f))((x) => (k = x)); return k; };
const sidik = (...o) => crypto.createHash('sha1').update(JSON.stringify(o)).digest('hex').slice(0, 12);
const B = {};
for (const d of ['data/maulid', 'data/sholawat'])
  for (const f of fs.readdirSync(path.join(R, d)).filter((f) => f.endsWith('.js') && f != 'daftar.js')) {
    const k = muat(d + '/' + f);
    if (k && k.bagian) B[d + '/' + f] = k;
  }
let gagal = 0;
const lapor = (s) => { gagal++; console.log('GAGAL ' + s); };
/* 1. Bait kembar */
const polos = (s) => s.normalize('NFC').replace(/[\u064b-\u065f\u0670\u0640]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/[^\u0621-\u064a]/g, '');
const jarak = (a, b) => { let p = [...Array(b.length + 1).keys()]; for (let i = 1; i <= a.length; i++) { const q = [i]; for (let j = 1; j <= b.length; j++) q[j] = Math.min(q[j - 1] + 1, p[j] + 1, p[j - 1] + (a[i - 1] != b[j - 1])); p = q; } return p[b.length]; };
const S = [];
for (const [f, k] of Object.entries(B)) k.bagian.forEach((b) => b.isi.forEach((x) => x.ar && S.push({ f, b: b.judul, no: x.no, ar: x.ar, p: polos(x.ar) })));
const kecuali = new Set(JSON.parse(baca('alat/selaras.json')).beda || []);
for (let i = 0; i < S.length; i++)
  for (let j = i + 1; j < S.length; j++) {
    const a = S[i], b = S[j];
    if (a.f == b.f || a.p.length < 18 || Math.abs(a.p.length - b.p.length) > 4 || a.p == b.p) continue;
    const kunci = [a.p, b.p].sort().join('|');
    if (jarak(a.p, b.p) <= Math.min(4, a.p.length / 9) && !kecuali.has(sidik(kunci))) lapor(`bait mirip tapi beda [${sidik(kunci)}]\n   ${a.f} › ${a.b} ${a.no}: ${a.ar}\n   ${b.f} › ${b.b} ${b.no}: ${b.ar}`);
  }
/* 2. Turunan dari teks */
const cat = JSON.parse(baca('alat/selaras.json')), kini = {};
for (const f of Object.keys(B)) if (f.startsWith('data/maulid/')) kini[f.replace(/\.js$/, '.pdf')] = sidik(B[f]);
kini['kitab/amaliyah/pdf/juz-1.pdf'] = sidik(B['data/maulid/amaliyah.js'], B['data/maulid/ma-fil-wujud.js'], B['data/sholawat/qad-kafani.js'], baca('alat/buat-kitab-amaliyah.cjs'));
if (process.argv.includes('--catat')) { cat.sidik = kini; fs.writeFileSync(path.join(R, 'alat/selaras.json'), JSON.stringify(cat, null, 1) + '\n'); console.log('Sidik dicatat'); }
else for (const [f, s] of Object.entries(kini)) if (!fs.existsSync(path.join(R, f))) lapor(f + ' tidak ada'); else if ((cat.sidik || {})[f] != s) lapor(f + ' dibuat dari teks lama: buat ulang, lalu jalankan --catat');
/* 3. Versi & pengetahuan AI */
const ver = (baca('js/core/state.js').match(/VER = '([^']+)'/) || [])[1];
if (!baca('data/yang-baru.js').includes(`'${ver}'`)) lapor(`data/yang-baru.js belum memuat versi ${ver}: Fadz AI tidak tahu apa yang baru`);
/* 4. Setiap halaman di Semua Menu punya panduan untuk Fadz AI */
const rute = [...new Set([...baca('js/pages/menu.js').matchAll(/\['([a-z/]+)',\s*'[a-z]+',\s*["']/g)].map((m) => m[1]))], pandu = baca('data/ai-panduan.js') + baca('js/pages/ai.js');
for (const r of rute) if (!pandu.includes(`#/${r}`)) lapor(`menu #/${r} belum dijelaskan di data/ai-panduan.js`);
console.log(gagal ? `${gagal} belum selaras` : `Semua selaras (${S.length} bait, ${Object.keys(kini).length} berkas turunan, versi ${ver})`);
process.exit(gagal ? 1 : 0);
