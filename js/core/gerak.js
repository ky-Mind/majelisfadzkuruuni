/* js/core/gerak.js - Sistem gerak terpusat (seperti WhatsApp Android). Semua transisi memakai token di sini dan di :root
   css/app.css (--ease-push, --dur-*), bukan angka acak per halaman. Isinya:
   - GERAK: durasi & kurva bersama, plus gerakKurang() (prefers-reduced-motion)
   - dorongHalaman(): pindah halaman maju / kembali / antar menu bawah (605 ms), halaman lama tetap terlihat sampai selesai
   - Riak sentuh (ripple) di dalam elemen yang ditekan, dari titik sentuh, batal bila pengguna menggulir
   - Animasi tutup lembar & dialog (.back-d, .dlg): sebelumnya langsung hilang
   - Kerangka memuat (MUAT) dan isi yang memudar masuk saat kerangka diganti
   Hanya transform dan opacity yang dianimasikan. */
const gerakKurang = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
const GERAK = {
  /* Kelembutan semua gerakan klik (bentuknya sama dengan rak Perpustakaan). Kurva ease di bawah adalah pegas ini selama
     `maju` md: mengubah lamanya cukup ganti angka md dan pegas = 5850 / md, serta --dur-tab di css/app.css */
  pegas: 9.67,
  maju: 605,
  mundur: 605,
  tab: 605,
  tutup: 300,
  /* Ketukan ditahan hanya di awal pindah halaman; sesudahnya ketukan baru langsung menyelesaikan transisi */
  tahan: 300,
  ease: (() => {
    const l = 'linear(0,.036 5%,.119 10%,.224 15%,.333 20%,.438 25%,.534 30%,.619 35%,.692 40%,.754 45%,.805 50%,.848 55%,.883 60%,.911 65%,.934 70%,.952 75%,.966 80%,.978 85%,.987 90%,.994 95%,1)';
    try {
      if (CSS.supports('animation-timing-function', l)) return l;
    } catch (e) {}
    return 'cubic-bezier(0.35,0,0.2,1)';
  })(),
  /* Halaman di bawah ikut bergeser 25% dan meredup (opacity di atas latar hitam, tanpa filter) */
  geserBawah: '-25%',
  redup: 0.82,
};

/* ---------- Isi berganti tanpa menghentak ---------- */
/* tinggiHalus(el, ubah): jalankan ubah() (mengganti isi el, atau el.hidden), lalu tinggi el bergerak dari ukuran lama ke
   ukuran baru dengan pegas yang sama, jadi isi di bawahnya ikut bergeser pelan, tidak melompat. Bila dipanggil lagi di
   tengah gerakan, gerakan baru menyambung dari tinggi yang sedang terlihat. */
function tinggiHalus(el, ubah) {
  const ukur = () => (el.hidden ? 0 : el.offsetHeight),
    jarak = () => (el.hidden ? 0 : parseFloat(getComputedStyle(el).marginTop) || 0),
    a = ukur(),
    ma = jarak(),
    lama = el._th;
  if (lama) lama();
  ubah();
  const b = ukur(),
    mb = jarak(),
    tutup = el.hidden;
  if (a == b || gerakKurang() || !el.isConnected) return;
  /* Yang disembunyikan tetap terlihat sampai selesai menutup */
  if (tutup) el.hidden = false;
  const o = { duration: GERAK.maju, easing: GERAK.ease },
    g = el.animate(
      [
        { height: a + 'px', marginTop: ma + 'px', overflow: 'clip', boxSizing: 'border-box' },
        { height: b + 'px', marginTop: mb + 'px', overflow: 'clip', boxSizing: 'border-box' },
      ],
      o
    ),
    isi = [...el.children].map((x) => x.animate(tutup ? [{ opacity: 1 }, { opacity: 0 }] : [{ opacity: 0 }, { opacity: 1 }], { ...o, fill: 'both' }));
  const selesai = () => {
    if (el._th != selesai) return;
    el._th = null;
    if (tutup) el.hidden = true;
    g.cancel();
    isi.forEach((x) => x.cancel());
  };
  el._th = selesai;
  g.onfinish = selesai;
}

