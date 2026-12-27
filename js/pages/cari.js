/* js/pages/cari.js - Pencarian seluruh isi aplikasi (Beranda) dan pencarian Pengaturan, satu mesin untuk keduanya.
   Semua isi dibaca langsung dari data aplikasi, jadi bacaan, menu, atau pengaturan yang ditambah otomatis ikut tercari.
   Yang dicari: judul, teks Arab (dengan atau tanpa harakat), latin (sholawat = shalawat = salawat), dan terjemah Indonesia.
   Belum termasuk: isi halaman kitab bergambar; dari kitab yang tercari adalah judul dan daftar isinya. */

/* Bentuk baku: huruf kecil, tanpa harakat & tanda latin; semua alif, ya, dan ta marbutah disamakan */
const cariNorm = (t) =>
  String(t || '')
    .toLowerCase()
    .replace(/[‘’'`´ʿʾʻʼ]/g, '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f\u0610-\u061a\u0640\u064b-\u065f\u0670\u06d6-\u06ed]/g, '')
    .replace(/\u0671/g, '\u0627')
    .replace(/[\u0649\u06cc]/g, '\u064a')
    .replace(/\u0629/g, '\u0647')
    .replace(/\u06a9/g, '\u0643')
    .replace(/[^a-z0-9\u0621-\u064a]+/g, ' ')
    .trim();
/* Ejaan latin longgar: sh/sy/s, dz/dh/z/d, kh/h, q/k, o/a, dan huruf ganda dianggap sama; spasi diabaikan */
const cariLonggar = (n) =>
  n
    .replace(/sh|sy|ts/g, 's')
    .replace(/d[zhl]|z/g, 'd')
    .replace(/kh|ch/g, 'h')
    .replace(/th/g, 't')
    .replace(/gh/g, 'g')
    .replace(/q/g, 'k')
    .replace(/v/g, 'f')
    .replace(/oo|ou/g, 'u')
    .replace(/ee|iy/g, 'i')
    .replace(/o/g, 'a')
    .replace(/ /g, '')
    .replace(/(.)\1+/g, '$1');

/* Urutan kelompok hasil bila nilainya sama, dan ikonnya */
const CARIK = {
  Menu: 'grid',
  Pengaturan: 'sliders',
  Surah: 'book',
  Ayat: 'book',
  'Wirid & doa': 'beads',
  'Maulid & sholawat': 'heart',
  Kitab: 'book',
  Hadis: 'book',
  'Asmaul Husna': 'spark',
  'Zakat & sedekah': 'heart',
  'Kata mutiara': 'heart',
  Bantuan: 'info',
  'Yang baru': 'rot',
};
let CARIX = null,
  CARIP = null,
  CARIQ = null, // null = teks Al-Qur'an belum dimuat, 1 = sedang, 2 = siap, 3 = gagal
  CARIV = -1;

