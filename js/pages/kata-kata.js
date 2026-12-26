/* js/pages/kata-kata.js - Kata-kata di Beranda (data yang bisa diedit) dan halaman Kata Mutiara */
let QEDIT = -1;
const QA = () => {
  if (!S.qa) {
    S.qa = QUOTES.map((q) => ({ t: q[1], p: q[0] }));
    if (S.qs) {
      S.qs.forEach((t) => S.qa.push({ t, p: 'any' }));
      delete S.qs;
    }
  }
  return S.qa;
};
const PNM = { pagi: 'Pagi', siang: 'Siang', sore: 'Sore', malam: 'Malam', any: 'Kapan saja' };
/* Kata Mutiara: mahfuzhat (data/mahfuzhat.js) dan kata-kata yang bisa diedit di Pengaturan, disaring per tema. Tombol
   bagikan membuka lembar yang sama dengan ayat Al-Qur'an (js/pages/kartu-ayat.js): kartu bergambar, teks, atau salin. */
let MTPIL = 'Semua';
const mtDaftar = () => [...MAHF, ...QA().map((q) => ({ t: q.t, g: 'Harian' }))];
const mtKartu = (m, i) =>
  `<div class="card mtk">${m.ar ? `<p class="mta" lang="ar" dir="rtl">${esc(m.ar)}</p><p class="mtlt">${esc(m.lt)}</p>` : ''}<p>${m.ar ? esc(m.t) : `“${esc(m.t)}”`}</p><div class="mtb"><small>${m.ar ? 'Mahfuzhat · ' + m.g : 'Kata harian'}</small><button type="button" class="ib" data-mtsh="${i}" aria-label="Bagikan: ${esc(m.t)}" title="Bagikan">${ic('share', 20)}</button></div></div>`;
P.mutiara = () => ({
  html:
    head('Kata Mutiara') +
    `<div class="chips zkc mtc" role="group" aria-label="Tema">${['Semua', ...Object.keys(MAHFUZHAT), 'Harian']
      .map((g) => `<button type="button" class="chip2" data-mtg="${g}">${g}</button>`)
      .join('')}</div><div id="mtl"></div>`,
  init() {
    const D = mtDaftar();
    MTPIL = 'Semua';
    const gambar = () => {
      $$('[data-mtg]').forEach((b) => {
        const on = b.dataset.mtg == MTPIL;
        b.classList.toggle('on', on);
        b.setAttribute('aria-pressed', on);
      });
      $('#mtl').innerHTML =
        D.map((m, i) => (MTPIL == 'Semua' || m.g == MTPIL ? mtKartu(m, i) : '')).join('') ||
        '<div class="card mut">Belum ada kata-kata. Tambahkan di Pengaturan.</div>';
    };
    gambar();
    $('.mtc').onclick = (e) => {
      const g = e.target.closest('[data-mtg]');
      if (!g || g.dataset.mtg == MTPIL) return;
      const T = $$('[data-mtg]'),
        dulu = T.find((b) => b.dataset.mtg == MTPIL),
        isi = $('#mtl'),
        /* Hanya kartu yang mungkin terlihat yang disalin, supaya ringan di HP lama */
        lama = gerakKurang() ? null : isiSalin(isi, [...isi.children].slice(0, 40).map((x) => x.cloneNode(true)));
      MTPIL = g.dataset.mtg;
      gambar();
      pilTengah(g, $('.mtc').scrollLeft);
      pilWarna(dulu, g);
      if (lama) isiGeser(isi, lama, T.indexOf(g) < T.indexOf(dulu) ? -1 : 1);
    };
    $('#mtl').onclick = (e) => {
      const b = e.target.closest('[data-mtsh]');
      if (!b) return;
      const m = D[b.dataset.mtsh],
        ref = m.ar ? 'Mahfuzhat · ' + m.g : 'Kata Mutiara';
      bagikanAyat(
        { ar: m.ar, lt: m.lt, tr: m.t, ref, kata: 1, berkas: 'kata-mutiara-' + (+b.dataset.mtsh + 1) },
        `${m.ar ? m.ar + '\n\n' + m.lt + '\n\n' : ''}“${m.t}”\n\n${ref}, Majelis Fadzkuruuni\nhttps://majelisfadzkuruuni.web.id`
      );
    };
  },
});
/* Indeks kata yang sedang tampil disimpan di luar halaman: saat Beranda digambar ulang (kembali, geser keluar), kata yang
   sama langsung tampil tanpa animasi, jadi halaman tidak terlihat seperti dimuat ulang. Berganti tiap 9 detik. */
let QI = null;
function qrot() {
  const el = $('#qtx');
  if (!el) return;
  if (QI == null) QI = Math.floor(Math.random() * 97);
  const show = (ganti) => {
    const e = $('#qtx');
    if (!e) return clearInterval(P.tq);
    const p = periode(),
      A = QA(),
      L = A.filter((q) => q.p == p || q.p == 'any').map((q) => q.t),
      K = L.length ? L : A.map((q) => q.t),
      /* Mahfuzhat yang pendek ikut bergantian dengan kata harian */
      MP = K.length ? MAHF.filter((m) => m.t.length <= 95).map((m) => m.t) : [],
      M = MP.flatMap((m, i) => [K[i % K.length], m]);
    if (ganti) QI++;
    e.classList.remove('qs2');
    e.textContent = M[QI % M.length] || '';
    if (ganti) {
      void e.offsetWidth;
      e.classList.add('qs2');
    }
  };
  show(false);
  clearInterval(P.tq);
  P.tq = setInterval(() => show(true), 9000);
}
