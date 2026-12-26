/* js/pages/kartu-ayat.js - Bagikan ayat (menu ayat › Bagikan), seperti aplikasi Al-Qur'an pada umumnya.
   - "Jenis bagikan": Gambar (kartu ayat) atau Teks (Arab, terjemah, rujukan).
   - Gambar → "Pilih gambar latar": foto Pondok Fadzkuruuni, 24 foto bebas pakai (img/kartu, CC0/domain publik, sumber di
     img/kartu/SUMBER.md), dan beberapa latar yang digambar dengan kode.
   - Kartu persegi 1080×1080: "Allah Subhanahu wa Ta'ala berfirman:", Arab (bisa berwarna tajwid), Latin, terjemah,
     rujukan, dan lencana Majelis Fadzkuruuni. Centang Arab / Warna tajwid / Latin / Terjemahan / Lencana, tombol −/+
     ukuran teks, lalu Simpan atau Bagikan.
   - Kartu disusun sebagai HTML (huruf Hafs + warna tajwid sama dengan aplikasi) lalu diubah jadi PNG lewat SVG
     foreignObject → canvas (gambar & huruf disematkan sebagai data URL). Di aplikasi Android, simpan & bagikan lewat
     jembatan FadzAndroid.simpanGambar / bagikanGambar (APK 2.6.42+); di peramban lewat unduhan & Web Share.
   Dipakai juga oleh Kata Mutiara (js/pages/kata-kata.js) dengan d.kata = 1: tanpa "berfirman", tajwid, dan nomor ayat.
   Gaya: .kt2* dan .kt2-jenis di css/app.css. */
