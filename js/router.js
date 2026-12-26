/* js/router.js - Router, dan pendaftaran service worker */
const applyNav = () => document.body.classList.toggle('nav-off', S.sb === false);
/* Pindah halaman: lihat dorongHalaman di js/core/gerak.js. Muat ulang halaman yang sama tidak dianimasikan. */
const gerakOff = gerakKurang;
let RT = 0;
/* Riwayat halaman di dalam aplikasi: tombol kembali (di aplikasi maupun tombol kembali HP) menuju halaman asal, mis.
   Kalkulator zakat → Semua Menu bila dibuka dari Semua Menu, → Beranda bila dibuka dari Beranda */
/* Disimpan di sessionStorage: setelah muat ulang, kembali/geser tetap menuju halaman asal yang sama (mis. Semua Menu) */
const RIW = (() => {
  try {
    const r = JSON.parse(sessionStorage.fzRiw || '[]');
    return Array.isArray(r) ? r : [];
  } catch (e) {
    return [];
  }
})();
const riwSimpan = () => {
  try {
    sessionStorage.fzRiw = JSON.stringify(RIW);
    sessionStorage.fzDm = window.DARIMENU || '';
  } catch (e) {}
};
/* Sesi baca berurutan: semua halaman di dalamnya dianggap satu langkah, sehingga kembali (tombol ← maupun tombol kembali HP) langsung keluar
   ke halaman asal bacaan, bukan menelusuri bagian demi bagian. Maulid: #/maulid/<id>/<bagian>, #/jeda/<id>/<k>, dan sholawat yang dibuka dari jeda
   (#/bacaan/w/1/…, #/shf/…) selama jeda berlangsung. Bacaan lain (wirid, tahlil, kitab, hadis) memakai aturan halaman saudara di bawah. */
const sesiBaca = (h) => {
  const [a, b, c] = (h || '').slice(2).split('/');
  if (a == 'maulid' && b && c != null) return 'maulid:' + b;
  if (a == 'jeda' && b) return 'maulid:' + b;
  if (typeof JEDA != 'undefined' && JEDA && (a == 'shf' || (a == 'bacaan' && b == 'w' && c == '1')))
    return 'maulid:' + JEDA.id;
  return '';
};
let RIWS = '';
/* LAST/LASTT: halaman asal untuk laporan. Video tutorial (dibuka dari halaman laporan) bukan halaman asal,
   agar kembali dan selesai melapor tidak bolak-balik ke tutorial */
/* Pendengar peristiwa & pembersih per halaman: semuanya dilepas saat halaman berganti, agar pemakaian lama tidak
   menumpuk pendengar (memori naik, HP makin berat, WebView bisa dimuat ulang paksa) */
let HALAB = new AbortController(),
  HALBS = [];