/* Pengaturan sampai ke tiap pilihan: halaman aslinya digambar di luar layar lalu judul, sakelar, dan tombolnya dibaca */
function cariSetelan(tam) {
  const teks = (e) => (e ? e.textContent : '').replace(/\s+/g, ' ').trim();
  SETGROUPS.forEach(([g, ikon, nama, ket]) => {
    const h = g[0] == '#' ? g : '#/pengaturan/' + g;
    tam(nama, h, 'Pengaturan', { s: ket, ikon });
    if (g[0] == '#' || !SETPAGES[g]) return;
    const baca = (sub, jalur) => {
      const el = document.createElement('div');
      try {
        el.innerHTML = SETPAGES[g](sub).html;
      } catch (e) {
        return [];
      }
      const hs = sub ? h + '/' + sub : h,
        lihat = new Set([teks(el.querySelector('h1'))]);
      let bab = '';
      $$('h2,h3,label,.srw .t,.lc .t,.ftpr>span,button,a.srw .t', el).forEach((e) => {
        if (e.closest('[hidden],.bar,a.row')) return;
        const pertama = [...e.childNodes].find((n) => teks(n)),
          x = teks(e.matches('button') ? (e.querySelector('small') || e) : pertama || e);
        if (/^H[23]$/.test(e.tagName)) bab = x;
        if (x.length < 2 || x.length > 60 || !/[a-z]/i.test(x) || lihat.has(x)) return;
        lihat.add(x);
        const ctt = teks(e.querySelector('small'));
        tam(x, hs, 'Pengaturan', {
          s: [...jalur, bab != x ? bab : ''].filter(Boolean).join(' › '),
          kw: ctt != x ? ctt : '',
          ikon,
          so: x,
        });
      });
      return sub
        ? []
        : $$('a.row[href^="' + h + '/"]', el).map((r) => {
            const t = r.querySelector('.t'),
              j = t && t.firstChild ? teks(t.firstChild) : '';
            tam(j, r.getAttribute('href'), 'Pengaturan', { s: nama, kw: teks(t), ikon });
            return [r.getAttribute('href').split('/')[3], j];
          });
    };
    baca(undefined, [nama]).forEach(([sub, j]) => baca(sub, [nama, j]));
  });
  [
    ['Foto profil', '', 'edit foto avatar gambar'],
    ['Nama panggilan', '/nama', 'nama profil'],
    ['Jenis kelamin', '/jk', 'laki laki perempuan gender'],
    ['Nomor WhatsApp', '/wa', 'nomor wa telepon hp saluran komunitas channel whatsapp'],
  ].forEach(([j, r, kw]) => tam(j, '#/pengaturan/akun' + r, 'Pengaturan', { s: 'Akun & Profil', kw, ikon: 'user' }));
}
function cariIndeks() {
  /* Nama menu bisa diubah admin: disusun ulang saat susunan baru terbit */
  if (CARIX && CARIV === TATAV) return CARIX;
  CARIV = TATAV;
  const X = [],
    polos = (t) => String(t || '').replace(/<[^>]+>/g, ' '),
    /* o: s keterangan · ar/lt/id isi · kw kata kunci tersembunyi · kh halaman kitab · no/so yang disorot setelah dibuka */
    tam = (j, h, k, o = {}) => j && X.push({ j: polos(j), h, k, ...o });
  tataMenu().forEach(([g, L]) => L.forEach(([r, i, n]) => tam(n, '#/' + r, 'Menu', { s: 'Semua Menu › ' + g, ikon: i })));
  Object.entries(TPOOL).forEach(([r, v]) => {
    if (!X.some((x) => x.h == '#/' + r)) tam(tNama(r, v[1]), '#/' + r, 'Menu', { ikon: v[0] });
  });
  cariSetelan(tam);
  NAMA.forEach((n, i) => tam(n, '#/quran/' + (i + 1), 'Surah', { s: `Surah ke-${i + 1} · ${ARTI[i]} · ${AYAT[i]} ayat`, kw: 'surah surat' }));
  [
    ['w', WN, WD],
    ['d', MENU.doa, DD],
  ].forEach(([t, N, D]) =>
    N.forEach((n, i) => {
      const isi = D[i] || [],
        as = t == 'w' && i == 2;
      tam(n, as ? '#/asma' : isi.length ? `#/baca/${t}/${i}` : null, 'Wirid & doa', { s: t == 'w' ? 'Wirid' : 'Doa' });
      isi.forEach(
        (x, k) => x && tam(x[0], `#/bacaan/${t}/${i}/${k}`, 'Wirid & doa', { s: polos(n), ar: polos(x[1]), id: polos(x[2]), so: 1 })
      );
    })
  );
  TH.forEach((x) => tam(x[0], x[3] || '#/tahlil', 'Wirid & doa', { s: 'Tahlil & Yasin', ar: polos(x[1]), id: polos(x[2]), so: 1 }));
  MAULID_DAFTAR.forEach((m) => {
    const h = m.rute || (m.berkas ? '#/maulid/' + m.id : null);
    tam(m.judul, h, 'Maulid & sholawat', { s: m.ket || (m.majelis == 'sholawat' ? 'Sholawat Majelis Fadzkuruuni' : 'Maulid'), ar: m.arab });
    const M = MAULID_ISI[m.id];
    if (!M) return;
    M.bagian.forEach((b, i) => {
      const hb = m.rute || `#/maulid/${m.id}/${i}`,
        nm = M.bagian.length > 1 ? `${m.judul} › ${b.judul}` : m.judul;
      if (M.bagian.length > 1) tam(b.judul, hb, 'Maulid & sholawat', { s: m.judul });
      b.isi.forEach((x) =>
        tam(`${nm}, bait ${x.no}`, hb, 'Maulid & sholawat', { ar: x.ar, lt: x.lt, id: x.id, no: x.no, bait: 1 })
      );
    });
  });
  KITAB_DAFTAR.forEach((k) =>
    tam(k.judul, k.teks ? '#/maulid/' + k.teks : k.berkas ? '#/kitab/' + k.id : null, 'Kitab', {
      s: k.kelompok == 'pondok' ? 'Karya Pondok Fadzkuruuni' : k.ket || 'Kitab',
      ar: k.arab,
    })
  );
  Object.entries(KITAB_INDEKS).forEach(([id, E]) => {
    const k = KITAB_DAFTAR.find((x) => x.id == id);
    if (k)
      E.forEach((e) =>
        tam(e[1], `#/kitab/${id}/${e[3]}`, 'Kitab', { s: `${k.judul} · hal. ${e[4]}`, ar: e[0], kw: e[2], kh: `${id}|${e[3]}|${e[4]}` })
      );
  });
  HADIS_KITAB.forEach((k) =>
    k.h.forEach((x) =>
      tam(x[4] || 'Hadis no. ' + x[0], `#/hadits/${k.id}/${x[0]}`, 'Hadis', { s: `${k.nama} no. ${x[0]}`, ar: x[2], id: x[3], so: 1 })
    )
  );
  HADITS.forEach((h) => tam(h[1].slice(0, 70), '#/hadits', 'Hadis', { s: h[2], ar: h[0], id: h[1] }));
  ASMA.forEach((a, i) =>
    tam(a[1], '#/asma/' + a[0], 'Asmaul Husna', { s: a[2], ar: a[3], id: (ASMX[i] || '').split('|').slice(1).join(' ') })
  );
  (MENU.zakat || []).forEach((m) => {
    const z = ZILMU[m[0]];
    tam(m[1], '#/sedekah/' + m[0], 'Zakat & sedekah', { id: polos(z && z.ringkas) });
    ((z && z.kutipan) || []).forEach((q) =>
      tam(q.src, '#/sedekah/' + m[0], 'Zakat & sedekah', { s: polos(m[1]), ar: q.ar, id: q.id, so: 1 })
    );
  });
  QUOTES.forEach((q) => q && tam(q[1], '#/mutiara', 'Kata mutiara'));
  MAHF.forEach((m) =>
    tam(m.t, '#/mutiara', 'Kata mutiara', { s: 'Mahfuzhat · ' + m.g, ar: m.ar, lt: m.lt, id: m.t, kw: 'mahfudzat pepatah arab', so: m.t })
  );
  TUTOR.forEach((v) => tam(v.judul, '#/tutorial/' + v.id, 'Bantuan', { s: 'Video tutorial', id: v.ket }));
  AI_PANDUAN.forEach((x) => tam(x[0], x[3], 'Bantuan', { s: 'Panduan', id: x[2], kw: x[1] }));
  aiVersi().forEach(([v, L]) => tam('Versi ' + v, '#/pengaturan/tentang', 'Yang baru', { id: L.join('; '), kw: 'pembaruan update' }));
  if (CARIQT)
    CARIQT[0].forEach((s, i) =>
      s.ayahs.forEach((a, n) =>
        tam(`${NAMA[i]} ayat ${n + 1}`, `#/quran/${i + 1}/${n + 1}`, 'Ayat', {
          ar: a.text,
          id: CARIQT[1][i].ayahs[n].text,
          lt: CARIQT[2][i].ayahs[n].text.replace(/<[^>]+>/g, ''),
          bait: 1,
        })
      )
    );
  return (CARIX = X);
}
/* Bentuk baku disiapkan sedikit demi sedikit di sela bingkai supaya mengetik tidak tersendat */
const cariBaku = (x) => {
  if (x.n == null) {
    x.n = cariNorm(x.j);
    x.b = cariNorm([x.ar, x.lt, x.id, x.s, x.kw].filter(Boolean).join(' '));
  }
  return x;
};
let CARIB = null;
function cariSiapkan() {
  const X = cariIndeks();
  if (CARIB == X) return;
  CARIB = X;
  let i = 0;
  const l = () => {
    if (CARIB != X) return;
    const t = performance.now();
    while (i < X.length && performance.now() - t < 7) cariBaku(X[i++]);
    if (i < X.length) setTimeout(l, 4);
  };
  l();
}
/* Isi yang dimuat saat pertama mencari: maulid & sholawat, teks panjang wirid, lalu teks Al-Qur'an (sekitar 1 MB, disimpan
   untuk offline oleh service worker) */