(() => {
  const S0 = 1080;
  /* ---------- Latar lembut (digambar di canvas, disimpan sebagai data URL) ---------- */
  const grad = (c, y0, y1, st) => {
    const g = c.createLinearGradient(0, y0, 0, y1);
    st.forEach(([p, w]) => g.addColorStop(p, w));
    return g;
  };
  const acak = (seed) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  const langit = (c, a, b) => {
    c.fillStyle = grad(c, 0, S0, [
      [0, a],
      [1, b],
    ]);
    c.fillRect(0, 0, S0, S0);
  };
  function kubah(c, x, y, r, w) {
    c.fillStyle = w;
    c.beginPath();
    c.moveTo(x - r, y);
    c.bezierCurveTo(x - r, y - r * 1.25, x - r * 0.15, y - r * 1.3, x, y - r * 1.7);
    c.bezierCurveTo(x + r * 0.15, y - r * 1.3, x + r, y - r * 1.25, x + r, y);
    c.fill();
  }
  function menara(c, x, y, s, w) {
    c.fillStyle = w;
    c.fillRect(x - 16 * s, y - 520 * s, 32 * s, 520 * s);
    c.fillRect(x - 26 * s, y - 380 * s, 52 * s, 14 * s);
    c.beginPath();
    c.moveTo(x - 18 * s, y - 520 * s);
    c.lineTo(x, y - 610 * s);
    c.lineTo(x + 18 * s, y - 520 * s);
    c.fill();
  }
  function masjid(c, cx, dasar, s, w) {
    c.fillStyle = w;
    c.fillRect(cx - 260 * s, dasar - 160 * s, 520 * s, 160 * s);
    kubah(c, cx, dasar - 160 * s, 150 * s, w);
    kubah(c, cx - 190 * s, dasar - 160 * s, 60 * s, w);
    kubah(c, cx + 190 * s, dasar - 160 * s, 60 * s, w);
    menara(c, cx - 330 * s, dasar, s, w);
    menara(c, cx + 330 * s, dasar, s, w);
  }
  function daun(c, x, y, pj, sudut, w) {
    c.save();
    c.translate(x, y);
    c.rotate(sudut);
    c.fillStyle = w;
    c.beginPath();
    c.moveTo(0, 0);
    c.quadraticCurveTo(pj * 0.5, -pj * 0.22, pj, 0);
    c.quadraticCurveTo(pj * 0.5, pj * 0.22, 0, 0);
    c.fill();
    c.restore();
  }
  function palem(c, x, y, s, w) {
    for (let i = 0; i < 9; i++) daun(c, x, y, 320 * s, -Math.PI * 0.95 + i * 0.22, w);
  }
  function bunga(c, x, y, r, w, n = 6) {
    c.fillStyle = w;
    for (let i = 0; i < n; i++) {
      const a = (i * 2 * Math.PI) / n;
      c.beginPath();
      c.ellipse(x + Math.cos(a) * r, y + Math.sin(a) * r, r, r * 0.55, a, 0, 7);
      c.fill();
    }
    c.fillStyle = 'rgba(255,220,120,.9)';
    c.beginPath();
    c.arc(x, y, r * 0.45, 0, 7);
    c.fill();
  }
  function awan(c, x, y, s) {
    c.fillStyle = 'rgba(255,255,255,.9)';
    [
      [0, 0, 70],
      [65, -25, 85],
      [140, 0, 65],
      [70, 25, 70],
    ].forEach(([dx, dy, r]) => {
      c.beginPath();
      c.arc(x + dx * s, y + dy * s, r * s, 0, 7);
      c.fill();
    });
  }
  function bokeh(c, n, seed, w) {
    const r = acak(seed);
    for (let i = 0; i < n; i++) {
      c.globalAlpha = 0.15 + r() * 0.35;
      c.fillStyle = w;
      c.beginPath();
      c.arc(r() * S0, r() * S0, 20 + r() * 90, 0, 7);
      c.fill();
    }
    c.globalAlpha = 1;
  }
  function rub(c, x, y, r) {
    c.beginPath();
    for (let i = 0; i < 16; i++) {
      const a = (i * Math.PI) / 8,
        rr = i % 2 ? r * 0.62 : r;
      c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
    }
    c.closePath();
  }
  const LATAR = [
    { id: 'pondok', nama: 'Pondok Fadzkuruuni', foto: 'img/pondok.jpg' },
    {
      id: 'kubah-merah',
      nama: 'Kubah',
      g(c) {
        langit(c, '#dfe9ef', '#f4f6f6');
        kubah(c, 540, 900, 420, '#d9a59b');
        c.fillStyle = '#e8d9c4';
        c.fillRect(60, 880, 960, 200);
      },
    },
    {
      id: 'masjid-putih',
      nama: 'Masjid putih',
      g(c) {
        langit(c, '#e6eef5', '#fbfbfb');
        masjid(c, 540, 1080, 1.2, '#dfe5ea');
      },
    },
    {
      id: 'kubah-emas',
      nama: 'Kubah emas',
      g(c) {
        langit(c, '#fdf6ea', '#ffffff');
        kubah(c, 820, 760, 150, '#e9c46a');
        c.fillStyle = '#efe7d8';
        c.fillRect(640, 760, 360, 320);
        menara(c, 600, 1080, 1, '#eadfca');
      },
    },
    {
      id: 'senja',
      nama: 'Senja',
      g(c) {
        langit(c, '#f6d6c2', '#fdf1e6');
        c.fillStyle = 'rgba(255,190,140,.6)';
        c.beginPath();
        c.arc(540, 820, 160, 0, 7);
        c.fill();
        masjid(c, 540, 1080, 0.9, '#e6bfa8');
      },
    },
    {
      id: 'palem',
      nama: 'Daun palem',
      g(c) {
        langit(c, '#f5f7f2', '#ffffff');
        palem(c, 1080, 0, 1.6, 'rgba(120,160,110,.35)');
        palem(c, 0, 1080, 1.3, 'rgba(120,160,110,.28)');
      },
    },
    {
      id: 'teratai',
      nama: 'Teratai',
      g(c) {
        langit(c, '#e3eeee', '#f4f8f7');
        c.fillStyle = 'rgba(160,200,190,.45)';
        c.fillRect(0, 820, S0, 260);
        bunga(c, 300, 860, 55, 'rgba(230,150,200,.75)', 8);
        bunga(c, 780, 920, 40, 'rgba(230,170,210,.6)', 8);
      },
    },
    {
      id: 'sakura',
      nama: 'Bunga merah muda',
      g(c) {
        langit(c, '#fbeef2', '#ffffff');
        const r = acak(5);
        for (let i = 0; i < 26; i++)
          bunga(c, r() * S0, r() * S0 * 0.4 + (i % 2 ? 700 : 0), 18 + r() * 22, 'rgba(240,180,200,.55)', 5);
      },
    },
    {
      id: 'awan',
      nama: 'Langit cerah',
      g(c) {
        langit(c, '#cfe5f6', '#f5fafd');
        awan(c, 80, 200, 1.6);
        awan(c, 620, 380, 1.2);
        awan(c, 300, 760, 1);
      },
    },
    {
      id: 'gunung',
      nama: 'Pegunungan',
      g(c) {
        langit(c, '#e9eef0', '#fafafa');
        [
          ['#d3dde0', 700],
          ['#c4d3d4', 820],
          ['#b7cbc6', 940],
        ].forEach(([w, y], i) => {
          c.fillStyle = w;
          c.beginPath();
          c.moveTo(0, S0);
          c.lineTo(0, y);
          for (let x = 0; x <= S0; x += 120) c.lineTo(x, y - ((x / 120 + i) % 2 ? 160 : 40));
          c.lineTo(S0, S0);
          c.fill();
        });
      },
    },
    {
      id: 'laut',
      nama: 'Pantai',
      g(c) {
        langit(c, '#eaf3f6', '#fbf7ef');
        c.fillStyle = '#cfe4ea';
        c.fillRect(0, 620, S0, 200);
        c.fillStyle = '#f1e5cf';
        c.fillRect(0, 820, S0, 260);
        c.strokeStyle = 'rgba(255,255,255,.8)';
        c.lineWidth = 6;
        for (let y = 650; y < 820; y += 40) {
          c.beginPath();
          for (let x = 0; x <= S0; x += 30) c.lineTo(x, y + Math.sin(x / 50) * 6);
          c.stroke();
        }
      },
    },
    {
      id: 'dermaga',
      nama: 'Jalan dermaga',
      g(c) {
        langit(c, '#e9ecef', '#f7f7f5');
        c.fillStyle = '#d9d2c6';
        c.beginPath();
        c.moveTo(440, 560);
        c.lineTo(640, 560);
        c.lineTo(1000, S0);
        c.lineTo(80, S0);
        c.fill();
        c.strokeStyle = 'rgba(160,150,135,.5)';
        c.lineWidth = 3;
        for (let i = 0; i < 12; i++) {
          const y = 560 + Math.pow(i / 11, 1.6) * 520,
            k = (y - 560) / 520;
          c.beginPath();
          c.moveTo(440 - 360 * k, y);
          c.lineTo(640 + 360 * k, y);
          c.stroke();
        }
      },
    },
    {
      id: 'rumput',
      nama: 'Padang rumput',
      g(c) {
        langit(c, '#eef3e6', '#fbfcf7');
        const r = acak(9);
        c.strokeStyle = 'rgba(140,170,110,.45)';
        for (let i = 0; i < 260; i++) {
          const x = r() * S0,
            h = 60 + r() * 160;
          c.lineWidth = 2 + r() * 2;
          c.beginPath();
          c.moveTo(x, S0);
          c.quadraticCurveTo(x + (r() - 0.5) * 40, S0 - h / 2, x + (r() - 0.5) * 60, S0 - h);
          c.stroke();
        }
      },
    },
    {
      id: 'lentera',
      nama: 'Lentera',
      g(c) {
        langit(c, '#fbf3e4', '#fffaf2');
        [180, 540, 900].forEach((x, i) => {
          const y = 180 + (i % 2) * 80;
          c.strokeStyle = 'rgba(200,160,90,.5)';
          c.lineWidth = 3;
          c.beginPath();
          c.moveTo(x, 0);
          c.lineTo(x, y - 60);
          c.stroke();
          c.fillStyle = 'rgba(226,180,90,.55)';
          c.beginPath();
          c.moveTo(x, y - 60);
          c.lineTo(x + 40, y - 10);
          c.lineTo(x + 40, y + 50);
          c.lineTo(x, y + 80);
          c.lineTo(x - 40, y + 50);
          c.lineTo(x - 40, y - 10);
          c.fill();
        });
      },
    },
    {
      id: 'geometri',
      nama: 'Geometri',
      g(c) {
        langit(c, '#f2f5f3', '#ffffff');
        c.strokeStyle = 'rgba(80,130,110,.18)';
        c.lineWidth = 3;
        for (let y = 0; y < S0 + 150; y += 150)
          for (let x = 0; x < S0 + 150; x += 150) {
            rub(c, x + ((y / 150) % 2 ? 75 : 0), y, 56);
            c.stroke();
          }
      },
    },
    {
      id: 'mihrab',
      nama: 'Mihrab',
      g(c) {
        langit(c, '#f5efe6', '#fbf8f3');
        c.fillStyle = '#ebe0cf';
        c.beginPath();
        c.moveTo(260, S0);
        c.lineTo(260, 520);
        c.bezierCurveTo(260, 260, 540, 180, 540, 140);
        c.bezierCurveTo(540, 180, 820, 260, 820, 520);
        c.lineTo(820, S0);
        c.fill();
      },
    },
    {
      id: 'bokeh-hijau',
      nama: 'Cahaya hijau',
      g(c) {
        langit(c, '#e2efe8', '#f6faf7');
        bokeh(c, 28, 3, '#b7d8c4');
      },
    },
    {
      id: 'bokeh-emas',
      nama: 'Cahaya emas',
      g(c) {
        langit(c, '#fbf1dc', '#fffbf2');
        bokeh(c, 28, 17, '#f1d39a');
      },
    },
  ];
  /* Foto bebas pakai (Wikimedia Commons, CC0 / domain publik; sumber: img/kartu/SUMBER.md) + latar gambar kode pilihan */
  const FOTO = [
    [
      'Masjid',
      'Kubah dari dalam',
      'Kubah biru',
      'Kubah pirus',
      'Kubah',
      'Menara',
      'Daun palem',
      'Pelepah palem',
      'Pohon palem',
    ],
    [
      'Bunga putih',
      'Tapak dara',
      'Melati',
      'Bunga kupu-kupu',
      'Gunung berkabut',
      'Punggung bukit',
      'Laut tenang',
      'Teluk',
    ],
    ['Rumput berembun', 'Embun pagi', 'Gurun', 'Bukit pasir', 'Padang pasir', 'Langit biru', 'Awan'],
  ]
    .flat()
    .map((nama, i) => ({ id: 'f' + (i + 1), nama, foto: `img/kartu/latar-${String(i + 1).padStart(2, '0')}.webp` }));
  const GAMBAR_PILIH = ['kubah-emas', 'geometri', 'mihrab', 'bokeh-hijau', 'bokeh-emas'];
  LATAR.splice(1, LATAR.length - 1, ...FOTO, ...LATAR.filter((l) => GAMBAR_PILIH.includes(l.id)));
  const CACHE = {};
  async function latarUrl(l) {
    if (CACHE[l.id]) return CACHE[l.id];
    if (l.foto) {
      const b = await (await fetch(l.foto)).blob();
      return (CACHE[l.id] = await new Promise((r) => {
        const f = new FileReader();
        f.onload = () => r(f.result);
        f.readAsDataURL(b);
      }));
    }
    const cv = document.createElement('canvas');
    cv.width = cv.height = S0;
    l.g(cv.getContext('2d'));
    return (CACHE[l.id] = cv.toDataURL('image/jpeg', 0.9));
  }
  let HAFS = null;
  async function hafsUrl() {
    if (HAFS) return HAFS;
    const b = await (await fetch('font/hafs.woff2')).blob();
    return (HAFS = await new Promise((r) => {
      const f = new FileReader();
      f.onload = () => r(f.result);
      f.readAsDataURL(b);
    }));
  }

  /* ---------- Kartu sebagai HTML (dipakai pratinjau & ekspor PNG) ---------- */
  const CSSK = (o) => `
.kk{position:relative;width:${S0}px;height:${S0}px;overflow:hidden;font-family:Georgia,'Times New Roman',serif;color:#1d2b25}
.kk .bg{position:absolute;inset:0;background-size:cover;background-position:center}
.kk .veil{position:absolute;inset:0;background:rgba(255,255,255,.68)}
.kk .isi{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:90px 96px ${o.badge ? 150 : 90}px;gap:${22 * o.z}px}
.kk .fir{font:${30 * o.z}px system-ui,sans-serif;color:#2b2b2b}
.kk .ar{font-family:'HafsK',serif;font-size:${74 * o.z}px;line-height:1.85;direction:rtl;color:#1b1b1b}
.kk .lt{font:italic ${34 * o.z}px Georgia,serif;color:#8a8f8c;line-height:1.4}
.kk .tr{font:${38 * o.z}px Georgia,serif;color:#2c6e5d;line-height:1.45}
.kk .ref{font:${30 * o.z}px system-ui,sans-serif;color:#2b2b2b}
.kk .bd{position:absolute;left:0;right:0;bottom:0;height:96px;display:flex;align-items:center;justify-content:space-between;padding:0 34px;background:rgba(255,255,255,.72);font:600 28px system-ui,sans-serif;color:#1f5a43}
.kk .bd span{display:flex;align-items:center;gap:14px}
.kk .bd img{width:54px;height:54px}
.kk .bd small{font:500 26px system-ui,sans-serif;color:#33413b}
${o.tj ? TJ_CSS() : ''}`;
  /* Warna tajwid (palet terang mushaf, sama dengan mode Kartu) */
  const TJ_CSS = () => {
    const P = TJ_PAL.light,
      w = (g) => P[TJ_KEL.find((k) => k.id == g).c];
    return (
      Object.entries(TJ_HK)
        /* abu-abu (idgham/huruf tidak dibaca) dipergelap agar tetap terlihat di atas foto */
        .map(([c, v]) => `.kk .tj-${c}{color:${v[0] == 'idgham' ? '#6f7676' : w(v[0])}}`)
        .join('')
    );
  };
  function kartuHtml(d, o, bg, logo) {
    return `<div class="kk"><div class="bg" style="background-image:url(${bg})"></div><div class="veil"></div><div class="isi">${
      o.ar
        ? `${d.kata ? '' : `<div class="fir">Allah Subhanahu wa Ta'ala berfirman:</div>`}<div class="ar">${o.tj && d.tj ? tjTeks(d.tj) : d.kata ? esc(d.ar).replace(/، ?/g, '<br/>') : esc(d.ar)}</div>`
        : ''
    }${o.lt && d.lt ? `<div class="lt">${esc(d.lt)}</div>` : ''}${o.tr && d.tr ? `<div class="tr">${d.kata ? `“${esc(d.tr)}”` : esc(d.tr)}</div>` : ''}<div class="ref">${d.kata ? esc(d.ref) : `(${esc(d.ref)})`}</div></div>${
      o.badge
        ? `<div class="bd"><span><img src="${logo}" alt="">Majelis Fadzkuruuni</span><small>majelisfadzkuruuni.web.id</small></div>`
        : ''
    }</div>`;
  }
  /* Blob → base64 tanpa awalan data: (untuk jembatan Android) */
  const keB64 = (b) =>
    new Promise((r) => {
      const f = new FileReader();
      f.onload = () => r(String(f.result).split(',')[1]);
      f.readAsDataURL(b);
    });
  async function kePng(d, o, bg) {
    const [font, logo] = await Promise.all([hafsUrl(), latarUrl({ id: 'logo', foto: 'img/logo.png' })]);
    /* Isi foreignObject harus XHTML yang sah (<img/> tertutup, entitas benar): susun di DOM lalu serialisasi */
    const div = document.createElement('div');
    div.innerHTML = `<style>@font-face{font-family:HafsK;src:url(${font}) format('woff2')}${CSSK(o)}</style>${kartuHtml(d, o, bg, logo)}`;
    const xhtml = new XMLSerializer().serializeToString(div);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${S0}" height="${S0}"><foreignObject width="100%" height="100%">${xhtml}</foreignObject></svg>`;
    const img = new Image();
    await new Promise((ok, no) => {
      img.onload = ok;
      img.onerror = no;
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    });
    const cv = document.createElement('canvas');
    cv.width = cv.height = S0;
    cv.getContext('2d').drawImage(img, 0, 0);
    return new Promise((r) => cv.toBlob(r, 'image/png'));
  }

  /* ---------- Antarmuka ---------- */

  /* Langkah 0: Jenis bagikan (Gambar / Teks) */
  window.bagikanAyat = (d, teks) => {
    const e = document.createElement('div');
    e.className = 'back-d kt2-jenis';
    e.innerHTML = `<div class="sheet" role="dialog" aria-label="Jenis bagikan"><b style="font-size:18px">Jenis bagikan</b><button type="button" class="row" data-kj="g">${ic('camera', 22)}<span>Gambar<br><small class="mut">${d.kata ? 'Kartu kata' : 'Kartu ayat'} dengan latar, untuk status atau postingan</small></span></button><button type="button" class="row" data-kj="t">${ic('news', 22)}<span>Teks<br><small class="mut">${d.kata ? (d.ar ? 'Arab, latin, dan artinya' : 'Tulisannya saja') : 'Arab, terjemah, dan rujukan ayat'}</small></span></button>${d.kata ? `<button type="button" class="row" data-kj="s">${ic('copy', 22)}<span>Salin<br><small class="mut">Untuk ditempel di aplikasi lain</small></span></button>` : ''}</div>`;
    document.body.append(e);
    e.onclick = (x) => {
      if (x.target == e) return e.remove();
      const b = x.target.closest('[data-kj]');
      if (!b) return;
      e.remove();
      if (b.dataset.kj == 'g') return pilihLatar(d);
      if (b.dataset.kj == 's') return salinTeks(teks), toast('Kata disalin');
      window.ANDROID
        ? andPanggil('bagikan', teks)
        : navigator.share
          ? navigator.share({ text: teks }).catch(() => {})
          : (salinTeks(teks), toast(d.kata ? 'Kata disalin' : 'Teks ayat disalin'));
    };
  };
  async function pilihLatar(d) {
    const e = document.createElement('div');
    e.className = 'kt2';
    e.innerHTML = `<div class="bar"><a class="bk" href="#" data-k2x aria-label="Tutup">${ic('panah', 24)}</a><h1>Pilih gambar latar</h1></div><div class="kt2-isi"><div class="kt2-grid">${LATAR.map((l) => `<button type="button" data-k2l="${l.id}" aria-label="${l.nama}"><img alt=""><small>${l.nama}</small></button>`).join('')}</div></div>`;
    document.body.append(e);
    e.onclick = (x) => {
      if (x.target.closest('[data-k2x]')) {
        x.preventDefault();
        return e.remove();
      }
      const b = x.target.closest('[data-k2l]');
      if (b)
        atur(
          e,
          d,
          LATAR.find((l) => l.id == b.dataset.k2l)
        );
    };
    /* Semua kotak dimuat bersamaan: foto langsung dari berkasnya (disimpan service worker, jadi juga jalan tanpa
       internet), latar gambar kode digambar seketika. Data URL baru dibuat untuk latar yang dipilih. */
    $$('[data-k2l]', e).forEach((b) => {
      const l = LATAR.find((x) => x.id == b.dataset.k2l),
        img = b.querySelector('img');
      img.decoding = 'async';
      if (l.foto) img.src = l.foto;
      else latarUrl(l).then((u) => (img.src = u));
    });
  }
  async function atur(e, d, latar) {
    /* Kata mutiara (d.kata): tanpa tajwid; yang hanya berbahasa Indonesia tampil lebih besar */
    const o = { ar: !d.kata || !!d.ar, tj: !d.kata, lt: !d.kata || !!d.lt, tr: true, badge: true, z: d.ar ? 1 : 1.5 };
    const bg = await latarUrl(latar),
      logo = await latarUrl({ id: 'logo', foto: 'img/logo.png' });
    if (!d.kata && !d.tj) d.tj = (await tjSurah(d.n).catch(() => []))[d.k - 1];
    if (!document.querySelector('#kt2font')) {
      const f = document.createElement('style');
      f.id = 'kt2font';
      f.textContent = `@font-face{font-family:HafsK;src:url(font/hafs.woff2) format('woff2')}`;
      document.head.append(f);
    }
    const cek = (k, t) => `<label><input type="checkbox" data-k2c="${k}"${o[k] ? ' checked' : ''}>${t}</label>`;
    e.innerHTML = `<div class="bar"><a class="bk" href="#" data-k2b aria-label="Kembali">${ic('panah', 24)}</a><h1>${esc(d.ref)}</h1></div><div class="kt2-isi"><div class="kt2-pv"><div class="bingkai"><div id="k2pv"></div></div></div>
<div class="kt2-ops"><div class="cek">${d.ar ? cek('ar', 'Arab') + (d.kata ? '' : cek('tj', 'Warna tajwid')) + cek('lt', 'Latin (transliterasi)') + cek('tr', 'Terjemahan') : ''}${cek('badge', 'Lencana Majelis Fadzkuruuni')}</div><div class="kt2-zoom"><button type="button" data-k2z="-1" aria-label="Perkecil teks">−</button><button type="button" data-k2z="1" aria-label="Perbesar teks">+</button></div></div></div>
<div class="kt2-aksi"><button class="btn s" data-k2s>${ic('down', 16)} Simpan</button><button class="btn" data-k2sh>${ic('share', 16)} Bagikan</button></div>`;
    const gambar = () => {
      const pv = $('#k2pv', e),
        w = pv.parentNode.clientWidth;
      pv.innerHTML = `<style>${CSSK(o).replace(/\.kk/g, '#k2pv .kk')}</style>${kartuHtml(d, o, bg, logo)}`;
      pv.style.transform = `scale(${w / S0})`;
    };
    gambar();
    const nama = () => (d.berkas || `ayat-${d.n}-${d.k}`) + '.png';
    const simpan = async () => {
      const b = await kePng(d, o, bg);
      if (window.ANDROID && window.FadzAndroid && FadzAndroid.simpanGambar) {
        FadzAndroid.simpanGambar(await keB64(b), nama());
        return toast('Kartu disimpan ke galeri (folder Pictures/Fadzkuruuni)');
      }
      const a = document.createElement('a');
      a.href = URL.createObjectURL(b);
      a.download = nama();
      a.click();
      toast('Kartu disimpan ke folder Download / galeri');
    };
    e.onclick = async (x) => {
      const t = x.target.closest('[data-k2b],[data-k2z],[data-k2s],[data-k2sh]');
      if (!t) return;
      x.preventDefault();
      if (t.dataset.k2b != null) {
        e.remove();
        return pilihLatar(d);
      }
      if (t.dataset.k2z) {
        o.z = Math.min(d.ar ? 1.5 : 2.2, Math.max(0.6, +(o.z + 0.1 * t.dataset.k2z).toFixed(2)));
        return gambar();
      }
      if (t.dataset.k2s != null) return simpan();
      const b = await kePng(d, o, bg);
      if (window.ANDROID && window.FadzAndroid && FadzAndroid.bagikanGambar)
        return FadzAndroid.bagikanGambar(await keB64(b), nama(), d.ref);
      const f = new File([b], nama(), { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [f] }))
        return navigator.share({ files: [f] }).catch(() => {});
      await simpan();
    };
    e.onchange = (x) => {
      const k = x.target.dataset.k2c;
      if (!k) return;
      if (['ar', 'lt', 'tr'].includes(k) && !x.target.checked && ['ar', 'lt', 'tr'].filter((z) => o[z]).length == 1) {
        x.target.checked = true;
        return toast('Sisakan minimal satu: Arab, Latin, atau Terjemahan');
      }
      o[k] = x.target.checked;
      gambar();
    };
  }
})();