/* ---------- Isi bergeser berdampingan (gaya tab Telegram) ---------- */
/* Judul dan baris pil/tab diam; hanya isinya yang bergeser. Isi lama dan isi baru berdampingan dengan jarak SELA, jadi tidak
   pernah saling menimpa. Dipakai baris pil (.chips) di kalkulator zakat (lewat router) dan Kata Mutiara.
   isiSalin(el, simpul): lapisan berisi isi lama tepat di tempatnya; isiGeser(t, lama, d): jalankan (d 1 = ke berikutnya) */
const SELA = 32;
function isiSalin(el, simpul) {
  const v = $('#view'),
    L = document.createElement('div');
  L.className = 'tpeek';
  L.setAttribute('aria-hidden', 'true');
  L.inert = true;
  Object.assign(L.style, {
    left: el.offsetLeft + 'px',
    top: el.offsetTop + 'px',
    width: el.offsetWidth + 'px',
    height: Math.max(0, Math.min(el.offsetHeight, v.clientHeight + v.scrollTop - el.offsetTop + 40)) + 'px',
    overflow: 'hidden',
  });
  L.append(...simpul);
  return L;
}
function isiGeser(t, lama, d) {
  $$('#view > .tpeek').forEach((e) => e.remove());
  t.getAnimations().forEach((a) => a.cancel());
  t.after(lama);
  const o = { duration: GERAK.tab, easing: GERAK.ease },
    jauh = (k) => `translate3d(calc(${k * 100}% + ${k * SELA}px),0,0)`,
    beres = () => lama.remove();
  t.animate([{ transform: jauh(d) }, { transform: 'none' }], o);
  lama.animate([{ transform: 'none' }, { transform: jauh(-d) }], { ...o, fill: 'forwards' }).finished.then(beres, beres);
  setTimeout(beres, GERAK.tab + 300);
}
/* Pil aktif digeser ke tengah barisnya; dari = posisi gulir baris sebelumnya (halaman digambar ulang) */
function pilTengah(b, dari) {
  const c = b && b.closest('.chips');
  if (!c) return;
  if (dari != null) c.scrollLeft = dari;
  c.scrollTo({ left: b.offsetLeft - c.offsetLeft - (c.clientWidth - b.offsetWidth) / 2, behavior: dari == null || gerakKurang() ? 'auto' : 'smooth' });
}
/* Pil yang baru dipilih berubah warna pelan, begitu juga pil yang ditinggalkan */
function pilWarna(lama, baru) {
  if (gerakKurang()) return;
  const w = (e) => {
      const c = getComputedStyle(e);
      return { backgroundColor: c.backgroundColor, color: c.color };
    },
    a = lama && w(lama),
    b = baru && w(baru),
    o = { duration: GERAK.tutup, easing: 'ease' };
  if (!a || !b) return;
  baru.animate([a, b], o);
  lama.animate([b, a], o);
}

/* Baris pil ditarik dengan kursor, seperti digeser jari di HP: ikut kursor, lalu meluncur pelan sampai berhenti. Tarikan
   lebih dari 5 px tidak dihitung sebagai ketukan. Jari memakai gulir bawaan peramban. */