let CARIQT = null;
const cariMuat = (kabar) =>
  (CARIP =
    CARIP ||
    (async () => {
      await Promise.all([
        aiMuatBait(),
        ...WD.map((g, i) => g.some((x) => x && x[1] === null) && ldjs(`data/wirid/${i}.js`).catch(() => {})),
      ]);
      CARIX = null;
      kabar();
      CARIQ = 1;
      kabar();
      try {
        CARIQT = await Promise.all(
          ['quran-simple-clean', 'id.indonesian', 'en.transliteration'].map(async (e) => {
            const r = await fetch('https://api.alquran.cloud/v1/quran/' + e);
            if (!r.ok) throw 0;
            return (await r.json()).data.surahs;
          })
        );
        CARIQ = 2;
        CARIX = null;
      } catch (e) {
        /* Dicoba lagi saat pencarian berikutnya dibuka */
        CARIQ = 3;
        CARIP = null;
      }
      kabar();
    })());

/* Hasil: [{ x, v }] menurut nilai. Judul lebih berat daripada isi; bila sedikit, dicoba ejaan longgar */
function cariHasil(q, boleh) {
  const n = cariNorm(q);
  if (!n) return [];
  const T = n.split(' '),
    H = [],
    ada = new Set();
  const X = cariIndeks().filter((x) => x.h && (!boleh || boleh(x)));
  for (const x of X) {
    cariBaku(x);
    let v = 0;
    if (!x.bait) {
      if (x.n == n) v = 100;
      else if (x.n.startsWith(n)) v = 70;
      else if ((' ' + x.n).includes(' ' + n)) v = 55;
      else if (T.every((k) => (' ' + x.n).includes(' ' + k))) v = 45;
      else if (n.length > 2 && x.n.includes(n)) v = 35;
    }
    if (!v) {
      if ((' ' + x.b).includes(' ' + n)) v = 28;
      else if (n.length > 2 && x.b.includes(n)) v = 20;
      else if (T.length > 1 && T.every((k) => (' ' + x.n + ' ' + x.b).includes(' ' + k))) v = 12;
    }
    if (v) {
      H.push({ x, v });
      ada.add(x);
    }
  }
  if (H.length < 8 && n.length > 3 && /[a-z]/.test(n)) {
    const g = cariLonggar(n);
    if (g.length > 3)
      for (const x of X) {
        if (ada.has(x)) continue;
        if (x.g == null) x.g = cariLonggar(cariNorm(x.j + ' ' + (x.lt || '')));
        if (x.g.includes(g)) H.push({ x, v: !x.bait && cariLonggar(x.n).includes(g) ? 18 : 10 });
      }
  }
  /* Di pencarian seluruh isi, bacaan didahulukan dari baris pengaturan yang senilai */
  const urut = Object.keys(CARIK),
    nilai = (h) => h.v - (h.x.k == 'Pengaturan' && !boleh ? 6 : 0) - urut.indexOf(h.x.k) / 100;
  return H.sort((a, b) => nilai(b) - nilai(a));
}
/* Tandai kata yang cocok di teks aslinya (harakat dan ejaannya tetap) */
const cariTanda = (s, T) =>
  String(s || '')
    .split(/(\s+)/)
    .map((w) => {
      const n = cariNorm(w);
      return n && T.some((k) => (k.length > 1 ? n.includes(k) : n == k) || (k.length > 3 && cariLonggar(n).includes(cariLonggar(k))))
        ? `<mark>${esc(w)}</mark>`
        : esc(w);
    })
    .join('');