function halDengar(t, n, f, o) {
  o = typeof o == 'boolean' ? { capture: o } : Object.assign({}, o);
  o.signal = HALAB.signal;
  t.addEventListener(n, f, o);
}
const halBersih = (f) => HALBS.push(f);
/* Posisi gulir terakhir tiap halaman (alamat), paling banyak 80 halaman, juga dipakai pratinjau geser */
const GULIR = new Map();
function gulirIngat(h, y) {
  GULIR.delete(h);
  if (y > 0) GULIR.set(h, y);
  if (GULIR.size > 80) GULIR.delete(GULIR.keys().next().value);
}
window.gulirDi = (h) => GULIR.get(h) || 0;
function halSelesai() {
  HALAB.abort();
  HALAB = new AbortController();
  const L = HALBS;
  HALBS = [];
  L.forEach((f) => {
    try {
      f();
    } catch (e) {}
  });
}
function route() {
  const lw = /^#\/tutorial/;
  if (lw.test(location.hash)) {
  } else if (!location.hash.startsWith('#/lapor')) LAST = location.hash || '#/';
  else if (!$('#rk') && !lw.test(route.cur || '')) LASTT = judulKini();
  $('#au')?.pause();
  const [a = '', b, c, d] = location.hash.slice(2).split('/');
  /* Alamat tak dikenal (mis. '#null'): ke Beranda yang sebenarnya, agar menu bawah tetap ada */
  /* Hanya fungsi halaman (P juga menyimpan pewaktu seperti P.tq / P.tk) */
  if (a && typeof P[a] != 'function' && !(a == 'quran' && b)) {
    location.replace('#/');
    return;
  }
  const pg = a == 'quran' && b ? surah(b, c) : (P[a] || P[''])(b, c, d);
  /* Transisi sebelumnya yang masih berjalan diselesaikan dulu (pindah lagi di tengah transisi) */
  dorongSelesai();
  riakBersih();
  const v = $('#view'),
    tok = ++RT,
    baru = route.cur != location.hash,
    geser = ['geser', 'nav'].includes(document.documentElement.dataset.vt),
    /* Halaman lama tidak lagi dihapus lebih dulu: ia tetap terlihat dan bergeser keluar bersama halaman baru (gerak.js) */
    ganti = false;
  /* Potret halaman yang ditinggalkan, untuk ditampilkan saat geser samping (lihat geser di js/core/events.js) */
  v.querySelectorAll('.tpeek').forEach((e) => e.remove());
  if (baru && route.cur != null && v.children.length && !v.classList.contains('kel') && !v.classList.contains('kelb'))
    vSnap(route.cur || '#/', v.innerHTML);
  /* Posisi gulir diingat per halaman: pindah pengaturan (halaman yang sama digambar ulang) tidak kembali ke atas, dan
     halaman yang ditinggal lewat geser/kembali dibuka lagi di posisi terakhir dibaca */
  const syLama = v.scrollTop,
    shLama = v.scrollHeight - v.clientHeight;
  if (route.cur != null && v.children.length && !v.classList.contains('kel') && !v.classList.contains('kelb'))
    gulirIngat(route.cur || '#/', syLama);
  const dari = route.cur,
    kembaliRiw = RIW[RIW.length - 2] == (location.hash || '#/');
  route.cur = location.hash;
  /* Alamat halaman yang dipasang render ini (dikirim di fz-dipasang). Bukan location.hash saat sinyal dikirim: alamat bisa
     sudah berganti ke tujuan geseran berikutnya, dan sinyal halaman lama lalu dikira milik halaman baru */
  const hIni = location.hash || '#/';
  {
    const h = location.hash || '#/',
      t = RIW[RIW.length - 1],
      par = (x) => x.replace(/\/[^/]*$/, '');
    const sh = sesiBaca(h),
      st = t ? RIWS : '';
    RIWS = sh;
    if (RIW[RIW.length - 2] == h && !(st && st == sh)) RIW.pop();
    else if (t != h) {
      /* Halaman saudara (surah/bacaan/subhalaman berikutnya), atau halaman dalam satu sesi baca (Maulid: bagian →
         jeda sholawat → bagian berikutnya), mengganti entri terakhir: kembali langsung keluar dari bacaan, seperti
         Al-Qur'an */
      if (t && ((par(t) == par(h) && par(h).split('/').length >= 2) || (st && st == sh))) RIW[RIW.length - 1] = h;
      else RIW.push(h);
      if (RIW.length > 60) RIW.shift();
    }
  }
  /* Bagian yang dibuka dari Semua Menu tetap ditandai selama masih di bagian itu (mis. Al-Qur'an → surah → kembali
     ke Al-Qur'an): panah kembali dan geser tetap menuju Semua Menu */
  if (window.DARIMENU && a !== window.DARIMENU) window.DARIMENU = null;
  riwSimpan();
  /* Arah (data-vt: fwd/back) dari navigasi bagian, geser, atau tombol kembali */
  const de = document.documentElement,
    arah = de.dataset.vt;
  delete de.dataset.vt;
  /* Jenis transisi (gaya WhatsApp Android, lihat js/core/gerak.js):
     - 'dorong': maju 605 ms (halaman baru dari kanan, lama bergeser 25% ke kiri & meredup), kembali kebalikannya
     - 'tab': antar halaman menu bawah, isi bergeser ke samping searah letak menunya, menu bawah diam (ikon aktif memantul)
     - 'isi': antar pil dalam satu baris (.chips, mis. kalkulator zakat): judul dan baris pil diam, hanya isinya bergeser
     - '': tanpa animasi (muat ulang halaman sama, hasil geser jari yang sudah beranimasi, gerak dikurangi, desktop) */
  /* Sebelumnya/Berikutnya di bacaan yang sama: kedua halaman berdampingan, bukan saling menimpa */
  const induk = (x) => (x || '').replace(/\/[^/]*$/, ''),
    urutan = ['fwd', 'back'].includes(arah) && induk(dari) == induk(hIni) && induk(hIni).length > 2 && !!v.querySelector('.pnav');
  const pilTuju = [...v.querySelectorAll('.chips a.chip2')].find((e) => e.getAttribute('href') == hIni),
    pilIsi = pilTuju && pilTuju.closest('.chips').nextElementSibling,
    navDulu = !document.body.classList.contains('subhal'),
    jenis =
      !baru || arah == 'geser' || dari == null || !v.children.length || gerakKurang() || !gsHP()
        ? ''
        : pilIsi
          ? 'isi'
        : arah == 'nav' || (navDulu && tataNavR().includes(a) && !b && window.DARIMENU !== a)
          ? 'tab'
          : 'dorong',
    mundur = arah == 'back' || (arah != 'fwd' && kembaliRiw);
  /* Isi halaman dipasang lalu inisialisasinya dijalankan */
  const paint = () => {
    if (tok != RT) return;
    /* Pil sebaris: isi lama disimpan dulu, dipasang lagi di samping isi baru sesudah halaman digambar */
    let pil = null;
    if (jenis == 'isi') {
      const c = pilTuju.closest('.chips'),
        P0 = [...c.querySelectorAll('.chip2')],
        i0 = P0.findIndex((e) => e.classList.contains('on'));
      pil = { x: c.scrollLeft, i0, d: P0.indexOf(pilTuju) < i0 ? -1 : 1, lama: isiSalin(pilIsi, [pilIsi.cloneNode(true)]) };
    }
    const lama = jenis && !pil ? lapisLama(v) : null,
      urut = (r) => tataNavR().indexOf(r),
      samping = jenis == 'tab' ? (urut(a) < urut((dari || '').slice(2).split('/')[0]) ? -1 : 1) : jenis && urutan ? (arah == 'back' ? -1 : 1) : 0;
    document.body.classList.toggle(
      'full',
      !!S.full && a == 'quran' && !!b
    ); /* Halaman utama yang dibuka dari Semua Menu: tanpa menu bawah, panah kembali ke Semua Menu */
    const dm = !!a && window.DARIMENU === a && !b;
    document.body.classList.toggle('subhal', !(tataNavR().includes(a) && !b) || dm);
    setSz();
    applyNav();
    v.style.transform = v.style.opacity = v.style.transition = '';
    /* Posisi pager dikembalikan tanpa animasi di frame yang sama dengan pergantian isi. Latar #view dibuat penuh agar
       pratinjau di bawahnya (isinya sama) tidak terlihat dobel sampai dilepas (fz-dipasang) */
    if (v.classList.contains('pgr')) v.style.background = 'var(--bg)';
    v.classList.remove('pgr');
    v.style.removeProperty('--gx');
    v.style.removeProperty('--gtr');
    halSelesai();
    v.innerHTML = pg.html;
    if (dm) {
      const bk = $('.bar .bk', v);
      if (bk) bk.setAttribute('href', '#/menu');
      else {
        const br = $('.bar', v);
        if (br)
          br.insertAdjacentHTML(
            'afterbegin',
            `<a class="bk" href="#/menu" aria-label="Kembali">${ic('panah', 24)}</a>`
          );
      }
    }
    v.classList.remove('kel', 'kelb');
    v.classList.toggle('phal', vKelas(location.hash) == 'phal');
    {
      const vt = arah || '',
        lewat = ['geser', 'nav', 'back'].includes(vt),
        /* Halaman sama digambar ulang (ganti pengaturan): posisi dipertahankan sebanding panjang isi, sehingga baris
           yang sedang dibaca tetap di layar walau ukuran huruf berubah */
        mau = () =>
          !baru
            ? shLama > 0
              ? Math.round((syLama / shLama) * Math.max(0, v.scrollHeight - v.clientHeight))
              : syLama
            : lewat
              ? GULIR.get(hIni) || 0
              : 0,
        t0 = Date.now();
      v.scrollTop = mau();
      /* Isi yang dimuat belakangan (bacaan Maulid, kitab, surah) membuat halaman cukup panjang sesudah init: posisi
         dipasang lagi selama pengguna belum menggulir sendiri */
      if ((!baru && syLama > 0) || (baru && lewat && GULIR.get(hIni)))
        [40, 150, 400, 900].forEach((t) =>
          setTimeout(() => {
            const y = mau();
            if (tok == RT && BLU < t0 && y > 0 && Math.abs(v.scrollTop - y) > 2) v.scrollTop = y;
          }, t)
        );
    }
    $$('#nav a[data-r]').forEach((l) => {
      const on = l.dataset.r == (tataNavR().includes(a) && a ? a : ['', 'menu'].includes(a) ? '' : 'x');
      if (on && !l.classList.contains('on') && jenis == 'tab') navPop(l);
      l.classList.toggle('on', on);
    });
    const ip = pg.init && pg.init();
    if (pil) {
      const on = $('.chips .chip2.on', v),
        c = on && on.closest('.chips');
      v.scrollTop = syLama;
      if (c && c.nextElementSibling) {
        pilTengah(on, pil.x);
        pilWarna($$('.chip2', c)[pil.i0], on);
        isiGeser(c.nextElementSibling, pil.lama, pil.d);
      }
    }
    barLekat();
    tabPil();
    tataAdminUI();
    tataAdminPasang();
    if (baru) tataCatat(a);
    layarBaca(a == 'kitab' && !!b);
    if (lama) {
      const navKini = !document.body.classList.contains('subhal');
      dorongHalaman(v, lama, mundur && !samping, navDulu == navKini ? '' : navDulu ? 'lama' : 'baru', samping);
    }
    /* Hasil geser: pratinjau tetap menutupi sampai isi asli selesai dimuat (init async, mis. Maulid/kitab/surah),
       lalu dilepas tanpa kedip */
    setTimeout(() => {
      if (tok == RT) vSiapkan();
    }, lama || pil ? GERAK.maju + 60 : 300);
    /* Isi yang dimuat belakangan oleh init (mis. bacaan Maulid): mode baca langsung diterapkan begitu isinya masuk */
    if (ip && ip.then) ip.then(() => tok == RT && window.mbacaCek && mbacaCek()).catch(() => {});
    geser &&
      Promise.race([Promise.resolve(ip).catch(() => {}), new Promise((r) => setTimeout(r, 1500))]).then(() =>
        requestAnimationFrame(() =>
          requestAnimationFrame(() => {
            if (tok != RT || (location.hash || '#/') != hIni) return;
            /* Mode baca (pilihan Kartu | Mushaf, tampilan mushaf) dipasang sekarang juga, bukan menunggu pengamat perubahan,
               agar halaman asli sudah sama persis dengan pratinjau saat pratinjau dilepas */
            window.mbacaCek && mbacaCek();
            document.dispatchEvent(new CustomEvent('fz-dipasang', { detail: hIni }));
          })
        )
      );
    $$('#view .ar2').forEach((e) => (e.style.fontSize = S.fs + 'px'));
    ftUpd();
    $$('[data-soon]').forEach((e) => (e.onclick = () => toast('Konten ini segera hadir')));
  };
  paint();
}
/* Kepala halaman baca (yang punya tombol Pengaturan baca, dan kepala surah) menempel di atas,
   bersembunyi saat pengguna menggulir ke bawah dan muncul lagi saat menggulir ke atas, sama seperti bilah kitab */