let PILT = null;
document.addEventListener('pointerdown', (e) => {
  if (e.pointerType == 'touch' || e.button) return;
  const c = e.target.closest?.('.chips');
  if (PILT && PILT.raf) cancelAnimationFrame(PILT.raf);
  PILT = c && c.scrollWidth > c.clientWidth + 2 ? { c, id: e.pointerId, x0: e.clientX, x: e.clientX, t: e.timeStamp, v: 0, tarik: 0 } : null;
});
document.addEventListener('pointermove', (e) => {
  const p = PILT;
  if (!p || p.lepas || e.pointerId != p.id) return;
  if (!p.tarik) {
    if (Math.abs(e.clientX - p.x0) <= 5) return;
    p.tarik = 1;
    p.c.classList.add('ditarik');
    /* Hentikan gulir halus yang masih berjalan */
    p.c.scrollTo({ left: p.c.scrollLeft, behavior: 'instant' });
  }
  const dx = e.clientX - p.x,
    dt = Math.max(1, e.timeStamp - p.t);
  p.c.scrollLeft -= dx;
  p.v = p.v * 0.6 + (dx / dt) * 0.4;
  p.x = e.clientX;
  p.t = e.timeStamp;
});
function pilLepas(e) {
  const p = PILT;
  if (!p || p.lepas || e.pointerId != p.id) return;
  p.lepas = 1;
  p.c.classList.remove('ditarik');
  if (!p.tarik) return (PILT = null);
  /* Klik yang menyusul tarikan dibuang */
  const buang = (k) => {
    k.preventDefault();
    k.stopImmediatePropagation();
  };
  addEventListener('click', buang, { capture: true, once: true });
  setTimeout(() => removeEventListener('click', buang, true), 0);
  if (gerakKurang() || e.timeStamp - p.t > 80) return;
  let v = p.v,
    x = p.c.scrollLeft,
    t = performance.now();
  const luncur = (n) => {
    const dt = Math.min(40, n - t);
    t = n;
    x -= v * dt;
    v *= Math.exp(-dt / 260);
    p.c.scrollLeft = x;
    p.raf = Math.abs(v) > 0.02 && p.c.isConnected ? requestAnimationFrame(luncur) : 0;
  };
  p.raf = requestAnimationFrame(luncur);
}
document.addEventListener('pointerup', pilLepas);
document.addEventListener('pointercancel', pilLepas);
document.addEventListener('dragstart', (e) => e.target.closest?.('.chips') && e.preventDefault());

/* ---------- Pindah halaman ---------- */
/* Halaman lama dipindah utuh (simpul yang sama, tanpa disalin) ke lapisan .vpeek di atas posisi #view, lalu halaman baru
   dipasang di #view. Keduanya digeser bersama, sehingga tidak pernah ada frame kosong/putih. */
let DORONG = null;
function lapisLama(v) {
  const L = document.createElement('div');
  L.className = 'vpeek vlama' + (v.classList.contains('phal') ? ' phal' : '');
  L.setAttribute('aria-hidden', 'true');
  L.inert = true;
  Object.assign(L.style, {
    left: v.offsetLeft + 'px',
    top: v.offsetTop + 'px',
    width: v.offsetWidth + 'px',
    height: v.offsetHeight + 'px',
  });
  const y = v.scrollTop;
  L.append(...v.childNodes);
  /* Selalu SESUDAH #view (lihat catatan pratinjau geser di events.js): id yang sama dicari di halaman baru dulu */
  $('#app').append(L);
  L.scrollTop = y;
  return L;
}
/* Selesaikan transisi yang sedang berjalan seketika (pindah halaman lagi di tengah transisi, mis. kembali dua kali cepat) */
function dorongSelesai() {
  if (DORONG) DORONG();
}
/* navIkut: 'lama' = menu bawah ikut halaman lama (halaman baru tanpa menu bawah), 'baru' = menu bawah muncul bersama halaman
   baru, '' = tidak berubah. samping (1/-1) = antar menu bawah: kedua halaman bergeser berdampingan, menu bawah diam */
