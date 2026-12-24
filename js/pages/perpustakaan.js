/* js/pages/perpustakaan.js - Perpustakaan: semua kitab di rak per kategori (KITAB_RAK di kitab/daftar.js).
   Tiap rak digeser ke samping: buku di tengah berputar dari punggung ke sampul (3D), lainnya tampak punggungnya.
   Geserannya guliran asli peramban (.pustk-g, satu buku = RAKL px), jadi terasa sama dengan carousel lain; letak & putaran
   buku dihitung dari posisi guliran itu (rakGambar). Buku digambar dengan CSS, tanpa berkas gambar, jadi tampil offline. */
const RAKP = 40 /* tebal punggung */,
  RAKC = 148 /* lebar sampul */,
  RAKL = 43 /* jarak antar punggung */,
  RAKPEGAS = 6.5 /* kelembutan gerakan tombol/ketukan: makin kecil makin pelan (6,5 = ±0,9 detik) */;
/* Buku tengah tiap rak diingat agar kembali dari kitab tetap di buku yang sama */
const RAKPOS = {};
let RAKLEBAR = 0;
const RAKWARNA = ['biru', 'cokelat', 'zaitun', 'krem', 'marun', 'hijau'];
const RAKMAULID = {
  diba: 'مولد الديبعي',
  barzanji: 'مولد البرزنجي',
  'syarafil-anam': 'مولد شرف الأنام',
  'simtud-durar': 'سمط الدرر',
  burdah: 'قصيدة البردة',
  adl: 'الضياء اللامع',
  azab: 'مولد العزب',
};
/* [{id, nama, buku:[{judul, arab, ket, oleh, href}]}]; kitab yang belum dikelompokkan masuk rak terakhir */
const rakSemua = () => {
  const sisa = new Map(KITAB_DAFTAR.filter((k) => k.berkas).map((k) => [k.id, k]));
  const buku = (k) => {
    const [ket, oleh = ''] = (k.ket || '').split(' · ');
    return { judul: k.judul, arab: k.arab || '', ket, oleh, href: k.teks ? '#/maulid/' + k.teks : '#/kitab/' + k.id };
  };
  const R = KITAB_RAK.map((r) => ({
    id: r.id,
    nama: r.nama,
    buku: r.isi
      .map((id) => {
        const k = sisa.get(id);
        sisa.delete(id);
        return k && buku(k);
      })
      .filter(Boolean),
  }));
  const m = R.find((r) => r.id == 'maulid');
  if (m)
    MAULID_DAFTAR.filter((x) => x.berkas && !x.majelis).forEach((x) =>
      m.buku.push({
        judul: x.judul,
        arab: RAKMAULID[x.id] || '',
        ket: 'Bacaan maulid, ' + x.bagian + ' bagian',
        oleh: '',
        href: '#/maulid/' + x.id,
      })
    );
  if (sisa.size) R.push({ id: 'lain', nama: 'Lainnya', buku: [...sisa.values()].map(buku) });
  return R.filter((r) => r.buku.length);
};
/* Letak buku untuk posisi p (0 = buku pertama di tengah, 1,5 = di antara buku ke-2 dan ke-3).
   Sudut 0° = punggung menghadap depan, 90° = sampul menghadap depan; x = rusuk punggung-sampul dari tengah rak. */
