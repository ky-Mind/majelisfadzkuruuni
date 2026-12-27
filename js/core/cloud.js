/* js/core/cloud.js - Akun Google dan sinkron cloud (Firebase) */
const FBCFG = {
  apiKey: 'AIzaSyDBSyWkPR0ZBDDaHuHAfSzPJfdmx_H0hmE',
  authDomain: 'fadzkuruuni-88a8b.firebaseapp.com',
  projectId: 'fadzkuruuni-88a8b',
  storageBucket: 'fadzkuruuni-88a8b.firebasestorage.app',
  messagingSenderId: '530459763811',
  appId: '1:530459763811:web:db2a65d6d2e72201544456',
};
/* Di pratinjau dashboard tidak memakai akun/sinkron (agar tidak menimpa pengaturan pratinjau) */
const cloudOn = () => !PRAT && !!(FBCFG.apiKey && FBCFG.projectId);
/* Salinan akun terakhir (fzU) agar aplikasi langsung tampil "sudah masuk" sejak dibuka, online maupun offline, tanpa
   menunggu Firebase dimuat dari internet. Hanya dihapus saat pengguna sendiri keluar / menghapus akun, atau saat Firebase
   (sambil online) memastikan tidak ada sesi lagi. Untuk menulis ke cloud tetap memakai akun Firebase yang asli. */
const fbSalin = (u) => ({
  uid: u.uid,
  email: u.email,
  displayName: u.displayName,
  photoURL: u.photoURL,
  providerData: (u.providerData || []).map((p) => ({ providerId: p.providerId })),
  salinan: 1,
  getIdToken: (f) => {
    const c = window.firebase?.apps?.length && firebase.auth().currentUser;
    return c ? c.getIdToken(f) : Promise.reject(new Error('Belum tersambung ke akun. Periksa koneksi.'));
  },
});
let FBU = null,
  FBD = null,
  cpt = 0;
try {
  const u = JSON.parse(localStorage.fzU || 'null');
  if (u && u.uid) FBU = fbSalin(u);
} catch (e) {}
const fbSimpanU = (u) => {
  try {
    if (u) localStorage.fzU = JSON.stringify(fbSalin(u));
    else localStorage.removeItem('fzU');
  } catch (e) {}
};
/* Keluar atas kehendak pengguna: salinan ikut dihapus walau sedang offline */
window.fbKeluar = () => {
  window.FB_KELUAR = 1;
  fbSimpanU(null);
  FBU = null;
  /* Bila Firebase belum termuat (offline), sesi Firebase dikeluarkan saat nanti termuat */
  if (!window.firebase?.apps?.length)
    try {
      localStorage.fzKeluar = 1;
    } catch (e) {}
};
const SYNC = [
  'bm',
  'tc',
  'hist',
  'nm',
  'qa',
  'theme',
  'fs',
  'fl',
  'fi',
  'tr',
  'lt',
  'tas',
  'tt',
  'rnd',
  'az',
  'loc',
  'pay',
  'ft',
  'full',
  'af',
  'ac',
  'dibuka',
  'foto',
  'jk',
  'wa',
  /* Riwayat bacaan = tanda "terakhir dibaca" (js/pages/quran.js tbTandai) */
  'tbh',
  'tbaca',
  /* Sudah memasang/mengunduh aplikasi (APK, aplikasi komputer, Layar Utama): ajakan pasang tidak muncul lagi di perangkat
     lain dengan akun Google yang sama */
  'apkPunya',
];
const ldjs = (src) =>
  new Promise((o, r) => {
    const e = document.createElement('script');
    e.src = src;
    e.onload = o;
    e.onerror = r;
    document.head.append(e);
  });
async function fbInit() {
  if (!cloudOn() || window.firebase?.apps?.length) return;
  try {
    const b = 'https://www.gstatic.com/firebasejs/10.12.2/';
    await ldjs(b + 'firebase-app-compat.js');
    await ldjs(b + 'firebase-auth-compat.js');
    await ldjs(b + 'firebase-firestore-compat.js');
    firebase.initializeApp(FBCFG);
    FBD = firebase.firestore();
    if (localStorage.fzKeluar) {
      localStorage.removeItem('fzKeluar');
      window.FB_KELUAR = 1;
      await firebase
        .auth()
        .signOut()
        .catch(() => {});
    }
    firebase.auth().onAuthStateChanged((u) => {
      /* Offline, Firebase bisa melapor "tidak ada akun" walau sesinya masih ada: salinan dipertahankan */
      if (!u && FBU && FBU.salinan && !window.FB_KELUAR && !navigator.onLine) return;
      const sama = !!u && !!FBU && FBU.uid == u.uid;
      FBU = u;
      fbSimpanU(u);
      try {
        tataNav();
      } catch (e) {}
      window.tataAuth && tataAuth(u);
      if (u && !S.nm && u.displayName) {
        S.nm = u.displayName.split(' ')[0];
        save();
      }
      /* Halaman tidak digambar ulang bila akunnya sama dengan salinan (sudah tampil benar); unduhan cloud berjalan di
         belakang lalu menggambar ulang sekali bila ada data baru */
      if (!sama && $('#cl')) route();
      dispatchEvent(new Event('fbu'));
      if (u)
        cloudPull().then((baru) => {
          if (baru && $('#cl')) route();
        });
    });
  } catch (e) {}
}
async function cloudPull() {
  try {
    const d = await FBD.collection('users').doc(FBU.uid).get();
    if (d.exists) {
      const r = d.data();
      /* Tanda "sudah punya aplikasi" selalu diambil (tidak bergantung data mana yang lebih baru), agar tidak tertimpa
         perangkat lain yang belum tahu */
      if (r.s && r.s.apkPunya && !S.apkPunya) {
        S.apkPunya = r.s.apkPunya;
        localStorage.fz = JSON.stringify(S);
      }
      if ((r.t || 0) > (S.ct || 0)) {
        SYNC.forEach((k) => {
          if (r.s && r.s[k] !== undefined && r.s[k] !== null) S[k] = r.s[k];
        });
        S.ct = r.t;
        localStorage.fz = JSON.stringify(S);
        theme();
        return true;
      }
    } else cloudSend();
  } catch (e) {
    /* Offline: diam saja, data di perangkat tetap dipakai dan dikirim saat online */
    if (navigator.onLine) toast('Sinkron gagal. Periksa koneksi.');
  }
  return false;
}
const cloudSend = async () => {
  if (!FBU || !FBD) return;
  const s = {};
  SYNC.forEach((k) => (s[k] = S[k] ?? null));
  const t = Date.now();
  S.ct = t;
  localStorage.fz = JSON.stringify(S);
  try {
    await FBD.collection('users').doc(FBU.uid).set({ s, t });
  } catch (e) {}
};
window.cloudPush = () => {
  if (!FBU) return;
  clearTimeout(cpt);
  cpt = setTimeout(cloudSend, 2500);
};
cloudOn() && fbInit();
/* Kembali online: muat Firebase bila tadi gagal karena offline */
addEventListener('online', () => cloudOn() && !window.firebase?.apps?.length && fbInit());