function dorongHalaman(v, lama, mundur, navIkut, samping) {
  const app = $('#app'),
    nav = $('#nav'),
    D = mundur ? GERAK.mundur : GERAK.maju,
    o = { duration: D, easing: GERAK.ease, fill: 'both' },
    gelap = document.createElement('div');
  gelap.className = 'vgelap';
  if (!samping) app.append(gelap);
  app.classList.add('vtr');
  if (!samping) app.classList.add('vtahan');
  const lepas = setTimeout(() => app.classList.remove('vtahan'), GERAK.tahan);
  if (navIkut == 'lama') document.body.classList.add('navtahan');
  const atas = mundur ? lama : v,
    bawah = mundur ? v : lama,
    gelapTema = document.documentElement.dataset.theme == 'dark';
  Object.assign(v.style, { position: 'relative', zIndex: mundur ? '2' : '3', background: 'var(--bg)' });
  lama.style.zIndex = mundur ? '3' : '2';
  if (!samping) atas.style.boxShadow = gelapTema ? '-10px 0 28px rgba(0,0,0,.45)' : '-6px 0 20px rgba(0,0,0,.1)';
  const kfAtas = samping
    ? [{ transform: `translate3d(${samping * 100}%,0,0)` }, { transform: 'none' }]
    : mundur
      ? [{ transform: 'none' }, { transform: 'translate3d(100%,0,0)' }]
      : [{ transform: 'translate3d(100%,0,0)' }, { transform: 'none' }],
    kfBawah = samping
    ? [{ transform: 'none' }, { transform: `translate3d(${-samping * 100}%,0,0)` }]
    : mundur
      ? [
          { transform: `translate3d(${GERAK.geserBawah},0,0)`, opacity: GERAK.redup },
          { transform: 'none', opacity: 1 },
        ]
      : [
          { transform: 'none', opacity: 1 },
          { transform: `translate3d(${GERAK.geserBawah},0,0)`, opacity: GERAK.redup },
        ];
  const A = [atas.animate(kfAtas, o), bawah.animate(kfBawah, o)];
  /* Menu bawah bergerak bersama halaman pemiliknya, di lapisan yang sama */
  if (navIkut && nav) {
    const milikAtas = (navIkut == 'baru') != mundur;
    /* z-index berlaku langsung (anak flex #app, atau position:fixed saat .navtahan) */
    nav.style.zIndex = milikAtas ? '3' : '2';
    A.push(nav.animate(milikAtas ? kfAtas : kfBawah, o));
  }
  let sdh = 0;
  const beres = () => {
    if (sdh) return;
    sdh = 1;
    DORONG = null;
    A.forEach((a) => a.cancel());
    lama.remove();
    gelap.remove();
    clearTimeout(lepas);
    app.classList.remove('vtr', 'vtahan');
    document.body.classList.remove('navtahan');
    v.style.position = v.style.zIndex = v.style.background = v.style.boxShadow = '';
    if (nav) nav.style.zIndex = nav.style.position = '';
  };
  DORONG = beres;
  A[0].finished.then(beres, beres);
  /* Pengaman bila animasi tidak pernah selesai (tab di latar belakang) */
  setTimeout(beres, D + 400);
}
/* Halaman disentuh saat gerakannya belum habis: diselesaikan dulu, supaya geseran jari tidak berebut dengan animasi */
addEventListener('touchstart', (e) => DORONG && e.target.closest?.('#view') && DORONG(), { capture: true, passive: true });
/* Indikator menu bawah aktif: ikon sedikit memantul saat menjadi aktif */
function navPop(a) {
  if (!a || gerakKurang()) return;
  const i = a.querySelector('.ic,.navava');
  i && i.animate([{ transform: 'scale(.82)' }, { transform: 'scale(1.06)', offset: 0.6 }, { transform: 'none' }], {
    duration: 220,
    easing: 'cubic-bezier(0.2,0,0,1)',
  });
}

/* ---------- Riak sentuh ---------- */
/* Riak adalah ANAK dari elemen yang ditekan (span.rpl: absolute, inset 0, overflow hidden, border-radius inherit), jadi
   selalu tepat di kotak elemen itu, ikut bergulir, dan ikut bergeser bersama halaman. Dulu riak berupa lapisan fixed di
   <body> yang posisinya diambil dari getBoundingClientRect(): di HP seluruh aplikasi diperkecil dengan zoom di <html>
   (Ukuran tampilan 0,86 / 0,93), sehingga left/top/lebar terkena zoom dua kali dan kotaknya meleset ke kiri-atas.
   Sekarang titik jari dihitung relatif ke rect elemen lalu dikoreksi skala (offsetWidth / rect.width).
   - Baris daftar, kartu, tombol, tab: memenuhi elemen, mengikuti sudutnya, mulai dari titik jari.
   - Ikon menu (.g2 a): lingkaran pas di bulatan ikonnya (<b>), bukan kotak satu sel.
   Tanpa latar :active; tombol juga mengecil halus (TEKAN di bawah). Muncul 80 ms setelah jari menyentuh (tidak muncul saat
   menggulir; batal bila jari bergerak > 8 px); ketukan cepat tetap menampilkannya. Melebar 160 ms, memudar 200 ms. */
