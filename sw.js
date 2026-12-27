const V = 'fz-v319',
  A = [
    './',
    'index.html',
    'manifest.json',
    'img/logo.png',
    'img/pondok.jpg',
    /* Latar kartu ayat (js/pages/kartu-ayat.js): disimpan saat pemasangan agar kartu bisa dibuat tanpa internet */
    'img/kartu/latar-01.webp',
    'img/kartu/latar-02.webp',
    'img/kartu/latar-03.webp',
    'img/kartu/latar-04.webp',
    'img/kartu/latar-05.webp',
    'img/kartu/latar-06.webp',
    'img/kartu/latar-07.webp',
    'img/kartu/latar-08.webp',
    'img/kartu/latar-09.webp',
    'img/kartu/latar-10.webp',
    'img/kartu/latar-11.webp',
    'img/kartu/latar-12.webp',
    'img/kartu/latar-13.webp',
    'img/kartu/latar-14.webp',
    'img/kartu/latar-15.webp',
    'img/kartu/latar-16.webp',
    'img/kartu/latar-17.webp',
    'img/kartu/latar-18.webp',
    'img/kartu/latar-19.webp',
    'img/kartu/latar-20.webp',
    'img/kartu/latar-21.webp',
    'img/kartu/latar-22.webp',
    'img/kartu/latar-23.webp',
    'img/kartu/latar-24.webp',
    'img/icon-192.png',
    'img/icon-512.png',
    'img/icon-maskable.png',
    'img/ikon-192.png',
    'img/ikon-512.png',
    'img/favicon-48.png',
    'img/favicon-192.png',
    'img/apple-touch-icon.png',
    'img/badge-96.png',
    'css/app.css',
    'js/pelindung.js',
    'data/content.js',
    'data/ibadah.js',
    'data/wirid/3.js',
    'data/wirid/4.js',
    'data/wirid/5.js',
    'data/wirid/6.js',
    'data/wirid/7.js',
    'data/asma.js',
    'data/pustaka.js',
    'data/mahfuzhat.js',
    'data/quran-meta.js',
    'data/mushaf-hal.js',
    'data/menu.js',
    'data/kota.js',
    'data/maulid/daftar.js',
    'data/zakat-ilmu.js',
    'data/hadits.js',
    'data/hadits-bab.js',
    'kitab/daftar.js',
    'data/kitab-indeks.js',
    'kitab/alhawi/alhawi.js',
    'kitab/safinatun-najah/safinatun-najah.js',
    'kitab/fathul-qarib/fathul-qarib.js',
    'kitab/talim-mutaallim/talim-mutaallim.js',
    'kitab/aqidatul-awam/aqidatul-awam.js',
    'kitab/riyadhus-shalihin/riyadhus-shalihin.js',
    'kitab/nashaihul-ibad/nashaihul-ibad.js',
    'kitab/aqidatul-awam-fadzkuruuni/aqidatul-awam-fadzkuruuni.js',
    'kitab/ma-fil-wujud/ma-fil-wujud.js',
    'kitab/ratib-alhaddad/ratib-alhaddad.js',
    'kitab/amaliyah/amaliyah.js',
    'kitab/ikhtisar-faraidh/ikhtisar-faraidh.js',
    'kitab/arbain-nawawi/arbain-nawawi.js',
    'kitab/mutammimah-ajurumiyah/mutammimah-ajurumiyah.js',
    'kitab/kasyful-muruthiyyah/kasyful-muruthiyyah.js',
    'kitab/ad-durus-nahwiyyah/ad-durus-nahwiyyah.js',
    'kitab/qathrun-nada/qathrun-nada.js',
    'kitab/kasyifatus-saja/kasyifatus-saja.js',
    'kitab/yaqut-nafis/yaqut-nafis.js',
    'kitab/asy-syifa/asy-syifa.js',
    'kitab/alfiyah-ibnu-malik/alfiyah-ibnu-malik.js',
    'kitab/bidayatul-hidayah/bidayatul-hidayah.js',
    'kitab/ajurrumiyyah/ajurrumiyyah.js',
    'kitab/imrithi/imrithi.js',
    'kitab/mukhtashar-jiddan/mukhtashar-jiddan.js',
    'kitab/taqrib/taqrib.js',
    'kitab/fathul-muin/fathul-muin.js',
    'kitab/nihayatuz-zain/nihayatuz-zain.js',
    'kitab/lubabul-hadits/lubabul-hadits.js',
    'kitab/muqaddimah-hadhramiyyah/muqaddimah-hadhramiyyah.js',
    'js/core/state.js',
    'js/core/icons.js',
    'js/core/ui.js',
    'js/core/waktu.js',
    'js/core/quran-api.js',
    'js/core/tajwid.js',
    'js/core/mushaf-data.js',
    'js/core/cloud.js',
    'js/core/adzan.js',
    'js/core/android.js',
    'js/core/overlay.js',
    'js/core/gerak.js',
    'js/core/pemutar.js',
    'js/core/pemutar-video.js',
    'js/core/unduh.js',
    'js/core/tata.js',
    'js/pages/kata-kata.js',
    'js/pages/beranda.js',
    'js/pages/cari.js',
    'js/pages/quran.js',
    'js/pages/quran-mushaf.js',
    'js/pages/kartu-ayat.js',
    'font/hafs.woff2',
    'js/pages/wirid-doa.js',
    'js/pages/asmaul-husna.js',
    'js/pages/tahlil.js',
    'js/pages/maulid.js',
    'js/pages/salat.js',
    'js/pages/zakat.js',
    'js/pages/dukung.js',
    'js/pages/waris.js',
    'js/pages/kalender.js',
    'js/pages/kelas-mesh.js',
    'js/pages/kelas.js',
    'js/pages/tasbih.js',
    'js/pages/kitab.js',
    'js/pages/perpustakaan.js',
    'js/pages/hadits.js',
    'js/pages/hadits-tema.js',
    'data/ai-panduan.js',
    'js/pages/ai.js',
    'js/ai-worker.js',
    'js/pages/menu.js',
    'js/pages/segera.js',
    'js/pages/tentang.js',
    'js/pages/lapor.js',
    'data/tutorial.js',
    'js/pages/tutorial.js',
    'js/pages/pengaturan/index.js',
    'js/pages/pengaturan/akun-profil.js',
    'js/pages/pengaturan/beranda-kata.js',
    'js/pages/pengaturan/tampilan.js',
    'js/pages/pengaturan/salat-notifikasi.js',
    'data/yang-baru.js',
    'js/pages/pengaturan/offline-data.js',
    'js/pages/pengaturan/izin.js',
    'js/pages/pengaturan/tentang.js',
    'js/core/events.js',
    'js/router.js',
    'audio/adzan.mp3',
    'audio/adzan-subuh.mp3',
    'audio/kelas-bel.mp3',
    'audio/kelas-lonceng.mp3',
    'kebijakan-privasi.html',
    'hapus-data.html',
    'teka-teki.html',
    'css/dokumen.css',
    'js/dokumen.js',
  ];
