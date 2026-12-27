/* data/yang-baru.js - Ringkasan "Yang baru" per versi web (ditampilkan sekali setelah pembaruan, lihat yangBaruCek).
   Tambahkan entri baru di atas setiap kali VER dinaikkan untuk perubahan yang terasa oleh pengguna. Sejak 2.9.85 isinya
   dijelaskan per poin (bukan sekadar "Update"); perubahan yang hanya di dashboard admin tidak dicantumkan. */
const YANG_BARU = {
  '3.6.1': ['Nomor WhatsApp bisa ditambahkan di Pengaturan › Akun & Profil (tidak wajib), lalu ikuti saluran WhatsApp Majelis Fadzkuruuni'],
  '3.6.0': [
    'Fadz AI kini langsung tahu isi terbaru aplikasi: versi, pembaruan, semua menu, kitab, dan setiap bait maulid & sholawat',
    'Ruang chat Fadz AI dan pesan Kelas online lebih mulus: gelembung bergerak halus, ada jam pesan, ketuk pesan untuk Salin, Edit, atau Dengarkan',
    'Kitab Amaliyah versi gambar dan PDF-nya diperbarui, sama dengan bacaan di aplikasi',
    "Tulisan Arab Amaliyah dan Maulid Adl-Dliya'ul Lami' dibetulkan mengikuti cetakan Majelis",
    'Kolom Cari di Beranda kini mencari seluruh isi aplikasi: teks Arab (tanpa harakat pun bisa), latin, dan terjemah, termasuk ayat Al-Qur\'an, bait maulid, doa, dan hadis',
    'Cari di Pengaturan sampai ke tiap pilihan, lengkap dengan letaknya, lalu pilihannya disorot',
    'Pesan suara di Fadz AI tampil sebagai gelombang suara yang bisa diputar ulang, lengkap dengan teksnya',
    'Video layar penuh: tombol Landscape berubah jadi Potret setelah ditekan, dan kini berputar di semua HP; tombol layar penuh berubah jadi tombol keluar',
    "Kata Mutiara: ditambah lebih dari seratus mahfuzhat (Arab, latin, dan arti) per tema, dan bisa dibagikan sebagai kartu bergambar seperti ayat Al-Qur'an",
    'Pindah pilihan di kalkulator zakat, Kata Mutiara, dan tab: judul diam, hanya isinya bergeser, tidak saling menimpa',
    'Kalkulator waris: berganti Tidak ada, Suami, atau Istri kini bergeser halus, tidak menghentak',
    'Foto profil yang dipasang mulai versi ini tersimpan tajam; Kebijakan Privasi ikut diperbarui',
    'Semua tombol bergerak lembut saat ditekan',
  ],
  '3.5.6': ["Perbaikan tulisan Arab di Mahallul Qiyam: warfa' (Amaliyah dan Maulid Adl-Dliya'ul Lami')"],
  '3.5.5': ['Mahallul Qiyam di Amaliyah: hiasan pemisah ditambah sebelum Wakfina kullal-balaya'],
  '3.5.4': ["Mahallul Qiyam di Amaliyah: Marhaban ya Nura 'Aini kini dibaca sekali, sebelum Wa bikar-Rahmana nas'al"],
  '3.5.3': [
    "Mahallul Qiyam di Amaliyah: ditambah Thala'al Badru, dan Marhaban ya Nura 'Aini dibaca sebelum Wa bikar-Rahmana nas'al",
    'Sholawat baru In Qila Zurtum: ada di daftar Sholawat Fadzkuruuni dan setelah Doa di Amaliyah',
    'Hiasan pemisah saat nada berubah di Mahallul Qiyam, di mode Kartu dan Mushaf',
    "Perbaikan tulisan Arab di Amaliyah dan Maulid Adl-Dliya'ul Lami'",
  ],
  '3.5.2': [
    'Pindah halaman, tab, bacaan, dan menu bawah lewat klik kini selembut rak Perpustakaan: mulai pelan, mendarat pelan',
    'Video rekaman kelas dan tutorial: di layar penuh ada tombol Landscape untuk menonton mendatar',
    'Halaman Kebijakan Privasi dan Penghapusan Data kini setampilan dengan Pengaturan',
  ],
  '3.5.1': [
    'Rak Perpustakaan lebih lembut: saat digeser dengan jari atau kursor, kitab berputar pelan seperti saat memakai tombol',
  ],
  '3.5.0': [
    "Dua kitab baru di Kitab › Umum dan Perpustakaan: Lubabul Hadits (Imam As-Suyuthi, 40 bab) dan Al-Muqaddimah Al-Hadhramiyyah (fikih ibadah Syafi'i)",
    'Keduanya bisa dibaca tanpa internet, disimpan sebagai PDF, dipakai di Kelas online, dan dicari babnya dari Beranda',
  ],
  '3.4.0': [
    'Halaman baru Perpustakaan (Semua Menu › Belajar): semua kitab di rak per kategori. Geser deretannya, kitab di tengah berputar menampilkan sampul, ketuk untuk membuka',
    "Enam kitab baru di Kitab › Umum: Fathul Mu'in, Nihayatuz Zain, Matan Taqrib, Al-Ajurrumiyyah, Nazham Al-Imrithi, dan Mukhtashar Jiddan",
    'Keenamnya bisa dibaca tanpa internet, disimpan sebagai PDF, dipakai di Kelas online, dan dicari babnya dari Beranda',
  ],
  '3.3.0': [
    "Empat kitab baru di Kitab › Umum: Ihya' Ulumiddin (40 kitab lengkap), Bidayatul Hidayah, Alfiyah Ibnu Malik (1.002 bait), dan Syarah Ibnu Aqil",
    'Keempatnya bisa dibaca tanpa internet, disimpan sebagai PDF, dipakai di Kelas online, dan dicari babnya dari Beranda',
  ],
  '3.2.4': [
    'Geser di halaman bacaan (Maulid, sholawat, doa bersambung, Asmaul Husna) tidak lagi berkedip: hanya isi bacaan yang bergeser mengikuti jari, judul dan tombol bawah tetap diam',
    'Tombol Sebelumnya/Berikutnya dan geser memakai gerakan yang sama; di bagian pertama/terakhir isi memantul sedikit sebagai tanda mentok',
    'Pindah tab (mis. Tahlil/Yasin) lebih ringan, isinya tidak lagi dipasang ulang berkali-kali',
  ],
  '3.2.3': [
    'Efek sentuhan diperbaiki: riak kini tepat di tombol, baris, atau ikon yang ditekan di semua Ukuran tampilan (sebelumnya kotak abu-abu bisa meleset ke kiri atau ke baris di atasnya)',
    'Ikon menu memakai riak berbentuk lingkaran pas di bulatan ikon; tombol tidak lagi mengecil atau berubah warna saat ditekan',
  ],
  '3.2.2': [
    'Pindah halaman semulus WhatsApp: halaman baru bergeser masuk dari kanan sementara halaman lama bergeser ke kiri dan meredup, tanpa layar putih; kembali kebalikannya',
    'Menu bawah tidak lagi hilang mendadak: ikut tertutup bersama halaman lama, dan berpindah menu terasa langsung',
    'Efek sentuhan (riak) di baris, kartu, ikon, dan tombol; tab dalam halaman bergeser bersamaan; dialog membuka dan menutup dengan halus',
  ],
  '3.2.1': [
    'Amaliyah: setelah An-Nabi Ya Man Hadhar langsung ke halaman pilih sholawat, lalu Doa (Qad Kafani, Ma fil Wujud, Ya Ayyuhan Nabi, Ya Makkah, Hama Qalbi, dan Khobbiri tidak lagi berurutan di Amaliyah; sholawatnya tetap bisa dipilih di halaman jeda)',
  ],
  '3.2.0': [
    'Amaliyah: koreksi teks (Inna Fatahna ditambah ayat Al-Ahzab 56, a‘dhim, wa yunâdûna, faghfir lî dzunûbî, Ya Makkah) dan jeda sholawat setelah Bagian IV dihapus, langsung ke Mahallul Qiyam',
    'Sholawat Fadzkuruuni: Qad Kafani (Allâhu Allâh) ditambahkan',
    'Posisi baca diingat: mengubah pengaturan atau geser ke halaman sebelah lalu kembali tidak mengulang dari atas',
    'Tombol Sebelumnya/Berikutnya dan Ganti sholawat/Lanjut selalu di bawah layar dengan ukuran setara',
    'Tetap masuk akun walau dibuka offline; tidak lagi tiba-tiba muncul "Masuk dengan Google"',
    'Simpan ke perangkat: PDF maulid dibuat ulang persis sama dengan isi aplikasi, tombol Tersimpan/Ke perangkat/Hapus rapi sejajar',
    'Kelas online: kitab jamaah selalu mengikuti halaman pengajar, ada titik penunjuk pengajar (bisa dimatikan), kecuali pengajar memilih kitab bebas',
    'Tasbih melayang bisa langsung dimunculkan dari bacaan Tasbih, tahmid, takbir; pilihan bacaan tasbih tidak meluber lagi',
    'Kitab: pilihan Geser/Gulir hanya aktif di mode layar penuh',
    'Kolom Rp di kalkulator zakat terbingkai utuh saat diisi',
    'Sentuhan lebih halus: tombol seolah masuk ke dalam saat disentuh lalu memantul keluar, dan halaman yang dibuka masuk lembut (memudar dan naik sedikit) tanpa hentakan',
    'Tampilan di berbagai HP Android: tidak ada lagi celah kosong di bawah menu',
  ],
  '3.1.3': [
    'Beranda: kartu Amaliyah Majelis Fadzkuruuni ada di urutan paling depan',
    'Beranda: kartu geser di HP tidak lagi menempel ke pinggir layar',
  ],
  '3.1.2': [
    "Al-Qur'an mode Kartu & kartu ayat: alif kecil di 1.268 ayat (misalnya ash-shirath di Al-Fatihah) kini tampil benar, tidak lagi berupa bulatan emas",
  ],
  '3.1.1': [
    'Bagikan ayat › Gambar: pilihan latar langsung muncul semua (tidak lagi satu per satu)',
    'Kartu ayat bisa dibuat tanpa internet: semua latar ikut tersimpan di perangkat',
    "Unduh otomatis saat Wi-Fi: Al-Qur'an, kitab, dan maulid diunduh sendiri setiap tersambung Wi-Fi, tidak memakai data seluler (Pengaturan › Offline & Data)",
  ],
  '3.1.0': [
    'Bagikan ayat: pilih Gambar atau Teks. Gambar membuat kartu ayat dengan 30 pilihan latar (foto masjid, kubah, bunga, alam, dan Pondok Fadzkuruuni)',
    'Kartu ayat bisa diatur: Arab, warna tajwid, Latin, terjemahan, lencana Majelis Fadzkuruuni, dan ukuran teks; lalu simpan ke galeri atau bagikan ke WhatsApp, status, Instagram',
  ],
  '3.0.2': [
    'Al-Qur\'an: Riwayat dan "Terakhir dibaca" hanya berubah saat kamu menekan "Tandai sebagai terakhir dibaca", tidak lagi teracak karena membuka surah lain',
    'Pengaturan › Offline & Data › Data: daftar riwayat bacaan lengkap, bisa dihapus satu per satu atau semuanya',
    "Tajwid: nama hukum mad diperbaiki. Oranye = mad 'aridh lissukun / mad lin (saat berhenti), merah = mad wajib muttashil atau mad jaiz munfashil (4–5 harakat); warnanya sesuai mushaf tajwid",
    'Pengaturan baca: di mode Mushaf ukuran huruf memakai "Ukuran huruf mushaf", di mode Kartu memakai slider Arab (yang tidak berlaku diredupkan)',
    'Mode gelap: tombol dan lembar "Hukum tajwid & warnanya" kini jelas terbaca',
  ],
  '3.0.1': [
    'Sholawat › Fadzkuruuni: tambah Ya Ayyuhan Nabi, Ya Makkah, dan Khobbiri (juga bisa dipilih di halaman jeda Amaliyah)',
  ],
  '3.0.0': [
    'Hadits Nabi › Hadis bertema: 2.700+ hadis pilihan per tema (Akidah, Fikih, Keutamaan & Adab, dll.) dengan derajat, takhrij, teks Arab, terjemah, dan pelajaran hadis (sumber: HadeethEnc.com)',
    'Amaliyah Majelis Fadzkuruuni: tambah sholawat Ya Ayyuhan Nabi, Ya Makkah, Hama Qalbi, dan Khobbiri sebelum Doa',
  ],
  '2.9.99': [
    'Kitab kuning bisa diunduh lagi untuk dibaca offline (sebelumnya selalu "Gagal mengunduh" walau internet lancar)',
    'Video tutorial bisa diputar lagi',
  ],
  '2.9.98': [
    'Fadz AI: daftar saran pertanyaan di halaman pembuka dihapus, langsung tulis atau ucapkan pertanyaanmu',
    'Jendela "Izinkan mode offline?" tidak muncul lagi; mode offline tetap bisa dinyalakan di Pengaturan › Offline & Data',
    'Ajakan pasang aplikasi tidak muncul lagi setelah aplikasinya diunduh atau dipasang, juga di perangkat lain yang masuk dengan akun Google yang sama',
  ],
  '2.9.97': [
    'Pasang aplikasi sesuai perangkatmu: di Windows, Linux, macOS, dan ChromeOS (Chrome/Edge) ketuk "Pasang untuk …" agar Fadzkuruuni terbuka di jendela sendiri dengan ikon di menu aplikasi dan pembaruan otomatis',
    'iPhone/iPad dan Mac Safari: ada langkah memasang ke Layar Utama atau Dock; Android tetap unduh APK',
  ],
  '2.9.96': [
    'Kartu waktu salat: sampai 20 menit setelah azan tertulis "Azan Asar · 5 menit yang lalu", sesudahnya "Menuju azan Isya · 1 jam 14 menit lagi"',
    'Mushaf: ukuran huruf bisa dikecilkan (Pengaturan baca › Ukuran huruf mushaf: Pas, 90%, 80%, 70%)',
    'Mushaf: halaman tidak bisa tergulir naik-turun lagi, dan nomor halaman lebih besar',
    'Fadz AI: saran pertanyaan tidak lagi berpindah susunan saat halaman digeser',
    'Geser halaman di tema terang: tidak ada lagi bayangan hitam di tepi dan pojok bawah halaman',
    'Di komputer: jendela "Fadzkuruuni diperbarui" bisa ditutup dengan tombol Enter atau Esc',
  ],
  '2.9.95': [
    'Mushaf di aplikasi HP: huruf kini pas selebar layar di semua Ukuran tampilan (kecil, sedang, besar), tidak terpotong di kiri-kanan',
    'Mushaf: halaman memenuhi layar sampai bawah, dan geser halaman mengikuti jari dengan pas',
  ],
  '2.9.94': [
    'Mushaf di HP: ukuran huruf kini pas selebar layar, baris tidak lagi meluber atau terpotong di kiri-kanan',
    'Kartu bertajwid: harakat berwarna tidak lagi terlepas dari hurufnya (lingkaran putus-putus dan teks bertabrakan hilang)',
    'Mode Mushaf: tulisan "Geser ke samping untuk pindah surah" tidak lagi muncul di bawah halaman',
  ],
  '2.9.93': [
    "Al-Qur'an mode Mushaf kini per halaman seperti Mushaf Madinah: 15 baris, 604 halaman, digeser ke kanan untuk halaman berikutnya",
    'Tajwid berwarna di mode Mushaf dan Kartu; ketuk huruf berwarna di Kartu untuk penjelasan hukumnya, atau ketuk kata di Mushaf',
    'Pengaturan baca › Hukum tajwid & warnanya: penjelasan, contoh ayat, dan nyala/mati per hukum',
    'Pindah Kartu ↔ Mushaf tetap di ayat yang sama',
    'Murottal: ayat yang dibaca disorot di halaman mushaf dan halaman membalik sendiri',
    'Putar dengan pengulangan: dari–sampai ayat, ulangi tiap ayat, ulangi seluruhnya, dan kecepatan',
    'Mushaf & tajwid bisa diunduh untuk dibaca tanpa internet (Pengaturan › Offline & Data)',
  ],
  '2.9.91': ['Menu bawah tidak lagi hilang di Beranda setelah kembali dari Semua Menu'],
  '2.9.90': [
    'Pindah halaman lebih cepat: halaman baru langsung tampil dengan geser pendek, tanpa layar putih atau memudar seperti dimuat ulang',
    'Ketukan tidak lagi terabaikan saat berpindah halaman',
    'Geser kembali di tema terang: halaman di belakang tidak lagi abu-abu dan geseran lebih ringan di HP',
    'Layar pembuka aplikasi lebih singkat',
  ],
  '2.9.89': [
    'Geser halaman dikembalikan seperti sebelumnya (perubahan geser di 2.9.88 dibatalkan)',
    'Fadz AI: kartu sambutan tidak lagi melompat saat halaman dibuka atau selesai digeser',
    'Fadz AI: saran pertanyaan tidak ikut terkirim saat jari sedang menggeser halaman',
  ],
  '2.9.88': [
    'Kata-kata di Beranda tidak berganti tiba-tiba saat kembali ke Beranda',
    'Fadz AI: kartu sambutan tetap di tempatnya, tidak bergeser saat kolom tanya diketuk',
  ],
  '2.9.87': [
    'Tasbih: tampilan baru "Ringankan beban": tiap dzikir menggugurkan satu beban, badan makin tegak, lalu beban ditaruh saat target tercapai',
    'Tasbih: suara tiap ketukan (bisa dimatikan di Pengaturan tasbih)',
    'Tasbih: tiap ketukan memunculkan bacaan dzikir (Arab + latin); bawaannya Subhanallah, Alhamdulillah, Allahu Akbar bergantian per putaran, bisa dipilih di Pengaturan tasbih',
  ],
  '2.9.86': ['Email kontak resmi baru: info@majelisfadzkuruuni.web.id'],
  '2.9.85': [
    'Alamat situs baru: majelisfadzkuruuni.web.id',
    'Aplikasi Android memakai alamat baru; pengaturan, penanda, riwayat, dan status masuk akun dipindah otomatis',
    "Kitab & Al-Qur'an offline diunduh ulang otomatis saat tersambung Wi-Fi",
    'Foto profil yang tidak pantas akan diberi peringatan agar diganti',
  ],
  '2.9.84': ['Update'],
  '2.9.83': ['Update'],
  '2.9.82': ['Update'],
  '2.9.81': ['Update'],
  '2.9.80': ['Update'],
  '2.9.79': ['Update'],
  '2.9.78': ['Update'],
  '2.9.77': ['Update'],
  '2.9.76': ['Update'],
  '2.9.75': ['Update'],
  '2.9.74': ['Update'],
  '2.9.73': ['Update'],
  '2.9.72': ['Update'],
  '2.9.71': ['Update'],
  '2.9.70': ['Update'],
  '2.9.66': [
    'Geser halaman beruntun dengan cepat (mis. Fadz AI → Kelas online) tidak lagi memperlihatkan halaman sebelumnya sekejap sebelum halaman tujuan tampil',
  ],
  '2.9.65': [
    'Geser halaman lebih jelas dan mulus di HP: halaman yang datang punya garis & bayangan di tepinya, halaman yang pergi sedikit meredup, jadi dua halaman tidak lagi terlihat menyatu',
    'Deretan kartu dan tombol yang bisa digeser (mis. kartu di Beranda, tombol di kartu Kelas online) digulir dulu sampai ujung, lalu geseran berikutnya pindah halaman',
    'Pil "Berbagi layar" saat kelas online bisa digeser ke mana saja agar tidak menutupi isi',
  ],
  '2.9.64': [
    'Ajakan unduh aplikasi (web) dan tawaran pembaruan (aplikasi Android) hanya bisa ditutup lewat tombolnya: Nanti saja atau Unduh/Perbarui',
    'Geser halaman lebih mulus: halaman yang digeser sama persis dengan halaman aslinya saat bertukar, termasuk di Maulid, jeda sholawat, dan mode Mushaf',
    'Menu bawah langsung menandai halaman tujuan begitu jari dilepas',
  ],
  '2.9.63': [
    'Video tutorial dan rekaman kelas punya pemutar baru: bilah waktu yang bisa digeser, mundur/maju 10 detik, kecepatan 0,75×–2×, dan layar penuh',
    'Rekaman kelas (YouTube, Google Drive, atau berkas video) diputar langsung di aplikasi dan bisa dipercepat atau digeser',
    'Semua video tutorial dibuat ulang: tulisan langkah tidak lagi menabrak bingkai HP, dan kotak penanda tombol lebih jelas',
    'Di web, ajakan unduh aplikasi Android muncul setiap kali situs dibuka',
    'Di aplikasi Android, tawaran pembaruan muncul setiap kali aplikasi dibuka selama versinya masih lama',
  ],
  '2.9.62': [
    "Maulid: tombol kembali langsung keluar dari bacaan (seperti Al-Qur'an), tidak lagi mundur bagian demi bagian dan jeda sholawat",
    'Menu bawah tidak lagi hilang setelah menggeser halaman berkali-kali dengan cepat',
    'Halaman yang tidak punya halaman sebelah tidak bergeser sedikit pun saat digeser',
    'Pengaturan adzan dirapikan: Pengaturan › Waktu Salat & Notifikasi dan tombol Pengaturan adzan di Jadwal salat kini panel yang sama dan saling sinkron (tiap waktu: Adzan, Beduk, Alarm, Bunyi, Senyap, Mati)',
    'Lokasi otomatis: lokasi mengikuti GPS begitu aplikasi dibuka dan saat berpindah tempat; jadwal salat, kiblat, dan alarm adzan langsung ikut',
    'Ukuran tampilan bawaan disesuaikan dengan layar HP sejak pertama dipasang; mengganti ukuran tidak lagi membuat tulisan melompat atau tersendat',
    'Kebijakan Privasi dan Penghapusan Data tidak bisa disalin',
  ],
  '2.9.61': [
    'Murottal bisa diputar terus lintas surah: ketuk ayat › "Putar terus sampai surah…", lalu pilih sampai surah berikutnya, akhir juz, akhir Al-Qur\'an, atau surah pilihan',
    'Murottal tetap berbunyi saat pindah halaman, layar mati, atau aplikasi ditutup ke latar (seperti aplikasi musik), dengan kapsul pemutar di semua halaman',
    'Aplikasi Android 2.6.25: notifikasi media murottal dengan tombol sebelumnya, jeda/putar, berikutnya, dan hentikan (juga di layar kunci dan headset Bluetooth)',
    'Fadz AI: menekan tombol mikrofon langsung menghentikan suara AI yang sedang membaca, dan ada petunjuk tahan / geser ke atas untuk merekam lebih lama',
    'Video tutorial bisa digeser bebas tanpa mengulang dari awal, ada tombol mundur/maju 10 detik dan kecepatan 0,75×–2×',
    'Kecepatan murottal bisa diatur dari kapsul pemutar (1×, 1,25×, 1,5×, 0,75×)',
    'Rekaman kelas kini ikut merekam halaman kitab yang ditampilkan pengajar (di sisi kanan video); kitab pribadi jamaah tidak ikut',
    "Video tutorial Al-Qur'an diperbarui",
    'Moto di layar pembuka diperbaiki: "Berfikir untuk berdzikir, bertadabur untuk bersyukur."',
  ],
  '2.9.60': [
    'Kelas online layar penuh ala Google Meet: tombol di bawah video untuk angkat tangan / mikrofon, kamera, bagikan layar, pesan, kitab, peserta, dan keluar',
    'Pesan kelas bisa dibuka di samping video tanpa keluar dari layar penuh',
    'Garis pembatas antara video dan kitab bisa digeser (jari atau tetikus) untuk mengatur ukurannya; ketuk dua kali untuk ukuran semula',
    'Saat berbagi layar, kamera tetap tampil sebagai gambar kecil di pojok',
    'Tombol pintas keyboard di komputer: M mikrofon, H angkat tangan, V kamera, S bagikan layar, C pesan, K kitab, P peserta, F layar penuh, [ ] ukuran kitab, ← → balik halaman, ? daftar tombol',
    'Video tutorial baru: Cara memperbarui aplikasi (HP). Tutorial kelas online ikut diperbarui',
    'Fadz AI kini paham seluruh fitur & cara memakai aplikasi, dan langsung menunjuk isinya: tanya "surat ke-52 apa?", "QS 36:9", "juz 30", "hadis Bukhari nomor 5", "Asmaul Husna ke-7", "Fathul Qarib halaman 12", atau "cara ganti tema", lalu ketuk tombol di bawah jawaban untuk membukanya',
  ],
  '2.9.59': [
    'Kelas online: pengajar bisa menentukan kitab yang dikaji (saat membuat kelas atau lewat tombol Atur kitab). Jamaah yang menekan tombol Kitab langsung dibukakan kitab itu, tanpa mencari',
    'Tombol Kitab kini berlabel dan berwarna, ada petunjuk "Kitab ada di sini", dan ajakan "Kitab kelas ini" di bawah video',
    'Panel kitab bisa dikecilkan (tinggal judul & halaman) tanpa ditutup; di layar penuh jadi kartu kecil di pojok',
    'Jamaah tetap bisa membaca kitab lain sendiri, lalu kembali ke kitab kelas kapan saja',
    'Saat masuk kelas baru ada ajakan menonton video tutorial "Cara ikut kelas online" (bisa dimatikan di Pengaturan › Notifikasi kelas online)',
    'Aplikasi Android 2.6.24: layar pembuka langsung tampil tanpa layar hitam, dan bilah atas/bawah mengikuti tema (tidak putih lagi)',
  ],
  '2.9.58': [
    'Layar pembuka berslogan "Berfikir untuk berdzikir, bertadabur untuk bersyukur." kini tampil saat aplikasi dimuat, menggantikan layar gelap kosong',
  ],
  '2.9.57': [
    'Kelas online: halaman kitab dan video/layar yang dibagikan bisa diperbesar dengan mencubit dua jari, digeser saat diperbesar, dan ketuk dua kali untuk memperbesar atau kembali normal',
  ],
  '2.9.56': [
    'Kitab di kelas online kini mengikuti pengajar: halaman yang dibuka pengajar otomatis tampil di layar jamaah',
    'Jamaah boleh membalik sendiri (berhenti mengikuti), lalu ketuk Ikuti pengajar untuk kembali ke halaman pengajar',
  ],
  '2.9.55': [
    'Kelas online ala Google Meet: tombol layar penuh kini memperbesar seluruh kelas, dengan video pengajar, deretan wajah peserta di bawah (bisa disembunyikan), dan kitab di samping',
    'Tombol Kitab di pojok video: pilih kitab, balik halaman dengan tombol atau geser, dan pilihan terakhir diingat',
    'Aplikasi Android 2.6.21: layar pembuka dengan slogan "Berfikir untuk berdzikir, bertadabur untuk bersyukur."',
  ],
  '2.9.54': [
    'Kelas online: saat berbagi layar ada tombol merah Berhenti di pil "Berbagi layar", dan pil itu langsung hilang setelah berbagi layar dihentikan (termasuk dari notifikasi)',
    'Aplikasi Android 2.6.20: berbagi layar tidak lagi terputus saat pengajar pindah ke aplikasi lain',
  ],
  '2.9.52': [
    'Sholawat Ya Imamar Rusli Ya Sanadi diperbarui sesuai naskah Majelis (10 bait: Qasaman bin najmi, Sayyidus sadat min Mudhar, Qamarun thabat sariratuh, dan seterusnya)',
    'Kelas online: bila gagal masuk kelas, kini tampil rincian penyebabnya agar mudah dilaporkan',
  ],
  '2.9.51': [
    'Ikon di dalam lingkaran berwarna (Ratib, Maulid, Sholawat, Kitab, dan lainnya) kini tampil putih dan jelas, tidak lagi abu-abu gelap',
  ],
  '2.9.50': [
    'Sholawat Fadzkuruuni kini berisi 3 qasidah (Arab, Latin, terjemah): Ya Imamar Rusli Ya Sanadi, Ya Rabbi Antal Hadi, dan Birasulillah wal Badawi',
    'Ketiganya juga muncul di halaman Sholawat antar bagian Amaliyah',
  ],
  '2.9.49': [
    'Halaman Sholawat di Amaliyah tampil baru: penanda langkah (Bagian I → Sholawat → Bagian II), pilihan sholawat berbentuk kartu, dan tombol Lanjut yang selalu terlihat di bawah',
    'Geser kiri-kanan antara bagian maulid dan halaman Sholawat kini mulus',
  ],
  '2.9.48': [
    'Amaliyah: setelah Bagian I, II, III, dan IV ada halaman Sholawat. Pilih sholawat yang dibaca, lalu tekan Lanjut ke bagian berikutnya (sementara memakai daftar Sholawat Umum)',
  ],
  '2.9.47': [
    'Maulid › Fadzkuruuni: Qasidah Ma fil Wujud dan Amaliyah Majelis Fadzkuruuni kini berupa teks per bait (Arab, Latin, terjemah) seperti maulid Umum, bisa diperbesar hurufnya dan disimpan offline',
    "Amaliyah lengkap: Ya Rabbi Shalli, Inna Fatahna, Maulid Adh-Dhiya'ul Lami' bagian I–IV, Mahallul Qiyam, An-Nabi Ya Man Hadhar, Qad Kafani, Ma fil Wujud, dan Doa",
  ],
  '2.9.46': [
    'Kelas online: kamera dan suara pengajar kini tetap tersambung dari jauh dan di jaringan seluler (video tidak lagi berhenti setelah HP pindah aplikasi atau layar mati)',
    'Kelas online: bila sinyal putus sebentar, kelas menyambung ulang otomatis; ada juga tombol Sambungkan lagi',
  ],
  '2.9.45': [
    'Al-Hawi kini lengkap sampai Juz 3, dengan keterangan karya Abuya Mahbubillah, pimpinan Ponpes Fadzkuruuni',
    'Kitab Karya Pondok baru: Ikhtisar Ilmu Faraidh',
    "Maulid: Amaliyah Majelis Fadzkuruuni (Adh-Dhiya'ul Lami', Ma fil Wujud, Mahallul Qiyam); Ratib Al-Haddad memakai edisi terbaru",
    "Kitab Umum baru: Al-Arba'in An-Nawawiyah, Mutammimah Al-Ajurumiyah, Kasyful Muruthiyyah, Ad-Durus An-Nahwiyyah, Syarh Qathrun Nada, Kasyifatus Saja, Syarh Al-Yaqut An-Nafis, dan Asy-Syifa",
  ],
  '2.9.44': [
    'Video tutorial widget kini memakai rekaman layar HP Android asli: memasang widget Jadwal Salat lengkap dari Subuh sampai Isya, termasuk Duha',
  ],
  '2.9.43': [
    'Perbaikan: widget layar utama langsung terisi jadwal saat aplikasi dibuka (sebelumnya baru terisi setelah keluar-masuk aplikasi)',
  ],
  '2.9.42': [
    'Kotak Duha di Beranda dan widget kini tampil sama jelasnya dengan waktu salat lain',
    'Video tutorial widget khusus untuk HP (tidak tampil di pilihan Desktop, karena widget hanya ada di Android)',
  ],
  '2.9.41': [
    'Widget Jadwal Salat di layar utama HP kini menampilkan waktu Duha (perbarui aplikasi Android ke 2.6.17)',
    'Video tutorial baru: memasang widget di layar utama HP',
  ],
  '2.9.40': [
    'Notifikasi singkat (mis. "Subuh: suara adzan…") dan pemberitahuan kelas kini selalu tampil di depan, tidak tertutup lembar atau latar buram',
    'Lembar Pengingat: pilihan aktif ditandai latar lembut dan centang di samping namanya',
  ],
  '2.9.39': [
    'Lembar Pengingat waktu salat: tombol Coba ada di semua pilihan bersuara (termasuk Adzan dan pilihan yang sedang aktif), dan memilih tidak lagi membuat lembar dimuat ulang',
  ],
  '2.9.38': [
    'Pengaturan › Notifikasi per waktu kini lengkap dan urut: Subuh, Terbit, Duha, Zuhur, Asar, Magrib, Isya (Terbit bisa dinyalakan/dimatikan dan dicoba)',
  ],
  '2.9.37': [
    'Waktu Duha tampil di Beranda (sebaris dengan waktu salat) dan di Jadwal salat, lengkap dengan notifikasi saat masuk waktunya',
    'Jadwal salat › Suara adzan: pilih suara adzan Zuhur–Isya & Subuh, coba dengar, rekaman sendiri, dan pengingat sebelum waktu langsung dari halaman jadwal',
  ],
  '2.9.36': [
    'Tasbih melayang kini digeser mulus dan tetap tepat di bawah jempol, di semua ukuran',
    'Jam & jadwal salat di Beranda tidak lagi digambar ulang tiap detik (lebih hemat dan tidak berkedip)',
  ],
  '2.9.34': [
    'Di layar lebar (tablet, laptop), bilah atas halaman baca kini mentok ke tepi kiri-kanan dan batang gulir ada di tepi layar; isi tetap di tengah',
  ],
  '2.9.33': [
    "Al-Qur'an lebih bersih: bilah pemutar dan tombol surah dihapus. Putar audio lewat ketuk ayat; selama berbunyi muncul kapsul kecil untuk jeda/hentikan. Unduh audio surah ada di Pengaturan Al-Qur'an",
    "Pengaturan Al-Qur'an memburamkan latar dengan sama di mode Kartu dan Mushaf",
    'Kelas online: bisa ganti kamera depan atau belakang',
    'Notifikasi kelas punya pilihan suara: bawaan HP, bel, lonceng, getar saja, atau suara sendiri (berkas dari HP atau rekam)',
    'Baris sumber di akhir bacaan diganti himbauan kecil untuk melapor bila ada kesalahan teks',
  ],
  '2.9.32': [
    'Semua video tutorial (Pengaturan › Tentang & Bantuan › Video tutorial) kini bersuara: tiap langkah dibacakan, versi HP dan desktop',
  ],
  '2.9.31': [],
  '2.9.30': [
    'Pembaruan aplikasi Android bisa langsung diunduh & dipasang dari dalam aplikasi (mulai versi 2.6.7), lengkap dengan persentase unduhan',
    'Notifikasi "Pembaruan Fadzkuruuni tersedia" muncul di HP; diketuk langsung membuka layar pembaruan',
    'Lembar "Fadzkuruuni diperbarui" juga menawarkan versi aplikasi Android terbaru',
  ],
  '2.9.29': [
    'Perbaikan: rekaman kelas di aplikasi Android tersimpan utuh (sebelumnya berkas MP4 kosong / tidak bisa diputar)',
  ],
  '2.9.28': [
    'Pengaturan › Waktu Salat & Notifikasi: bagian baru "Notifikasi kelas online" (jadwal baru, kelas dimulai, pengingat, senyap saat adzan, tes notifikasi)',
    'Perbaikan pengiriman notifikasi kelas ke aplikasi Android',
  ],
  '2.9.27': [
    "Geser antarhalaman lebih lancar: geser beruntun langsung direspons, halaman Al-Qur'an lebih ringan",
    'Beranda di komputer: kartu Ratib, Aqidatul Awam, dll. bisa digeser dengan tombol panah atau diseret tetikus',
  ],
  '2.9.26': [
    'Aplikasi Android 2.6.4: notifikasi kelas online muncul seketika saat jadwal dibuat atau kelas dimulai, walau aplikasi ditutup',
  ],
  '2.9.25': [
    'Kitab, Maulid, Wirid & Sholawat: tombol perbesar, layar penuh, dan pengaturan bacaan berfungsi lagi',
    "Al-Qur'an: geser antarhalaman lebih halus, cepat maupun pelan, dan bisa digeser dari bagian kosong di bawah ayat",
    "Al-Qur'an: pemutar audio tetap di tempatnya saat halaman digulir",
    'Kelas online: video layar penuh di tengah dan mendatar; video kelas live punya tombol layar penuh',
    'Tombol Coba suara adzan berubah menjadi Hentikan selama diputar',
    'Kelas online: notifikasi jadwal & kelas dimulai muncul walau situs ditutup (peramban)',
    'Kebijakan Privasi & Penghapusan Data: teks dirapikan, tautannya kini juga muncul di aplikasi (bawah Akun & Profil dan Tentang & Bantuan)',
  ],
  '2.9.22': [
    'Notifikasi kelas online kini muncul juga saat aplikasi ditinggal ke latar belakang (perlu aplikasi Android 2.6.2)',
    'Pengaturan › Tentang: versi aplikasi Android dan versi isi dipisah, masing-masing bisa dicek',
  ],
  '2.9.20': [
    'Kelas online: video YouTube lama bisa disimpan dengan tanggal aslinya dan diputar ulang',
    'Kelas online: bagikan layar beserta suaranya, rekaman video MP4',
    'Saat kelas diakhiri, semua peserta otomatis keluar',
    'Mikrofon yang dimatikan benar-benar dilepas',
    'Geser antarhalaman dan antartab lebih halus; bacaan Wirid & Sholawat bisa digeser ke bacaan sebelah',
    'Kiblat: penjelasan bila HP tidak punya sensor kompas, jarum lebih stabil',
    'Pemberitahuan pembaruan aplikasi muncul tiap membuka aplikasi bila ada versi baru',
  ],
};