const RIAK = {
  pilih: 'a[href],button,.row,.srw,[role=button],[data-tab],summary',
  tolak:
    '.tsf,#fc,#ftb,#ftp,.tg,input,select,textarea,[contenteditable],.vpeek,.tpeek,.bx,.dlgx,[data-noripple],.kz,.melayang,.cal,.vtr',
  tunda: 80,
  gerak: 8,
  lebar: 160,
  pudar: 200,
};
/* Elemen yang menjadi wadah riak untuk elemen yang ditekan */
function riakWadah(el) {
  if (el.matches('.g2 a, .grid a')) {
    const b = el.querySelector(':scope > b');
    if (b && b.offsetWidth) return b;
  }
  return el;
}
/* Wadah harus menjadi patokan posisi (position bukan static). Bila static, dijadikan relative, kecuali ada anak
   absolute/fixed yang bisa berpindah patokan: elemen itu dilewati (tanpa riak) agar tata letaknya tidak berubah */
function riakSiap(h) {
  if (h.classList.contains('rpl-h')) return true;
  const cs = getComputedStyle(h);
  if (cs.display == 'contents' || cs.display == 'inline') return false;
  if (cs.position != 'static') return true;
  const A = h.getElementsByTagName('*');
  if (A.length > 80) return false;
  for (const x of A) if (/absolute|fixed/.test(getComputedStyle(x).position)) return false;
  h.classList.add('rpl-h');
  return true;
}
/* Kotak riak (span.rpl) untuk wadah h dan titik layar (cx, cy); mengembalikan {w, i} */
function riakBuat(h, cx, cy) {
  const b = h.getBoundingClientRect(),
    s = b.width ? h.offsetWidth / b.width : 1,
    W = h.clientWidth,
    H = h.clientHeight,
    x = Math.min(W, Math.max(0, (cx - b.left) * s - h.clientLeft)),
    y = Math.min(H, Math.max(0, (cy - b.top) * s - h.clientTop)),
    d = 2 * Math.hypot(Math.max(x, W - x), Math.max(y, H - y)),
    w = document.createElement('span'),
    i = document.createElement('i');
  w.className = 'rpl';
  w.setAttribute('aria-hidden', 'true');
  i.style.cssText = `left:${x - d / 2}px;top:${y - d / 2}px;width:${d}px;height:${d}px`;
  w.append(i);
  h.querySelectorAll(':scope > .rpl').forEach((e) => e.remove());
  h.append(w);
  return { w, i };
}
/* Bersihkan semua riak seketika (dipanggil router saat pindah halaman) */
function riakBersih() {
  document.querySelectorAll('.rpl').forEach((e) => e.remove());
}
{
  let R = null;
  const pudar = (r, cepat) => {
    if (!r.el) return;
    const w = r.el.w,
      sisa = cepat ? 0 : Math.max(0, RIAK.lebar - (performance.now() - r.t0));
    setTimeout(() => {
      const a = w.animate([{ opacity: 1 }, { opacity: 0 }], {
        duration: cepat ? 100 : RIAK.pudar,
        easing: 'linear',
        fill: 'forwards',
      });
      a.finished.then(
        () => w.remove(),
        () => w.remove()
      );
    }, sisa);
  };
  const lepas = (cepat) => {
    const r = R;
    R = null;
    if (!r) return;
    clearTimeout(r.t);
    pudar(r, cepat);
  };
  const mulai = (r) => {
    if (r.el || !r.h.isConnected) return;
    r.el = riakBuat(r.h, r.x, r.y);
    r.t0 = performance.now();
    r.el.i.animate([{ transform: 'scale(0)' }, { transform: 'scale(1)' }], {
      duration: RIAK.lebar,
      easing: 'cubic-bezier(0.2,0,0,1)',
      fill: 'forwards',
    });
  };
  document.addEventListener(
    'pointerdown',
    (e) => {
      lepas(1);
      if (e.button || !e.isPrimary || gerakKurang()) return;
      const tg = e.target.closest && e.target.closest(RIAK.pilih);
      if (!tg || tg.disabled || tg.closest(RIAK.tolak)) return;
      const h = riakWadah(tg),
        b = h.getBoundingClientRect();
      /* Elemen raksasa (mis. kartu seukuran layar) tidak diberi riak */
      if (!b.width || b.width * b.height > innerWidth * innerHeight * 0.5 || !riakSiap(h)) return;
      const r = { h, x: e.clientX, y: e.clientY, el: null, t0: 0 };
      R = r;
      r.t = setTimeout(() => R == r && mulai(r), e.pointerType == 'mouse' ? 0 : RIAK.tunda);
    },
    { passive: true, capture: true }
  );
  document.addEventListener(
    'pointermove',
    (e) => {
      if (R && Math.hypot(e.clientX - R.x, e.clientY - R.y) > RIAK.gerak) lepas(1);
    },
    { passive: true, capture: true }
  );
  document.addEventListener(
    'pointerup',
    () => {
      if (!R) return;
      /* Ketukan cepat (sebelum 80 ms): riak tetap ditampilkan */
      if (!R.el) mulai(R);
      lepas(0);
    },
    { passive: true, capture: true }
  );
  ['pointercancel', 'blur'].forEach((n) => addEventListener(n, () => lepas(1), { passive: true, capture: true }));
  addEventListener('scroll', () => R && !R.el && lepas(1), { passive: true, capture: true });
  addEventListener('hashchange', () => {
    R = null;
    riakBersih();
  });
}