const rakLetak = (n, p) => {
  const L = [];
  let x = 0;
  for (let i = 0; i < n; i++) {
    const o = Math.max(0, 1 - Math.abs(i - p)),
      s = (o * o * (3 - 2 * o) * Math.PI) / 2,
      a = RAKP * Math.cos(s),
      l = a + RAKC * Math.sin(s);
    L.push({ x: x + a, c: x + l / 2, s: (s * 180) / Math.PI, o });
    x += l + RAKL - RAKP;
  }
  const i = Math.min(n - 1, Math.floor(p)),
    j = Math.min(n - 1, i + 1),
    f = L[i].c + (L[j].c - L[i].c) * (p - i);
  L.forEach((b) => (b.x -= f));
  return L;
};
const rakGaya = (b) => `translateX(${b.x.toFixed(2)}px) rotateY(${(-b.s).toFixed(2)}deg)`;
const rakInfo = (r, i) => {
  const b = r.buku[i];
  return `<small>${i + 1} / ${r.buku.length}</small><b>${esc(b.judul)}</b><p>${esc(b.ket)}${b.oleh ? `<br>${esc(b.oleh)}` : ''}</p>`;
};
const rakHtml = (r) => {
  const n = r.buku.length,
    p = Math.min(RAKPOS[r.id] || 0, n - 1),
    L = rakLetak(n, p);
  return `<section class="pustk" data-rak="${r.id}"><h2>${esc(r.nama)}<small>${n} kitab</small></h2>
<div class="pustk-g" data-noswipe tabindex="0" role="group" aria-label="Rak ${esc(r.nama)}"><div class="pustk-j" style="width:calc(var(--rakw,100%) + ${(n - 1) * RAKL}px)">${r.buku.map((_, i) => `<i style="left:${i * RAKL}px"></i>`).join('')}<div class="pustk-s">${r.buku
    .map(
      (b, i) =>
        `<a class="pustk-b ${RAKWARNA[i % RAKWARNA.length]}" data-noripple draggable="false" data-i="${i}" href="${b.href}" aria-label="${esc(b.judul)}" tabindex="-1" style="transform:${rakGaya(L[i])};--o:${L[i].o.toFixed(3)}"><span class="pustk-p"><span>${esc(b.judul)}</span></span><span class="pustk-c"><span class="pustk-t"><b${(b.arab || b.judul).length > 22 ? ' class="pj"' : ''}>${esc(b.arab || b.judul)}</b><em>${esc(b.judul)}</em>${b.oleh ? `<small>${esc(b.oleh)}</small>` : ''}</span></span></a>`
    )
    .join('')}</div></div></div><div class="pustk-k"></div>
<div class="pustk-i"><button class="pustk-n" data-g="-1" aria-label="Kitab sebelumnya"${p == 0 ? ' disabled' : ''}>${ic('back', 20)}</button><div class="pustk-x" aria-live="polite">${rakInfo(r, p)}</div><button class="pustk-n" data-g="1" aria-label="Kitab berikutnya"${p == n - 1 ? ' disabled' : ''}>${ic('next', 20)}</button></div>
<a class="btn pustk-u" href="${r.buku[p].href}">Buka kitab</a></section>`;
};
function rakPasang(el, r) {
  const g = $('.pustk-g', el),
    B = $$('.pustk-b', el),
    T = $$('.pustk-n', el),
    n = B.length;
  let kini = Math.min(RAKPOS[r.id] || 0, n - 1),
    minta = 0;
  const lebar = () => {
    const w = g.clientWidth;
    if (!w) return;
    RAKLEBAR = w;
    g.style.setProperty('--rakw', w + 'px');
    g.scrollLeft = kini * RAKL;
  };
  const gambar = (q) => {
    const p = Math.max(0, Math.min(n - 1, q)),
      i = Math.round(p);
    rakLetak(n, p).forEach((b, k) => {
      B[k].style.transform = rakGaya(b);
      B[k].style.setProperty('--o', b.o.toFixed(3));
    });
    if (i == kini) return;
    kini = RAKPOS[r.id] = i;
    $('.pustk-x', el).innerHTML = rakInfo(r, i);
    $('.pustk-u', el).setAttribute('href', r.buku[i].href);
    T[0].disabled = i == 0;
    T[1].disabled = i == n - 1;
  };
  /* Pindah lewat tombol, ketukan, papan ketik, atau tetikus dilepas: pegas teredam (mulai pelan, mendarat pelan).
     Buku digambar dari posisi pecahan, bukan dari scrollLeft yang dibulatkan ke piksel, agar putarannya mulus. Ditekan
     lagi di tengah jalan: kecepatannya diteruskan ke tujuan baru. */
  let pos = kini,
    laju = 0,
    tuju = null,
    wkt = 0;
  const henti = () => {
    if (tuju == null) return;
    tuju = null;
    laju = 0;
    g.classList.remove('jalan');
  };
  const langkah = (t) => {
    if (tuju == null || !g.isConnected) return;
    let dt = Math.min(0.05, Math.max(0, (t - wkt) / 1000));
    wkt = t;
    for (; dt > 0; dt -= 0.004) {
      const h = Math.min(dt, 0.004);
      laju += (RAKPEGAS * RAKPEGAS * (tuju - pos) - 2 * RAKPEGAS * laju) * h;
      pos += laju * h;
    }
    const sampai = Math.abs(tuju - pos) < 0.002 && Math.abs(laju) < 0.02;
    if (sampai) pos = tuju;
    gambar(pos);
    g.scrollLeft = pos * RAKL;
    if (sampai) henti();
    else requestAnimationFrame(langkah);
  };
  const ke = (i) => {
    i = Math.max(0, Math.min(n - 1, i));
    if (gerakKurang()) {
      g.scrollLeft = i * RAKL;
      return;
    }
    const baru = tuju == null;
    tuju = i;
    if (!baru) return;
    pos = g.scrollLeft / RAKL;
    laju = 0;
    wkt = performance.now();
    g.classList.add('jalan');
    requestAnimationFrame(langkah);
  };
  const dari = () => (tuju == null ? kini : tuju);
  ['touchstart', 'pointerdown', 'wheel'].forEach((e) => g.addEventListener(e, henti, { passive: true }));
  lebar();
  const ro = new ResizeObserver(() => g.clientWidth != RAKLEBAR && lebar());
  ro.observe(g);
  halBersih(() => ro.disconnect());
  g.addEventListener('scroll', () => {
    if (tuju == null && !minta)
      minta = requestAnimationFrame(() => {
        minta = 0;
        if (tuju == null) gambar(g.scrollLeft / RAKL);
      });
  }, { passive: true });
  T.forEach((t) => (t.onclick = () => ke(dari() + +t.dataset.g)));
  /* Mentok di buku pertama/terakhir: geseran ke arah luar ditahan, kalau tidak Chrome menganggapnya gerakan kembali
     (overscroll-behavior saja tidak mencegahnya) */
  let tx = null,
    ty = 0;
  g.addEventListener(
    'touchstart',
    (e) => {
      tx = e.touches.length == 1 ? e.touches[0].clientX : null;
      ty = e.touches[0].clientY;
    },
    { passive: true }
  );
  g.addEventListener(
    'touchmove',
    (e) => {
      if (tx == null || !e.cancelable) return;
      const x = e.touches[0].clientX - tx,
        y = e.touches[0].clientY - ty;
      if (Math.abs(x) > Math.abs(y) && (x > 0 ? g.scrollLeft < 1 : g.scrollLeft > (n - 1) * RAKL - 1)) e.preventDefault();
    },
    { passive: false }
  );
  /* Tetikus: rak bisa ditarik seperti dengan jari */
  let mx = null,
    ml = 0,
    tarik = false;
  g.addEventListener('pointerdown', (e) => {
    if (e.pointerType != 'mouse' || e.button) return;
    mx = e.clientX;
    ml = g.scrollLeft;
    tarik = false;
  });
  halDengar(window, 'pointermove', (e) => {
    if (mx == null) return;
    if (!tarik && Math.abs(e.clientX - mx) < 5) return;
    tarik = true;
    g.classList.add('tarik');
    g.scrollLeft = ml - (e.clientX - mx);
  });
  halDengar(window, 'pointerup', () => {
    if (mx == null) return;
    mx = null;
    if (!tarik) return;
    ke(Math.round(g.scrollLeft / RAKL));
    g.classList.remove('tarik');
    /* klik yang menyusul lepasnya tetikus masih dianggap tarikan */
    setTimeout(() => (tarik = false), 50);
  });
  g.addEventListener('dragstart', (e) => e.preventDefault());
  /* Punggung diketuk: bukunya maju ke tengah. Sampul diketuk: kitab dibuka. */
  g.addEventListener('click', (e) => {
    const b = e.target.closest('.pustk-b');
    if (!b) return;
    if (tarik || +b.dataset.i != kini) e.preventDefault();
    if (!tarik && +b.dataset.i != kini) ke(+b.dataset.i);
  });
  g.addEventListener('keydown', (e) => {
    const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (d) {
      e.preventDefault();
      ke(dari() + d);
    } else if (e.key == 'Enter') location.hash = r.buku[kini].href;
  });
}
P.perpustakaan = () => {
  const R = rakSemua();
  return {
    html:
      head('Perpustakaan', '#/menu') +
      `<p class="mut pustk-d">Geser deretan kitab, atau ketuk punggungnya untuk melihat sampul.</p><div class="raks"${RAKLEBAR ? ` style="--rakw:${RAKLEBAR}px"` : ''}>${R.map(rakHtml).join('')}</div>`,
    init() {
      $$('#view .pustk').forEach((el, i) => rakPasang(el, R[i]));
    },
  };
};
