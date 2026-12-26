/* js/core/foto-penuh.js - Foto memenuhi layar di dashboard admin (foto profil dan foto laporan).
   Cubit, roda tetikus, tombol + / -, atau ketuk dua kali untuk memperbesar; geser untuk memindah; tarik ke bawah, Esc,
   atau tombol kembali HP untuk menutup.
     fotoPenuh(src, { nama, ket, berkas, tombol, tajam })
   tajam() (async) mengembalikan versi tajam fotonya, atau '' bila tidak ada; src tampil dulu sementara dimuat. Foto kecil
   tidak ditarik melebihi 2× ukuran aslinya supaya tidak pecah; sisanya diisi latar kabur dari foto yang sama.
   tombol() mengembalikan daftar { ikon, teks, cls, klik }; klik mengembalikan 'tutup' (tutup foto) atau apa pun lainnya
   (daftar tombol digambar ulang). Memakai ic, esc, dan toast dari halaman yang memuatnya. */
/* Kotak konfirmasi melayang, pengganti confirm()/prompt() bawaan browser.
     await yakin({ ikon, judul, isi, ya, cls, kolom })  → true / false; dengan kolom (isi awal): teksnya, atau null bila batal */
function yakin(o) {
  return new Promise((ok) => {
    document.querySelector('.yak')?.batal();
    const pakaiKolom = o.kolom != null,
      fokus = document.activeElement,
      tenang = matchMedia('(prefers-reduced-motion:reduce)').matches,
      d = document.createElement('div');
    d.className = 'yak';
    d.dataset.noswipe = '';
    d.innerHTML = `<div class="yak-k" role="alertdialog" aria-modal="true" aria-labelledby="yakj" aria-describedby="yaki"><span class="yak-i ${o.cls || ''}">${ic(o.ikon || 'info', 26)}</span><b id="yakj">${esc(o.judul)}</b><p id="yaki">${esc(o.isi || '')}</p>${pakaiKolom ? `<label>Pesan untuk pengguna (boleh dikosongkan)<textarea rows="3" maxlength="300">${esc(o.kolom)}</textarea></label>` : ''}<div class="yak-b"><button type="button" class="btn s" data-y="0">Batal</button><button type="button" class="btn ${o.cls || ''}" data-y="1">${esc(o.ya || 'Ya')}</button></div></div>`;
    const k = d.firstElementChild;
    let usai = 0;
    const tutup = (ya) => {
      if (usai) return;
      usai = 1;
      removeEventListener('keydown', tekan, true);
      ok(pakaiKolom ? (ya ? d.querySelector('textarea').value.trim() : null) : ya);
      if (fokus && fokus.isConnected) fokus.focus({ preventScroll: true });
      if (tenang) return d.remove();
      d.style.pointerEvents = 'none';
      d.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, easing: 'ease-out', fill: 'forwards' }).onfinish = () => d.remove();
    };
    const tekan = (e) => {
      if (e.key != 'Escape' && e.key != 'Tab') return e.stopImmediatePropagation();
      e.preventDefault();
      e.stopImmediatePropagation();
      if (e.key == 'Escape') return tutup(false);
      const B = [...d.querySelectorAll('textarea,button')],
        i = B.indexOf(document.activeElement);
      B[(i + (e.shiftKey ? B.length - 1 : 1)) % B.length].focus();
    };
    d.batal = () => tutup(false);
    d.onclick = (e) => {
      const b = e.target.closest('[data-y]');
      if (b) tutup(b.dataset.y == '1');
      else if (e.target == d) tutup(false);
    };
    addEventListener('keydown', tekan, true);
    document.body.append(d);
    /* Fokus awal di Batal, supaya Enter tidak langsung menghapus */
    d.querySelector('[data-y="0"]').focus({ preventScroll: true });
    if (!tenang) {
      d.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, easing: 'ease-out' });
      k.animate([{ transform: 'translateY(26px) scale(.92)' }, { transform: 'none' }], { duration: 450, easing: 'cubic-bezier(.2,.8,.2,1)' });
    }
  });
}
function fotoPenuh(src, o = {}) {
  document.querySelector('.fpn')?.tutup();
  const MAKS = 6,
    tenang = matchMedia('(prefers-reduced-motion:reduce)').matches;
  /* Foto akun Google disimpan sebagai alamat ukuran kecil: minta ukuran besarnya, kembali ke aslinya bila gagal */
  const besar = /^https:\/\/lh\d+\.googleusercontent\.com\//.test(src) ? src.replace(/=s\d+(-c)?$/, '=s1024$1') : src;
  const d = document.createElement('div');
  d.className = 'fpn';
  d.dataset.noswipe = '';
  d.setAttribute('role', 'dialog');
  d.setAttribute('aria-modal', 'true');
  d.setAttribute('aria-label', 'Foto ' + (o.nama || ''));
  d.innerHTML = `<div class="fpn-l"></div><div class="fpn-p"><img src="${esc(besar)}" alt="${esc('Foto ' + (o.nama || ''))}" referrerpolicy="no-referrer" draggable="false"></div>
<div class="fpn-a"><button type="button" class="ikb" data-fp="tutup" aria-label="Tutup foto">${ic('panah')}</button><span><b>${esc(o.nama || 'Foto')}</b><small>${esc(o.ket || '')}</small></span><button type="button" class="ikb" data-fp="kecil" aria-label="Perkecil">${ic('kurang')}</button><output aria-live="polite">100%</output><button type="button" class="ikb" data-fp="besar" aria-label="Perbesar">${ic('tambah')}</button></div>
<div class="fpn-b"></div>`;
  const p = d.querySelector('.fpn-p'),
    g = d.querySelector('img'),
    out = d.querySelector('output'),
    fokus = document.activeElement;
  let z = 1,
    x = 0,
    y = 0,
    T = [];
  const latar = d.querySelector('.fpn-l');
  latar.style.backgroundImage = `url("${src.replace(/["\\\n]/g, encodeURIComponent)}")`;
  g.onerror = () => {
    g.onerror = null;
    if (besar != src) g.src = src;
  };
  /* Ukuran tampil pada zoom 100%: memenuhi layar, tetapi foto kecil paling besar 2× piksel aslinya */
  const muat = () =>
    g.naturalWidth ? Math.min(p.clientWidth / g.naturalWidth, p.clientHeight / g.naturalHeight, 2) : 1;
  g.onload = () => {
    if (!d.isConnected) return;
    ukur();
  };

  /* ---------- Letak & besar ---------- */
  const batas = () => {
    const k = muat(),
      mx = Math.max(0, (g.naturalWidth * k * z - p.clientWidth) / 2),
      my = Math.max(0, (g.naturalHeight * k * z - p.clientHeight) / 2);
    x = Math.min(mx, Math.max(-mx, x));
    y = Math.min(my, Math.max(-my, y));
  };
  const pasang = (halus) => {
    g.style.transition = halus && !tenang ? 'transform .35s cubic-bezier(.2,.8,.2,1)' : 'none';
    g.style.transform = `translate(${x}px,${y}px) scale(${z})`;
    out.textContent = Math.round(z * 100) + '%';
    d.querySelector('[data-fp=kecil]').disabled = z <= 1;
    d.querySelector('[data-fp=besar]').disabled = z >= MAKS;
  };
  /* Perbesar dengan titik (cx, cy) di layar tetap di tempatnya */
  const zoom = (baru, cx, cy, halus) => {
    const r = p.getBoundingClientRect(),
      ax = (cx ?? r.left + r.width / 2) - r.left - r.width / 2,
      ay = (cy ?? r.top + r.height / 2) - r.top - r.height / 2;
    baru = Math.min(MAKS, Math.max(1, baru));
    x = ax - ((ax - x) * baru) / z;
    y = ay - ((ay - y) * baru) / z;
    z = baru;
    batas();
    pasang(halus);
  };

  /* ---------- Jari & tetikus ---------- */
  const J = new Map();
  let awal = null,
    ketuk = 0,
    pindah = 0,
    turun = 0;
  const mulai = () => {
    const [a, b] = [...J.values()];
    awal = a && {
      x,
      y,
      z,
      cx: b ? (a.x + b.x) / 2 : a.x,
      cy: b ? (a.y + b.y) / 2 : a.y,
      j: b ? Math.hypot(a.x - b.x, a.y - b.y) : 0,
    };
  };
  p.onpointerdown = (e) => {
    if (e.button) return;
    p.setPointerCapture(e.pointerId);
    J.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (J.size == 1) pindah = 0;
    else pindah = 99;
    mulai();
  };
  p.onpointermove = (e) => {
    if (!J.has(e.pointerId) || !awal) return;
    J.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const [a, b] = [...J.values()];
    if (b) {
      const cx = (a.x + b.x) / 2,
        cy = (a.y + b.y) / 2;
      ({ x, y, z } = awal);
      x += cx - awal.cx;
      y += cy - awal.cy;
      return zoom((awal.z * Math.hypot(a.x - b.x, a.y - b.y)) / Math.max(1, awal.j), cx, cy);
    }
    const dx = a.x - awal.cx,
      dy = a.y - awal.cy;
    pindah = Math.max(pindah, Math.hypot(dx, dy));
    if (z > 1) {
      x = awal.x + dx;
      y = awal.y + dy;
      batas();
      return pasang();
    }
    /* Belum diperbesar: tarik ke bawah untuk menutup */
    turun = pindah > 8 && dy > Math.abs(dx) ? dy : 0;
    g.style.transition = 'none';
    g.style.transform = `translateY(${turun}px) scale(${1 - Math.min(0.25, turun / 1600)})`;
    d.style.setProperty('--gelap', 1 - Math.min(0.6, turun / 600));
  };
  p.onpointerup = p.onpointercancel = (e) => {
    if (!J.delete(e.pointerId)) return;
    if (J.size) return mulai();
    if (turun > 110 && e.type == 'pointerup') return tutup();
    if (turun) {
      turun = 0;
      d.style.removeProperty('--gelap');
      pasang(1);
    }
    if (pindah < 8 && e.type == 'pointerup') {
      const kini = Date.now();
      if (kini - ketuk < 320) {
        ketuk = 0;
        zoom(z > 1 ? 1 : 2.5, e.clientX, e.clientY, 1);
      } else ketuk = kini;
    }
  };
  d.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault();
      zoom(z * Math.exp(-e.deltaY * 0.0018), e.clientX, e.clientY);
    },
    { passive: false }
  );

  /* ---------- Tombol ---------- */
  const simpan = async () => {
    if (!(await yakin({ ikon: 'unduh', judul: 'Simpan foto ini?', isi: 'Foto ' + (o.nama || 'ini') + ' akan disimpan ke perangkatmu.', ya: 'Ya, simpan' }))) return;
    const nama = (o.berkas || 'foto').replace(/[^A-Za-z0-9._-]+/g, '-').replace(/^-+|-+$/g, '') || 'foto';
    try {
      const b = await (await fetch(g.currentSrc || g.src)).blob(),
        bm = await createImageBitmap(b),
        c = document.createElement('canvas');
      c.width = bm.width;
      c.height = bm.height;
      c.getContext('2d').drawImage(bm, 0, 0);
      const png = c.toDataURL('image/png');
      if (window.FadzAndroid && FadzAndroid.simpanGambar) {
        FadzAndroid.simpanGambar(png.split(',')[1], nama + '.png');
        return toast('Foto disimpan ke galeri (folder Pictures/Fadzkuruuni)');
      }
      const a = document.createElement('a');
      a.href = png;
      a.download = nama + '.png';
      a.click();
      toast('Foto disimpan ke folder Download');
    } catch (e) {
      toast('Foto tidak bisa disimpan. Periksa internet, lalu coba lagi.');
    }
  };
  const tombol = () => {
    T = [...(o.tombol ? o.tombol() : []), { ikon: 'unduh', teks: 'Simpan', klik: simpan }];
    d.querySelector('.fpn-b').innerHTML = T.map(
      (t, i) => `<button type="button" class="btn ${t.cls || ''}" data-fpt="${i}">${ic(t.ikon, 20)}<span>${esc(t.teks)}</span></button>`
    ).join('');
  };
  d.onclick = async (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.fp == 'tutup') return tutup();
    if (b.dataset.fp) return zoom(b.dataset.fp == 'besar' ? z * 1.5 : z / 1.5, null, null, 1);
    const t = T[b.dataset.fpt];
    if (!t || d.dataset.sibuk) return;
    d.dataset.sibuk = 1;
    const h = await t.klik();
    delete d.dataset.sibuk;
    if (h == 'tutup') tutup();
    else tombol();
  };

  /* ---------- Buka & tutup ---------- */
  const tekan = (e) => {
    if (e.key == 'Escape') tutup();
    else if (e.key == '+' || e.key == '=') zoom(z * 1.5, null, null, 1);
    else if (e.key == '-') zoom(z / 1.5, null, null, 1);
    else if (e.key == '0') zoom(1, null, null, 1);
    else if (e.key == 'Tab') {
      const B = [...d.querySelectorAll('button:not(:disabled)')],
        i = B.indexOf(document.activeElement);
      e.preventDefault();
      B[(i + (e.shiftKey ? B.length - 1 : 1)) % B.length]?.focus();
    }
  };
  const ukur = () => {
    if (g.naturalWidth) {
      const k = muat();
      g.style.width = g.naturalWidth * k + 'px';
      g.style.height = g.naturalHeight * k + 'px';
    }
    batas();
    pasang();
  };
  let buka = 1;
  const hilang = () => {
    if (!buka) return;
    buka = 0;
    document.querySelector('.yak')?.batal();
    removeEventListener('keydown', tekan);
    removeEventListener('popstate', hilang);
    removeEventListener('resize', ukur);
    if (fokus && fokus.isConnected) fokus.focus({ preventScroll: true });
    if (tenang) return d.remove();
    d.style.pointerEvents = 'none';
    d.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 220, easing: 'ease-out', fill: 'forwards' }).onfinish = () => d.remove();
  };
  /* Satu langkah riwayat, supaya tombol kembali HP menutup foto, bukan keluar dari halamannya */
  const tutup = () => {
    if (!buka) return;
    hilang();
    if (history.state && history.state.foto) history.back();
  };
  d.tutup = tutup;
  history.pushState({ foto: 1 }, '');
  addEventListener('keydown', tekan);
  addEventListener('popstate', hilang);
  addEventListener('resize', ukur);
  tombol();
  document.body.append(d);
  ukur();
  if (o.tajam)
    o.tajam()
      .then(async (u) => {
        if (!u || !buka) return;
        const i = new Image();
        i.src = u;
        await i.decode();
        if (buka) g.src = u;
      })
      .catch(() => {});
  d.querySelector('[data-fp=tutup]').focus({ preventScroll: true });
  if (!tenang) {
    d.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 220, easing: 'ease-out' });
    p.animate([{ scale: 0.86 }, { scale: 1 }], { duration: 450, easing: 'cubic-bezier(.2,.8,.2,1)' });
  }
}