/* Potongan isi di sekitar kata pertama yang cocok */
function cariPotong(x, q, T) {
  const arab = /[\u0621-\u064a]/.test(cariNorm(q));
  const B = arab ? [x.ar] : [x.lt, x.id];
  for (const t of B) {
    if (!t) continue;
    const W = t.split(/\s+/),
      C = W.map((w) => {
        const n = cariNorm(w);
        return T.findIndex((k) => n.includes(k) || (k.length > 3 && cariLonggar(n).includes(cariLonggar(k))));
      });
    /* Mulai dari kata yang di dekatnya paling banyak kata pencarian berbeda */
    let i = -1,
      m = 0;
    C.forEach((c, a) => {
      if (c < 0) return;
      const n = new Set(C.slice(a, a + T.length + 1).filter((x) => x >= 0)).size;
      if (n > m) [i, m] = [a, n];
    });
    if (i < 0) continue;
    const a = Math.max(0, i - 4),
      p = (a ? '… ' : '') + W.slice(a, a + 18).join(' ') + (a + 18 < W.length ? ' …' : '');
    return `<span class="cr-p${arab ? ' cr-ar' : ''}"${arab ? ' dir="rtl" lang="ar"' : ''}>${cariTanda(p, T)}</span>`;
  }
  return '';
}
const cariBaris = (x, q, T, i) =>
  `<a class="row cr-r" href="${esc(x.h)}" data-cr="${i}"${x.kh ? ` data-kh="${esc(x.kh)}"` : ''}><span class="si">${ic(x.ikon || CARIK[x.k], 20)}</span><span class="t">${cariTanda(x.j, T)}${cariPotong(x, q, T)}${x.s ? `<small>${cariTanda(x.s, T)}</small>` : ''}</span></a>`;

