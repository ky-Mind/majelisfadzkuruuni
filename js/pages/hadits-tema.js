/* js/pages/hadits-tema.js - Hadis bertema dari HadeethEnc.com (Ensiklopedia Hadis Nabi, terjemah Indonesia), API publik.
   - #/hadits            : kartu baru "Hadis bertema" di atas daftar kitab
   - #/hadits/tema       : 7 kategori utama + jumlah hadis
   - #/hadits/tema/<k>   : sub-kategori dan daftar hadis kategori itu (20 per halaman, "Muat lagi")
   - #/hadits/tema/<k>/<id> : teks Arab, terjemah, derajat, takhrij, faedah; penjelasan disembunyikan (perlu tinjauan
     ustadz karena sumbernya bukan dari kalangan Aswaja/Syafi'i)
   Sumber disebut di setiap halaman sesuai syarat pemakaian HadeethEnc. Jawaban API disimpan service worker (sw.js,
   cache 'fz-data') sehingga yang pernah dibuka tetap terbaca tanpa internet. Gaya: .hdt-* di css/app.css. */
(() => {
  const API = 'https://hadeethenc.com/api/v1/';
  const ambil = async (u) => {
    const r = await fetch(API + u);
    if (!r.ok) throw new Error(r.status);
    return r.json();
  };
  let KAT = null;
  const kategori = async () => (KAT = KAT || (await ambil('categories/list/?language=id')));
  const jml = (n) => (+n).toLocaleString('id-ID');
  const sumber = `<p class="mut hdt-src">Sumber: <a href="https://hadeethenc.com/id/home" target="_blank" rel="noopener">HadeethEnc.com</a> (Ensiklopedia Hadis Nabi, terjemah Indonesia).</p>`;
  const muat = '<div class="card mut" style="text-align:center">Memuat…</div>';
  const gagal =
    '<div class="card mut">Gagal memuat. Periksa internet lalu coba lagi.<br><button class="btn s" data-hdtulang style="margin-top:10px">Coba lagi</button></div>';
  const derajat = (g) => {
    const t = (g || '').toLowerCase(),
      w = /sahih|shahih/.test(t) ? 'ok' : /hasan/.test(t) ? 'hs' : /da.?if|lemah/.test(t) ? 'lm' : 'ln';
    return `<span class="hdt-dr ${w}">${esc(g || '-')}</span>`;
  };

  /* Kartu di halaman Hadits Nabi */
  const kartu = `<a class="card hdt-kartu" href="#/hadits/tema"><span class="si">${ic('book', 22)}</span><span class="t"><b>Hadis bertema<span class="hdt-baru">Baru</span></b><br><small class="mut">2.700+ hadis pilihan per tema (Akidah, Fikih, Adab, …) lengkap dengan derajat dan takhrij</small></span>${ic('next', 18)}</a>`;

  const TEMA_AKAR = () => ({
    html: head('Hadis bertema', '#/hadits') + `<div id="hdt">${muat}</div>` + sumber,
    async init() {
      try {
        const L = (await kategori()).filter((x) => !x.parent_id);
        $('#hdt').innerHTML = list(
          L,
          (x) =>
            `<a class="row" href="#/hadits/tema/${x.id}"><span class="t"><b>${esc(x.title)}</b><br><small>${jml(x.hadeeths_count)} hadis</small></span>${ic('next', 18)}</a>`
        );
      } catch (e) {
        $('#hdt').innerHTML = gagal;
      }
    },
  });

  const TEMA_DAFTAR = (k) => ({
    html: head('Hadis bertema', '#/hadits/tema') + `<div id="hdt">${muat}</div>` + sumber,
    async init() {
      const el = $('#hdt');
      try {
        const K = await kategori(),
          ini = K.find((x) => x.id == k),
          induk = ini && ini.parent_id ? '#/hadits/tema/' + ini.parent_id : '#/hadits/tema',
          sub = K.filter((x) => x.parent_id == k && +x.hadeeths_count > 0);
        const ba = $('#view .bar .bk');
        if (ba) ba.setAttribute('href', induk);
        const jd = $('#view .bar h1');
        if (jd && ini) jd.textContent = ini.title;
        let hal = 1,
          akhir = 1;
        const isi = [];
        const gambar = () => {
          el.innerHTML =
            (sub.length
              ? `<div class="hdt-chips">${sub.map((x) => `<a href="#/hadits/tema/${x.id}">${esc(x.title)}<small>${jml(x.hadeeths_count)}</small></a>`).join('')}</div>`
              : '') +
            list(
              isi,
              (x, i) =>
                `<a class="row" href="#/hadits/tema/${k}/${x.id}"><span class="num">${i + 1}</span><span class="t"><b>${esc(x.title)}</b></span>${ic('next', 18)}</a>`
            ) +
            (hal < akhir
              ? `<button class="btn s" data-hdtlagi style="width:100%;margin-top:12px">Muat lagi</button>`
              : '');
        };
        const halaman = async () => {
          const d = await ambil(`hadeeths/list/?language=id&category_id=${k}&page=${hal}&per_page=20`);
          akhir = +d.meta.last_page;
          isi.push(...d.data);
          gambar();
        };
        await halaman();
        el.onclick = async (e) => {
          const b = e.target.closest('[data-hdtlagi]');
          if (!b) return;
          b.disabled = true;
          b.textContent = 'Memuat…';
          hal++;
          try {
            await halaman();
          } catch (er) {
            hal--;
            b.disabled = false;
            b.textContent = 'Gagal, coba lagi';
          }
        };
      } catch (e) {
        el.innerHTML = gagal;
      }
    },
  });

  const TEMA_DETAIL = (k, id) => ({
    html: head('Hadis', '#/hadits/tema/' + k) + `<div id="hdt">${muat}</div>` + sumber,
    async init() {
      const el = $('#hdt');
      try {
        const h = await ambil(`hadeeths/one/?language=id&id=${id}`);
        el.innerHTML = `<div class="card"><b class="hd-judul">${esc(h.title)}</b>
<div class="hdt-meta">${derajat(h.grade)}<small>${esc(h.attribution || '')}</small></div>
<div class="ar2">${esc(h.hadeeth_ar || '')}</div>
<div class="hd-lbl">Terjemahan</div><p class="hd-tr">${esc(h.hadeeth || '')}</p>
${
  h.hints && h.hints.length
    ? `<div class="hd-lbl">Pelajaran dari hadis ini</div><ol class="hdt-faedah">${h.hints
        .map(
          (x) =>
            `<li>${esc(
              String(x)
                .replace(/^\s*\d+\s*[-.)]\s*/, '')
                .trim()
            )}</li>`
        )
        .join('')}</ol>`
    : ''
}
${h.explanation ? `<details class="hdt-plj"><summary>Penjelasan hadis</summary><p class="mut note">Penjelasan dari HadeethEnc, belum ditinjau ustadz Fadzkuruuni. Untuk masalah hukum, tanyakan kepada ustadz.</p><p class="hd-tr">${esc(h.explanation)}</p></details>` : ''}</div>`;
      } catch (e) {
        el.innerHTML = gagal;
      }
    },
  });

  document.addEventListener('click', (e) => e.target.closest('[data-hdtulang]') && route());

  const asli = P.hadits;
  P.hadits = (b, c, d) => {
    if (b == 'tema') return d ? TEMA_DETAIL(c, d) : c ? TEMA_DAFTAR(c) : TEMA_AKAR();
    const r = asli(b, c);
    if (!b && r && r.html) r.html = r.html.replace('<div class="list">', kartu + '<div class="list">');
    return r;
  };
})();
