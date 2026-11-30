# Repository for School and Teaching (RST) — Panduan Pemasangan (Firebase + Netlify)

Hasil akhir: aplikasi di alamat sendiri (mis. `https://simsekolah.netlify.app`), guru login dengan **email + kata sandi** dari sekolah, bisa dipasang di HP sebagai aplikasi, data tersimpan di Firebase.

Waktu: sekitar 30–45 menit. Semua langkah dikerjakan di browser.

## 1. Buat proyek Firebase
1. Buka https://console.firebase.google.com → **Add project** → beri nama (mis. `sim-sekolah`). Google Analytics boleh dimatikan.
2. Di menu **Build → Authentication** → **Get started** → tab **Sign-in method** → aktifkan **Email/Password**.
3. Di menu **Build → Firestore Database** → **Create database** → pilih lokasi **asia-southeast2 (Jakarta)** → mulai dalam mode **production**.

## 2. Pasang aturan keamanan
1. Firestore Database → tab **Rules**.
2. Hapus isinya, tempel seluruh isi berkas `firestore.rules`, lalu klik **Publish**.

Aturan ini memastikan: hanya akun terdaftar yang bisa membaca; **hanya admin yang bisa menghapus**; guru hanya bisa mengubah data yang ia isi sendiri dan hanya pada menu yang diizinkan; kepala sekolah hanya melihat.

## 3. Buat admin pertama (satu kali)
1. Authentication → tab **Users** → **Add user** → isi email dan kata sandi Anda. Salin **User UID** yang muncul.
2. Firestore Database → **Start collection** → Collection ID: `users` → Document ID: *tempel UID tadi* → tambahkan field:
   - `role` (string) = `admin`
   - `nama` (string) = nama Anda
   - `email` (string) = email Anda
3. Simpan.

Akun guru dan kepala sekolah **tidak perlu dibuat di console**; admin membuatnya dari dalam aplikasi (menu **Pengguna → + Tambah**).

## 4. Isi konfigurasi aplikasi
1. Firebase Console → ikon roda gigi → **Project settings** → **General** → bagian **Your apps** → klik ikon **Web (`</>`)** → daftarkan app (tanpa Firebase Hosting).
2. Salin nilai `firebaseConfig` dan isikan ke berkas `firebase-config.js` (ganti semua tulisan `ISI_...`).

## 5. Pasang di Netlify
1. Buka https://app.netlify.com → **Add new site → Deploy manually**.
2. **Seret folder proyek ini** (yang berisi `index.html`) ke kotak unggah.
3. Setelah selesai, Anda mendapat alamat `https://nama-acak.netlify.app`. Ubah di **Site configuration → Change site name** (mis. `sim-sekolah-smpn7`).
4. **Penting:** kembali ke Firebase → Authentication → **Settings → Authorized domains** → **Add domain** → masukkan alamat Netlify Anda (tanpa `https://`). Tanpa ini, login ditolak.

Domain sendiri (mis. `sim.sekolah.sch.id`): Netlify → **Domain management → Add custom domain**, lalu ikuti petunjuk DNS, dan tambahkan domain itu juga ke Authorized domains Firebase.

## 6. Pemakaian pertama
1. Buka alamat Netlify → login dengan akun admin.
2. **Profil Sekolah**: isi identitas, nama aplikasi, unggah logo, dan format nomor surat.
3. **Tahun Ajaran** → tambah dan aktifkan. Lalu **Kelas**, **Data Guru**, **Data Siswa** (bisa impor Excel).
4. **Pengguna → + Tambah**: buat akun guru (nama, email, kata sandi awal, hak akses). Berikan email dan kata sandi itu ke guru; guru bisa mengganti sendiri di **Akun Saya**.

## 7. Memasang di HP seperti aplikasi
- Android (Chrome): buka alamat aplikasi → menu ⋮ → **Instal aplikasi** / **Tambahkan ke layar utama**.
- iPhone (Safari): tombol **Bagikan** → **Tambah ke Layar Utama**.
- Ikon dapat diganti dengan menimpa `icon-192.png` dan `icon-512.png` (ukuran 192×192 dan 512×512) lalu unggah ulang ke Netlify.

## 8. Hak akses
| Peran | Bisa melakukan |
|---|---|
| admin | Semua, termasuk hapus data, kelola pengguna, backup |
| kepsek | Melihat semua data dan laporan (tidak mengubah) |
| guru | Mengisi roadmap, nilai, presensi, guru wali, prestasi, surat masuk/keluar, sarpras, peminjaman, dokumentasi (mengubah hanya data miliknya) |