/* Sorot bagian yang dicari setelah halamannya terbuka, lalu pudar dengan pegas yang sama (GERAK) */
function cariSorot(x, q) {
  if (!x.no && !x.so) return;
  const h = x.h,
    n = cariNorm(x.so && x.so !== 1 ? x.so : q),
    batas = performance.now() + 5000;
  const l = () => {
    if (performance.now() > batas || (location.hash != h && performance.now() > batas - 4000)) return;
    let e = null;
    if (location.hash == h && !document.documentElement.dataset.vt)
      e = x.no
        ? $$('#view .ay2').find((a) => a.querySelector('.n')?.textContent.trim() == String(x.no))
        : $$('#view :is(h2,h3,label,.srw,.lc,.ftpr,.seg button,button,.ar2,.tr,p)').find(
            (a) => a.offsetParent && cariNorm(a.textContent).includes(n)
          );
    if (!e) return setTimeout(l, 120);
    setTimeout(() => {
      e.scrollIntoView({ block: 'center', behavior: gerakKurang() ? 'auto' : 'smooth' });
      const w = getComputedStyle(document.documentElement).getPropertyValue('--g').trim(),
        c = `color-mix(in srgb, ${w} 22%, transparent)`;
      e.animate([{ backgroundColor: c }, { backgroundColor: c, offset: 0.65 }, { backgroundColor: 'transparent' }], 2200);
    }, GERAK.maju);
  };
  l();
}
/* Riwayat pencarian (di HP ini saja), terpisah untuk Beranda dan Pengaturan */
const cariIngat = (id, q) => {
  q = q.trim();
  if (q.length < 2) return;
  S.crw = S.crw || {};
  S.crw[id] = [q, ...(S.crw[id] || []).filter((x) => x != q)].slice(0, 6);
  save();
};
/* Pasang pada kolom cari. Saat kolom disentuh, isi halaman diganti layar pencarian; panah/Batal/Esc mengembalikannya */
function cariPasang({ id, kolom, tempat, boleh, contoh, kosong }) {
  const v = $('#view'),
    w = $(tempat),
    q = $(kolom);
  v.classList.remove('mcari');
  if (!q || !w) return;
  const lbl = q.parentElement,
    tetap = (e) => {
      while (e.parentElement && e.parentElement != v) e = e.parentElement;
      return e;
    };
  let H = [],
    buka = {},
    jeda = 0;
  const batal = document.createElement('button');
  batal.type = 'button';
  batal.className = 'cr-x';
  batal.textContent = 'Batal';
  batal.hidden = true;
  lbl.append(batal);
  const chip = (L, r) =>
    L.map((x) => `<button type="button" class="chip2" data-crq="${esc(x)}">${r ? ic('clock', 14) : ''}<span>${esc(x)}</span></button>`).join('');
  const gambar = () => {
    if (!w.isConnected || batal.hidden) return;
    const t = q.value.trim();
    if (!t) {
      const R = (S.crw || {})[id] || [];
      w.innerHTML = `${R.length ? `<div class="cr-h">Pencarian terakhir<button type="button" data-crh>Hapus</button></div><div class="cr-c">${chip(R, 1)}</div>` : ''}<div class="cr-h">Coba cari</div><div class="cr-c">${chip(contoh)}</div>`;
      return;
    }
    const T = cariNorm(t).split(' ').filter(Boolean);
    H = cariHasil(t, boleh);
    let ket = '';
    if (!H.length && T.length) {
      /* Salah ketik: kata terdekat dari kosakata aplikasi */
      const k = T.map(aiKoreksi).join(' ');
      if (k != T.join(' ') && (H = cariHasil(k, boleh)).length)
        ket = `<p class="mut cr-k">Menampilkan hasil untuk <b>${esc(k)}</b></p>`;
    }
    const G = {};
    H.forEach((h, i) => (G[h.x.k] = G[h.x.k] || []).push(i));
    const status =
      id == 'semua' && (CARIQ === null || CARIQ === 1)
        ? '<p class="mut cr-k">Memuat teks ayat Al-Qur\'an…</p>'
        : id == 'semua' && CARIQ === 3
          ? '<p class="mut cr-k">Isi ayat Al-Qur\'an belum bisa dicari. Sambungkan internet sekali untuk memuatnya.</p>'
          : '';
    w.innerHTML =
      ket +
      (Object.entries(G)
        .map(([k, L]) => {
          const n = buka[k] || 4;
          return `<div class="cr-h">${esc(k)}<small>${L.length}</small></div><div class="list">${L.slice(0, n)
            .map((i) => cariBaris(H[i].x, t, T, i))
            .join('')}</div>${L.length > n ? `<button type="button" class="cr-l" data-crl="${esc(k)}">Tampilkan lagi (${L.length - n})</button>` : ''}`;
        })
        .join('') || (status ? '' : `<p class="mut cr-k">${esc(kosong)} "${esc(t)}".</p>`)) +
      status;
  };
  const masuk = () => {
    if (!batal.hidden) return;
    batal.hidden = false;
    [lbl, w].forEach((e) => tetap(e).classList.add('cr-tetap'));
    v.classList.add('mcari');
    v.scrollTop = 0;
    scrollTo(0, 0);
    gambar();
    if (!gerakKurang())
      [lbl, w].forEach((e) =>
        e.animate([{ transform: 'translateY(28px)', opacity: 0.2 }, { transform: 'none', opacity: 1 }], {
          duration: GERAK.maju,
          easing: GERAK.ease,
        })
      );
    setTimeout(() => {
      cariSiapkan();
      if (id == 'semua')
        cariMuat(() => {
          cariSiapkan();
          gambar();
        });
    }, 250);
  };
  const keluar = () => {
    if (batal.hidden) return;
    batal.hidden = true;
    q.value = '';
    q.blur();
    w.innerHTML = '';
    buka = {};
    v.classList.remove('mcari');
  };
  q.onfocus = masuk;
  q.oninput = () => {
    masuk();
    buka = {};
    clearTimeout(jeda);
    jeda = setTimeout(gambar, 90);
  };
  q.onkeydown = (e) => {
    if (e.key == 'Escape') keluar();
    if (e.key == 'Enter') q.blur();
  };
  batal.onclick = (e) => {
    e.preventDefault();
    keluar();
  };
  w.onclick = (e) => {
    const b = e.target.closest('[data-crq]');
    if (b) {
      q.value = b.dataset.crq;
      return gambar();
    }
    if (e.target.closest('[data-crh]')) {
      delete S.crw[id];
      save();
      return gambar();
    }
    const l = e.target.closest('[data-crl]');
    if (l) {
      buka[l.dataset.crl] = (buka[l.dataset.crl] || 4) + 20;
      return gambar();
    }
    const r = e.target.closest('[data-cr]');
    if (r) {
      cariIngat(id, q.value);
      cariSorot(H[+r.dataset.cr].x, q.value);
    }
  };
}