/* ---------- Tombol ditekan ---------- */
/* Tombol mengecil sedikit saat disentuh lalu kembali dengan pegas & lama yang sama seperti pindah halaman (GERAK.maju).
   Memakai properti `scale` tersendiri, jadi tidak berebut dengan transform. Bisa dimatikan admin (Tampilan › Tombol). */
const TEKAN = {
  pilih: '.btn,.sb,.ib,.chip2,.aik,.aitn,.pnav a,.pustk-n,.aimn button,.aivnb,.vpi',
  tolak: '#aikb,[disabled]',
  masuk: 90,
  /* Paling banyak 6 px di tiap sisi supaya tombol lebar tidak terlihat menciut */
  kecil: (w) => 1 - Math.min(0.07, 12 / Math.max(w, 1)),
};
{
  let K = null;
  const lepas = () => {
    const k = K;
    K = null;
    if (!k) return;
    setTimeout(
      () => {
        const dari = +getComputedStyle(k.el).scale || 1;
        k.a.cancel();
        k.el.animate([{ scale: dari }, { scale: 1 }], { duration: GERAK.maju, easing: GERAK.ease });
      },
      Math.max(0, TEKAN.masuk - (performance.now() - k.t))
    );
  };
  document.addEventListener(
    'pointerdown',
    (e) => {
      lepas();
      if (e.button || !e.isPrimary || gerakKurang() || document.documentElement.dataset.tbTekan == 'mati') return;
      const el = e.target.closest && e.target.closest(TEKAN.pilih);
      if (!el || el.matches(TEKAN.tolak) || el.closest('.vpeek,.tpeek')) return;
      K = {
        el,
        t: performance.now(),
        a: el.animate([{ scale: 1 }, { scale: TEKAN.kecil(el.offsetWidth) }], {
          duration: TEKAN.masuk,
          easing: 'ease-out',
          fill: 'forwards',
        }),
      };
    },
    { passive: true, capture: true }
  );
  ['pointerup', 'pointercancel', 'blur'].forEach((n) => addEventListener(n, lepas, { passive: true, capture: true }));
}