let BLY = 0,
  BLU = 0;
/* Layar penuh (S.kfull) hanya untuk pembaca kitab; halaman baca lain memakai mode Kartu | Mushaf.
   Keluar dari kitab otomatis keluar dari layar penuh peramban. */
function layarBaca(kitab) {
  const baca = kitab,
    on = !!S.kfull && baca;
  document.body.classList.toggle('kfull', on);
  if (window.ANDROID && !on) andPanggil('layarPenuh', false);
  if (!baca && (document.fullscreenElement || document.webkitFullscreenElement))
    (document.exitFullscreen || document.webkitExitFullscreen).call(document).catch(() => {});
}
function barLekat() {
  BLY = 0;
  const h = $('#view > .rh') || $('#view > .bar [data-rs]')?.closest('.bar') || $('#view > .aibar');
  if (!h) return;
  h.classList.add('lekat');
  mbacaCek();
}
{
  const v = $('#view');
  ['touchmove', 'wheel', 'keydown'].forEach((n) => v.addEventListener(n, () => (BLU = Date.now()), { passive: true }));
  v.addEventListener(
    'scroll',
    () => {
      const h = $('#view > .lekat');
      if (!h) return;
      const y = v.scrollTop,
        d = y - BLY;
      h.classList.toggle('lyg', y > 4);
      if (Math.abs(d) > 6) {
        if (Date.now() - BLU < 400) h.classList.toggle('smb', d > 0 && y > 140 && !h.contains(document.activeElement));
        else if (d < 0) h.classList.remove('smb');
        BLY = y;
      }
    },
    { passive: true }
  );
}
addEventListener('hashchange', route);
tataNav();
route();
/* Aplikasi Android: halaman sudah tampil → tutup layar pembuka (logo + slogan) setelah gambar pertama */
requestAnimationFrame(() =>
  requestAnimationFrame(() => {
    try {
      window.top === window && window.FadzAndroid && FadzAndroid.halamanSiap && FadzAndroid.halamanSiap();
    } catch (e) {}
  })
);
/* Layar pembuka web (index.html): tampil minimal ±0,6 detik, lalu memudar (dulu 1,4 detik: pembukaan terasa lama) */
{
  const pb = document.getElementById('pembuka');
  if (pb)
    setTimeout(
      () => {
        pb.classList.add('tutup');
        setTimeout(() => pb.remove(), 500);
      },
      Math.max(0, 600 - performance.now())
    );
}
if ('serviceWorker' in navigator && !TPRATINJAU)
  addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
/* Saat aplikasi dibuka lagi dari latar belakang, cek versi baru; bila ada, halaman dimuat ulang otomatis (lihat
   controllerchange) */
if ('serviceWorker' in navigator && !TPRATINJAU)
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState == 'visible')
      navigator.serviceWorker
        .getRegistration()
        .then((g) => g && g.update())
        .catch(() => {});
  });
/* Versi baru terpasang (service worker berganti): muat ulang sekali agar tampilan langsung memakai kode terbaru,
   tanpa perlu buka-tutup aplikasi */
if ('serviceWorker' in navigator && navigator.serviceWorker.controller) {
  let sdh = 0,
    tunda = 0;
  const muat = () => {
    if (sdh) return;
    sdh = 1;
    location.reload();
  };
  /* Tidak memuat ulang di depan pengguna (terasa seperti 'refresh sendiri'): bila halaman sedang terlihat, ditunda
     sampai aplikasi ditinggal lalu dibuka lagi */
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (document.visibilityState == 'hidden') return muat();
    tunda = 1;
  });
  document.addEventListener('visibilitychange', () => {
    if (tunda && document.visibilityState == 'visible' && !$('.back-d')) muat();
  });
}
