/* js/core/gerak.js - Sistem gerak terpusat (seperti WhatsApp Android). Semua transisi memakai token di sini dan di :root
   css/app.css (--ease-push, --dur-*), bukan angka acak per halaman. Isinya:
   - GERAK: durasi & kurva bersama, plus gerakKurang() (prefers-reduced-motion)
   - dorongHalaman(): pindah halaman maju (440 ms) / kembali (300 ms), halaman lama tetap terlihat sampai selesai
   - Riak sentuh (ripple) dari titik sentuh, batal bila pengguna menggulir
   - Animasi tutup lembar & dialog (.back-d, .dlg): sebelumnya langsung hilang
   - Kerangka memuat (MUAT) dan isi yang memudar masuk saat kerangka diganti
   Hanya transform dan opacity yang dianimasikan. */
const gerakKurang = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
const GERAK = {
  maju: 440,
  mundur: 300,
  tab: 280,
  ease: (() => {
    const l = 'linear(0,.09 5%,.22 10%,.38 15%,.54 20%,.71 26%,.81 32%,.87 38%,.91 45%,.95 59%,.98 73%,1)';
    try {
      if (CSS.supports('animation-timing-function', l)) return l;
    } catch (e) {}
    return 'cubic-bezier(0.2,0,0,1)';
  })(),
  /* Halaman di bawah ikut bergeser 25% dan meredup (opacity di atas latar hitam, tanpa filter) */
  geserBawah: '-25%',
  redup: 0.82,
};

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
   baru, '' = tidak berubah */
function dorongHalaman(v, lama, mundur, navIkut) {
  const app = $('#app'),
    nav = $('#nav'),
    D = mundur ? GERAK.mundur : GERAK.maju,
    o = { duration: D, easing: GERAK.ease, fill: 'both' },
    gelap = document.createElement('div');
  gelap.className = 'vgelap';
  app.append(gelap);
  app.classList.add('vtr');
  if (navIkut == 'lama') document.body.classList.add('navtahan');
  const atas = mundur ? lama : v,
    bawah = mundur ? v : lama,
    gelapTema = document.documentElement.dataset.theme == 'dark';
  Object.assign(v.style, { position: 'relative', zIndex: mundur ? '2' : '3', background: 'var(--bg)' });
  lama.style.zIndex = mundur ? '3' : '2';
  atas.style.boxShadow = gelapTema ? '-10px 0 28px rgba(0,0,0,.45)' : '-6px 0 20px rgba(0,0,0,.1)';
  const kfAtas = mundur
      ? [{ transform: 'none' }, { transform: 'translate3d(100%,0,0)' }]
      : [{ transform: 'translate3d(100%,0,0)' }, { transform: 'none' }],
    kfBawah = mundur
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
    app.classList.remove('vtr');
    document.body.classList.remove('navtahan');
    v.style.position = v.style.zIndex = v.style.background = v.style.boxShadow = '';
    if (nav) nav.style.zIndex = nav.style.position = '';
  };
  DORONG = beres;
  A[0].finished.then(beres, beres);
  /* Pengaman bila animasi tidak pernah selesai (tab di latar belakang) */
  setTimeout(beres, D + 400);
}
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
/* Lapisan tetap (position:fixed) seukuran elemen, bersudut sama; tidak mengubah gaya/posisi elemen aslinya. Mulai sesudah
   60 ms (atau langsung saat jari diangkat), mengisi dalam 160 ms lalu memudar. Batal bila jari bergeser / halaman digulir. */
{
  const SEL = 'a[href],button,.row,.srw,[role=button],[data-tab],summary';
  const TOLAK =
    '.tsf,#fc,#ftb,#ftp,.tg,input,select,textarea,[contenteditable],.vpeek,.tpeek,.bx,[data-noripple],.kz,.melayang,.cal';
  let R = null;
  const lepas = (cepat) => {
    const r = R;
    R = null;
    if (!r) return;
    clearTimeout(r.t);
    if (!r.el) return;
    const sisa = cepat ? 0 : Math.max(0, 160 - (performance.now() - r.t0));
    setTimeout(() => {
      const a = r.el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: cepat ? 120 : 220, fill: 'forwards' });
      a.finished.then(
        () => r.el.remove(),
        () => r.el.remove()
      );
    }, sisa);
  };
  const mulai = (r) => {
    if (r.el) return;
    const b = r.tg.getBoundingClientRect();
    if (!b.width || !b.height) return;
    const cs = getComputedStyle(r.tg),
      w = document.createElement('span'),
      x = r.x - b.left,
      y = r.y - b.top,
      d = 2 * Math.hypot(Math.max(x, b.width - x), Math.max(y, b.height - y)),
      c = document.createElement('i');
    w.className = 'rpl';
    Object.assign(w.style, {
      left: b.left + 'px',
      top: b.top + 'px',
      width: b.width + 'px',
      height: b.height + 'px',
      borderRadius: cs.borderRadius,
      color: cs.color,
    });
    Object.assign(c.style, { left: x - d / 2 + 'px', top: y - d / 2 + 'px', width: d + 'px', height: d + 'px' });
    w.append(c);
    document.body.append(w);
    c.animate([{ transform: 'scale(0)' }, { transform: 'scale(1)' }], {
      duration: 160,
      easing: 'cubic-bezier(0.2,0,0,1)',
      fill: 'forwards',
    });
    r.el = w;
    r.t0 = performance.now();
  };
  document.addEventListener(
    'pointerdown',
    (e) => {
      lepas(1);
      if (e.button || !e.isPrimary || gerakKurang()) return;
      const tg = e.target.closest && e.target.closest(SEL);
      if (!tg || tg.disabled || tg.closest(TOLAK) || tg.closest('.vtr')) return;
      const b = tg.getBoundingClientRect();
      /* Elemen raksasa (mis. kartu seukuran layar) tidak diberi riak */
      if (b.width * b.height > innerWidth * innerHeight * 0.5) return;
      const r = { tg, x: e.clientX, y: e.clientY, el: null, t0: 0 };
      R = r;
      r.t = setTimeout(() => R == r && mulai(r), e.pointerType == 'mouse' ? 0 : 60);
    },
    { passive: true, capture: true }
  );
  document.addEventListener(
    'pointermove',
    (e) => {
      if (R && Math.hypot(e.clientX - R.x, e.clientY - R.y) > 10) lepas(1);
    },
    { passive: true, capture: true }
  );
  document.addEventListener(
    'pointerup',
    () => {
      if (!R) return;
      if (!R.el) mulai(R);
      lepas(0);
    },
    { passive: true, capture: true }
  );
  ['pointercancel', 'scroll', 'hashchange', 'blur'].forEach((n) =>
    addEventListener(n, () => lepas(1), { passive: true, capture: true })
  );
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
    const o = { duration: 155, easing: 'cubic-bezier(0.3,0,1,1)', fill: 'forwards' },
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
/* Saat kerangka diganti isi asli, isinya memudar masuk (200 ms) */
{
  const v = document.getElementById('view');
  v &&
    new MutationObserver((ms) => {
      if (gerakKurang()) return;
      for (const m of ms)
        for (const n of m.removedNodes)
          if (n.nodeType == 1 && n.classList.contains('skel') && m.target.isConnected && !m.target.querySelector('.skel')) {
            m.target.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, easing: 'ease-out' });
            return;
          }
    }).observe(v, { childList: true, subtree: true });
}