## 9. Jadwal, pengingat, dan notifikasi
- **Jadwal Pelajaran** (admin): menu *Jadwal Pelajaran* → **Template Excel jadwal** → isi (Hari, Jam Ke, Mulai, Selesai, Kelas, Mata Pelajaran, Guru) → **Impor jadwal dari Excel**. Nama guru di Excel harus sama dengan nama di *Data Guru*.
- Tiap guru membuka **Akun Saya** dan memilih **Nama sesuai Data Guru** agar jadwal mengajarnya tampil di Dashboard.
- **Pengingat**: ringkasan jadwal pagi dan peringatan beberapa menit sebelum jam mengajar. Diatur per perangkat di *Notifikasi* atau *Jadwal Pelajaran*. Pengingat hanya muncul selama aplikasi terbuka atau masih berjalan di latar HP.
- **Notifikasi akun**: pengumuman, agenda, rapat, karya guru baru, dan SK baru muncul di lonceng menu *Notifikasi*; admin juga bisa mengirim pemberitahuan sendiri.
- Pengingat saat aplikasi **tertutup sepenuhnya** membutuhkan notifikasi push (Firebase Cloud Messaging + Cloud Functions, butuh paket Blaze). Bisa ditambahkan nanti.

## 9b. Penilaian, jadwal per kelas, dan piket
- **Penilaian**: pilih kelas dan mapel, isi nilai dalam satu tabel (Enter untuk turun, atau tempel kolom dari Excel, atau impor Excel), lalu **Simpan semua** satu kali.
- **Jadwal per Kelas** (admin): susun jadwal 3 rombel dalam tabel jam x hari; jam pelajaran Jumat diatur terpisah.
- **Kalender & Jadwal (Berkas)** (admin): kalender pendidikan, jadwal piket, kebersihan, dan ujian cukup berupa link berkas (mis. PDF di Google Drive), tanpa input satu per satu.
- **Perangkat Ajar**: per mapel, guru, dan kelas berisi link CP, TP - ATP, Road Map Materi, PROTA, PROMES, serta modul ajar per topik (tambah satu per satu atau banyak sekaligus).

## 9c. Kehadiran, Agenda Guru, dan pergantian periode
- **Kehadiran Siswa** memiliki *Riwayat kehadiran* per tanggal (siapa izin, alpa, sakit) dan *Tanggal tidak hadir per siswa*. Admin dapat menghapus riwayat satu tanggal atau seluruh kelas.
- **Agenda Guru**: jurnal mengajar harian (tanggal, waktu, kelas, tujuan pembelajaran, kegiatan, tugas/PR, siswa tidak hadir yang dapat diisi otomatis dari data kehadiran).
- **Ganti Semester / Tahun** (admin): memulai periode baru, menyalin jadwal dan perangkat ajar, serta menaikkan kelas siswa. Data lama tetap menjadi arsip.
- PENTING: setelah memperbarui aplikasi, tempel ulang isi `firestore.rules` ke tab Rules Firestore lalu Publish.

## 9d. Leger Nilai dan Pemantauan
- **Leger Nilai**: gabungan nilai akhir semua mata pelajaran satu kelas (jumlah, rata-rata, peringkat, KKM berwarna merah), dapat diunduh sebagai Excel dan Word.
- **Pemantauan** (kepala sekolah dan admin): kehadiran per kelas pada tanggal tertentu, guru yang belum mengisi agenda atau presensi, dan siswa dengan alpa berulang. Tidak ada perubahan aturan Firestore untuk fitur ini.

## 10. Merawat jangka panjang
- **Backup**: menu *Backup & Riwayat* → unduh JSON setiap akhir semester; simpan di Google Drive/flashdisk.
- **Memperbarui aplikasi**: ganti berkas, seret ulang folder ke Netlify (**Deploys → drag and drop**). Naikkan angka `?v=1` pada `adapter.js` dan nama cache `sim-v1` di `sw.js` agar HP guru memuat versi baru.
- **Kuota gratis**: paket gratis Firebase (Spark) punya batas pembacaan/penulisan harian. Untuk satu sekolah biasanya cukup, tetapi cek halaman harga Firebase dan pasang peringatan anggaran. Jika sering terlampaui, beralih ke paket Blaze (bayar sesuai pemakaian).
- **Mengganti guru**: ubah hak akses di menu Pengguna, atau hapus dokumen akunnya agar tidak bisa lagi mengakses data. Akun login di Authentication bisa dihapus dari Firebase Console.

## Batasan yang perlu Anda ketahui
- **Data pribadi (NIK, NISN, KK, alamat, HP)** disamarkan di tampilan untuk guru, tetapi guru yang paham teknis masih dapat membaca datanya langsung dari database. Jika perlu perlindungan lebih ketat, data itu dipisah ke koleksi khusus admin/kepsek (dapat ditambahkan).
- Foto/gambar disimpan terkompresi di database; **berkas dokumen (PDF/Word) masih berupa link** (mis. Google Drive). Unggah berkas langsung dapat ditambahkan dengan Firebase Storage.
- Kop surat Word masih berupa teks (logo belum ikut).
- Paket ini belum diuji pada proyek Firebase Anda; ujilah dengan satu akun guru sebelum dibagikan ke semua guru.