/* ---------- Tutup lembar & dialog ---------- */
/* Kode di mana-mana menutup lembar dengan el.remove(). Simpul aslinya tetap langsung dilepas (riwayat tombol kembali,
   pencarian .back-d, dll. tidak berubah), lalu salinan visualnya (kelas .bx / .dlgx, tak terlihat oleh kode) memudar
   keluar 155 ms. Salinan ditaruh sesudah <body> agar id-nya tidak pernah ditemukan lebih dulu daripada lembar baru. */
{
  /* Aturan CSS untuk .back-d / .dlg digandakan untuk .bx / .dlgx, agar salinan tampil persis sama */
  const ganda = (L) => {
    for (let i = L.cssRules.length - 1; i >= 0; i--) {
      const r = L.cssRules[i];
      if (r.cssRules && !r.selectorText) {
        ganda(r);
        continue;
      }
      const s = r.selectorText;
      if (!s || !/\.(back-d|dlg)(?![\w-])/.test(s)) continue;
      try {
        L.insertRule(
          r.cssText
            .replace(/\.back-d(?![\w-])/g, '.bx')
            .replace(/\.dlg(?![\w-])/g, '.dlgx'),
          i + 1
        );
      } catch (e) {}
    }
  };
  const siapkan = () => {
    for (const s of document.styleSheets)
      try {
        if (s.href && /css\/app\.css/.test(s.href)) ganda(s);
      } catch (e) {}
  };
  document.readyState == 'loading' ? addEventListener('DOMContentLoaded', siapkan) : siapkan();
  let wadah = null;
  const tutupAnim = (el) => {
    const dlg = el.classList.contains('dlg'),
      c = el.cloneNode(true),
      isi = el.querySelector(':scope>.sheet,:scope>div'),
      y = isi ? isi.scrollTop : 0;
    c.classList.remove('back-d', 'dlg');
    c.classList.add(dlg ? 'dlgx' : 'bx');
    c.inert = true;
    c.setAttribute('aria-hidden', 'true');
    if (!wadah || !wadah.isConnected) {
      wadah = document.createElement('div');
      wadah.id = 'lpt';
      document.documentElement.append(wadah);
    }
    /* Gaya yang biasanya diwarisi dari <body> (huruf, warna, kelas seperti no-lt) */
    const bs = getComputedStyle(document.body);
    wadah.className = document.body.className;
    Object.assign(wadah.style, {
      fontFamily: bs.fontFamily,
      fontSize: bs.fontSize,
      lineHeight: bs.lineHeight,
      color: bs.color,
    });
    wadah.append(c);
    const ci = c.querySelector(':scope>.sheet,:scope>div');
    if (ci) ci.scrollTop = y;
    const o = { duration: GERAK.tutup, easing: GERAK.ease, fill: 'forwards' },
      A = [c.animate([{ opacity: 1 }, { opacity: 0 }], o)];
    if (ci) A.push(ci.animate([{ transform: 'none' }, { transform: 'scale(.9)' }], o));
    const buang = () => c.remove();
    A[0].finished.then(buang, buang);
    setTimeout(buang, 600);
  };
  const asli = Element.prototype.remove;
  Element.prototype.remove = function () {
    try {
      if (
        this.parentNode === document.body &&
        this.classList &&
        (this.classList.contains('back-d') || this.classList.contains('dlg')) &&
        !gerakKurang() &&
        document.visibilityState == 'visible'
      )
        tutupAnim(this);
    } catch (e) {}
    return asli.call(this);
  };
}

/* ---------- Kerangka memuat ---------- */
/* Pengganti teks "Memuat…": tiga garis berkilau; teksnya tetap ada untuk pembaca layar */
const MUAT = (gaya) =>
  `<div class="skel"${gaya ? ` style="${gaya}"` : ''} role="status"><i></i><i></i><i></i><span class="skel-t">Memuat…</span></div>`;
/* Saat kerangka diganti isi asli, isinya memudar masuk (200 ms), HANYA bila kerangkanya memang sempat terlihat
   (≥ 180 ms, data benar-benar lambat) dan tidak sedang menggeser. Isi yang siap seketika (mis. bacaan Maulid yang sudah
   tersimpan) langsung tampil: dulu isi itu ikut memudar sehingga halaman berkedip setelah geser (pudar lalu muncul). */
{
  const v = document.getElementById('view'),
    LAHIR = new WeakMap();
  v &&
    new MutationObserver((ms) => {
      const kini = performance.now();
      for (const m of ms) {
        for (const n of m.addedNodes)
          if (n.nodeType == 1)
            (n.classList.contains('skel') ? [n] : n.querySelectorAll('.skel')).forEach((s) => LAHIR.set(s, kini));
        for (const n of m.removedNodes)
          if (n.nodeType == 1 && n.classList.contains('skel') && m.target.isConnected && !m.target.querySelector('.skel')) {
            const umur = kini - (LAHIR.get(n) ?? kini);
            if (umur >= 180 && !gerakKurang() && !(window.gsSedang && gsSedang()))
              m.target.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, easing: 'ease-out' });
          }
      }
    }).observe(v, { childList: true, subtree: true });
}