/* Halaman gambar & PDF kitab/maulid tidak disimpan otomatis; disimpan lewat tombol Unduh (cache 'fz-off',
   js/core/unduh.js) */
const BESAR = /\/(kitab\/[^/]+\/(hal|pdf)\/|data\/maulid\/[^/]+\.pdf$)/;
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(V).then((c) => c.addAll(A.map((u) => new Request(u, { cache: 'reload' })))));
  self.skipWaiting();
});
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((k) =>
        Promise.all(
          k
            .filter(
              (x) => x != V && x != 'fz-data' && x != 'fz-off' && x != 'fz-font' && x != 'fz-fb' && x != 'fz-mushaf'
            )
            .map((x) => caches.delete(x))
        )
      )
  );
  self.clients.claim();
});
self.addEventListener('fetch', (e) => {
  const r = e.request;
  if (r.method != 'GET') return;
  /* Audio ayat yang sudah diunduh (cache 'fz-off') diputar dari cache; permintaan range dipotong dari berkas
     tersimpan */
  if (new URL(r.url).hostname == 'everyayah.com') {
    e.respondWith(
      caches.match(r.url).then(async (h) => {
        if (!h) return fetch(r);
        if (!r.headers.has('range')) return h;
        const b = await h.blob(),
          m = /bytes=(\d*)-(\d*)/.exec(r.headers.get('range')),
          st = m[1] ? +m[1] : 0,
          en = m[2] ? +m[2] + 1 : b.size;
        return new Response(b.slice(st, en), {
          status: 206,
          headers: {
            'Content-Type': 'audio/mpeg',
            'Content-Range': 'bytes ' + st + '-' + (en - 1) + '/' + b.size,
            'Content-Length': en - st,
          },
        });
      })
    );
    return;
  }
  if (r.headers.has('range') && new URL(r.url).origin == location.origin) {
    e.respondWith(
      caches.match(r.url).then(async (h) => {
        if (!h) return fetch(r);
        const b = await h.blob(),
          m = /bytes=(\d*)-(\d*)/.exec(r.headers.get('range')),
          st = m[1] ? +m[1] : 0,
          en = m[2] ? +m[2] + 1 : b.size;
        return new Response(b.slice(st, en), {
          status: 206,
          headers: {
            'Content-Type': h.headers.get('Content-Type') || 'audio/mpeg',
            'Content-Range': 'bytes ' + st + '-' + (en - 1) + '/' + b.size,
            'Content-Length': en - st,
          },
        });
      })
    );
    return;
  }
  /* Pustaka AI offline (WebLLM dari jsDelivr) disimpan saat pertama dimuat agar bisa dipakai tanpa internet */
  if (new URL(r.url).hostname == 'cdn.jsdelivr.net' && r.url.includes('@mlc-ai/web-llm')) {
    e.respondWith(
      caches.match(r).then(
        (h) =>
          h ||
          fetch(r).then((n) => {
            if (n.ok) {
              const c = n.clone();
              caches.open('fz-off').then((x) => x.put(r, c));
            }
            return n;
          })
      )
    );
    return;
  }
  /* Mushaf per halaman & teks tajwid (Quran Foundation): data dan font halaman tidak berubah, jadi diambil dari cache
     'fz-mushaf' bila ada; selain itu dari jaringan lalu disimpan (paket offline "Mushaf & tajwid" mengisinya sekaligus) */
  if (/^(api\.quran\.com|verses\.quran\.foundation)$/.test(new URL(r.url).hostname)) {
    e.respondWith(
      caches.match(r).then(
        (h) =>
          h ||
          fetch(r).then((n) => {
            if (n.ok) {
              const c = n.clone();
              caches.open('fz-mushaf').then((x) => x.put(r, c));
            }
            return n;
          })
      )
    );
    return;
  }
  /* Hadis bertema (HadeethEnc API): dari jaringan dulu agar selalu terbaru, salinannya disimpan di 'fz-data' sehingga
     tema & hadis yang pernah dibuka tetap terbaca tanpa internet */
  if (new URL(r.url).hostname == 'hadeethenc.com' && new URL(r.url).pathname.startsWith('/api/')) {
    e.respondWith(
      fetch(r)
        .then((n) => {
          if (n.ok) {
            const c = n.clone();
            caches.open('fz-data').then((x) => x.put(r, c));
          }
          return n;
        })
        .catch(() => caches.match(r).then((h) => h || Response.error()))
    );
    return;
  }
  /* Pustaka akun (Firebase) disimpan setelah pertama dimuat: aplikasi tetap mengenali akun yang masuk saat offline */
  {
    const fu = new URL(r.url);
    if (fu.hostname == 'www.gstatic.com' && fu.pathname.startsWith('/firebasejs/')) {
      e.respondWith(
        caches.match(r).then(
          (h) =>
            h ||
            fetch(r).then((n) => {
              if (n.ok || n.type == 'opaque') {
                const c = n.clone();
                caches.open('fz-fb').then((x) => x.put(r, c));
              }
              return n;
            })
        )
      );
      return;
    }
  }
  /* Huruf dari Google Fonts (mis. Amiri, huruf Arab bawaan) disimpan setelah pertama dimuat agar tetap tampil tanpa
     internet */
  if (/^fonts\.(googleapis|gstatic)\.com$/.test(new URL(r.url).hostname)) {
    e.respondWith(
      caches.match(r).then(
        (h) =>
          h ||
          fetch(r).then((n) => {
            if (n.ok || n.type == 'opaque') {
              const c = n.clone();
              caches.open('fz-font').then((x) => x.put(r, c));
            }
            return n;
          })
      )
    );
    return;
  }
  /* Gambar halaman & PDF kitab di GitHub Pages: dari cache bila sudah diunduh untuk offline, selain itu langsung dari
     jaringan */
  /* Video/audio tersimpan: permintaan range (menggeser video, mempercepat) dipotong dari berkas tersimpan, agar tidak
     mengulang dari awal */
  if (new URL(r.url).hostname == 'ky-mind.github.io') {
    e.respondWith(
      caches
        .match(r.url)
        .then((h) => h || caches.match(location.origin + new URL(r.url).pathname.replace(/^\/Fadzkuruuni/, '')))
        .then(async (h) => {
          if (!h) return fetch(r);
          if (!r.headers.has('range')) return h;
          const b = await h.blob(),
            m = /bytes=(\d*)-(\d*)/.exec(r.headers.get('range')) || [],
            st = m[1] ? +m[1] : 0,
            en = m[2] ? +m[2] + 1 : b.size;
          return new Response(b.slice(st, en), {
            status: 206,
            headers: {
              'Content-Type': h.headers.get('Content-Type') || 'video/mp4',
              'Content-Range': 'bytes ' + st + '-' + (en - 1) + '/' + b.size,
              'Content-Length': String(en - st),
              'Accept-Ranges': 'bytes',
            },
          });
        })
    );
    return;
  }
  const u = new URL(r.url),
    api = u.hostname == 'api.alquran.cloud';
  /* Dashboard admin dan api/ (mis. suara api/tts) selalu dari jaringan, tidak disimpan offline */
  if ((u.origin != location.origin && !api) || /\/(admin|masuk-app)\.html$|^\/api\//.test(u.pathname)) return;
  /* Kode aplikasi (halaman, JS, CSS, data) diambil dari jaringan dulu: cukup buka ulang/refresh, pembaruan langsung terpakai
     tanpa unduh APK. Cache dipakai saat offline, atau bila jaringan lambat (> 4 detik) dan versi tersimpan ada. */
  if (
    u.origin == location.origin &&
    !BESAR.test(u.pathname) &&
    (r.mode == 'navigate' || /(\/|\.(html|js|css|json))$/.test(u.pathname))
  ) {
    const jar = fetch(r, { cache: 'no-cache' }).then((n) => {
      if (n.ok) {
        const c = n.clone();
        caches.open(V).then((x) => x.put(r, c));
      }
      return n;
    });
    const simpan = () =>
      caches.match(r).then((h) => h || (r.mode == 'navigate' ? caches.match('index.html') : undefined));
    e.respondWith(
      new Promise((ok) => {
        let t = setTimeout(
          () =>
            simpan().then((h) => {
              if (h) {
                t = 0;
                ok(h);
              }
            }),
          4000
        );
        jar
          .then((n) => {
            if (t !== 0) {
              clearTimeout(t);
              ok(n);
            }
          })
          .catch(() => {
            clearTimeout(t);
            simpan().then((h) => ok(h || Response.error()));
          });
      })
    );
    return;
  }
  e.respondWith(
    caches.match(r, { ignoreSearch: false }).then((h) => {
      if (h) return h;
      return fetch(r)
        .then((n) => {
          if (n.ok && !BESAR.test(u.pathname)) {
            const c = n.clone();
            caches.open(api ? 'fz-data' : V).then((x) => x.put(r, c));
          }
          return n;
        })
        .catch(() => (r.mode == 'navigate' ? caches.match('index.html') : Response.error()));
    })
  );
});

/* Notifikasi kelas online dari server (Web Push, api/push.js): tampil walau situs sedang ditutup */
self.addEventListener('push', (e) => {
  let d = {};
  try {
    d = e.data ? e.data.json() : {};
  } catch (x) {
    d = { isi: e.data && e.data.text() };
  }
  e.waitUntil(
    self.registration.showNotification(d.judul || 'Fadzkuruuni', {
      body: d.isi || '',
      icon: 'img/ikon-192.png',
      badge: 'img/badge-96.png',
      tag: d.tag || 'kelas',
      renotify: true,
      vibrate: [200, 100, 200],
      data: { url: d.url || './' },
    })
  );
});
/* Ketuk notifikasi: buka halaman tujuannya (mis. kelas), memakai jendela Fadzkuruuni yang sudah terbuka bila ada */
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const u = new URL((e.notification.data && e.notification.data.url) || './', self.registration.scope).href;
  e.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((l) => {
      const w = l.find((c) => c.url.startsWith(self.registration.scope));
      if (w) {
        w.focus();
        return w.navigate ? w.navigate(u).catch(() => {}) : null;
      }
      return clients.openWindow(u);
    })
  );
});
