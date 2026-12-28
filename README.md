# e-Absen SMP AL-MIFTAH

Aplikasi absensi, nilai, pelanggaran, dan pembayaran siswa berbasis web.
Backend: **Firebase** (Authentication + Firestore). Hosting: **GitHub Pages**.
Tidak perlu server/hosting berbayar — semuanya gratis untuk skala satu sekolah.

Peran yang didukung: **Admin, Guru, Kepala Sekolah, Siswa, Wali Murid.**

---

## Daftar Isi
1. Menyiapkan Firebase (database & login)
2. Menghubungkan aplikasi ke Firebase Anda
3. Mengatur aturan keamanan (Security Rules)
4. Membuat akun Admin pertama
5. Mencoba aplikasi di komputer (lokal)
6. Deploy ke GitHub Pages (hosting gratis)
7. Panduan penggunaan per peran
8. Format Template Excel
9. Troubleshooting

---

## 1. Menyiapkan Firebase

1. Buka **https://console.firebase.google.com**, login dengan akun Google sekolah/admin.
2. Klik **"Add project" / "Tambahkan project"**.
   - Nama project bebas, misalnya `eabsen-almiftah`.
   - Google Analytics boleh dimatikan (tidak wajib).
3. Setelah project jadi, di menu kiri klik **Build > Authentication**.
   - Klik **Get started**.
   - Pilih tab **Sign-in method** → aktifkan **Email/Password** → Save.
4. Di menu kiri klik **Build > Firestore Database**.
   - Klik **Create database**.
   - Pilih lokasi server terdekat (mis. `asia-southeast2 (Jakarta)`).
   - Pilih mode **Production mode** (kita akan pasang rule sendiri di langkah 3).
5. Di menu kiri klik ikon **⚙ Project settings** (pojok kiri atas, dekat "Project Overview").
   - Scroll ke bagian **"Your apps"**.
   - Klik ikon **Web `</>`**.
   - Beri nama app, misalnya `eabsen-web`, **jangan centang Firebase Hosting** (kita pakai GitHub Pages).
   - Klik **Register app**.
   - Firebase akan menampilkan kode `firebaseConfig = { apiKey: ..., authDomain: ..., ... }`. **Copy semua isinya.**

---

## 2. Menghubungkan aplikasi ke Firebase Anda

1. Buka file **`js/firebase-config.js`** di folder aplikasi ini.
2. Ganti seluruh isi `const firebaseConfig = { ... }` dengan yang Anda copy dari Firebase tadi.
3. Simpan file.

Itu saja — seluruh aplikasi (login, data, absensi, dll) otomatis tersambung ke Firebase project Anda sendiri. Data yang tersimpan sepenuhnya milik Anda, tidak melewati server pihak ketiga manapun selain Firebase/Google.

---

## 3. Mengatur aturan keamanan (Security Rules)

Agar data tidak bisa dibaca/diubah sembarang orang, pasang aturan keamanan berikut:

1. Di Firebase Console, buka **Firestore Database > Rules**.
2. Hapus isi yang ada, lalu copy-paste seluruh isi file **`firestore.rules`** (sudah disediakan dalam paket aplikasi ini).
3. Klik **Publish**.

Aturan ini membuat:
- Admin bisa mengelola semua data.
- Kepala Sekolah bisa melihat semua rekap, tapi tidak mengubah data induk.
- Guru bisa mencatat absensi, nilai, pelanggaran, dan pembayaran.
- Siswa & Wali Murid hanya bisa melihat data milik diri sendiri/anaknya sendiri.

> Jika suatu saat muncul pesan error berisi link `https://console.firebase.google.com/.../indexes?create_composite=...` di Console browser (F12), itu normal — klik saja link tersebut untuk membuat index tambahan, lalu tunggu beberapa menit.

---

## 4. Membuat akun Admin pertama

Karena aplikasi baru belum punya akun Admin untuk membuat akun lain, akun Admin **pertama** harus dibuat manual lewat Firebase Console (sekali saja):

1. Di Firebase Console, buka **Authentication > Users > Add user**.
   - Email: misalnya `admin@almiftah.sch.id`
   - Password: buat password awal yang kuat.
   - Klik **Add user**. Setelah dibuat, **copy "User UID"** yang muncul di daftar (klik user tersebut untuk melihat UID lengkap).
2. Buka **Firestore Database > Data**.
   - Klik **Start collection** → Collection ID: `users`.
   - Document ID: **paste UID** yang tadi dicopy (jangan pakai Auto-ID).
   - Tambahkan field berikut:
     | Field | Tipe | Nilai |
     |---|---|---|
     | role | string | `admin` |
     | nama | string | `Admin Sekolah` |
     | email | string | `admin@almiftah.sch.id` |
   - Klik **Save**.

Sekarang akun ini bisa login sebagai Admin. Semua akun Guru/Kepala Sekolah/Siswa/Wali Murid **berikutnya** cukup dibuat dari dalam aplikasi, lewat menu **Admin > Data Siswa & Guru > tab Akun Login > + Tambah Akun** — tidak perlu lagi buka Firebase Console.

---

## 5. Mencoba aplikasi di komputer (lokal)

Karena aplikasi memakai `fetch`/module browser, buka lewat server lokal sederhana, bukan dobel klik file:

- Jika punya Python: buka folder aplikasi di terminal, jalankan `python3 -m http.server 8080`, lalu buka `http://localhost:8080` di browser.
- Jika punya VS Code: install extension **Live Server**, klik kanan `index.html` → **Open with Live Server**.

Login dengan akun Admin yang dibuat di langkah 4.

---

## 6. Deploy ke GitHub Pages (hosting gratis)

1. Buat repository baru di GitHub (punya akun Admin), misalnya `eabsen-almiftah`. Boleh **Public** atau **Private** (Private tetap bisa pakai GitHub Pages jika akun GitHub berbayar/Pro; jika gratis, pilih **Public**).
2. Upload seluruh isi folder aplikasi ini (`index.html`, folder `css/`, `js/`, `firestore.rules`, `README.md`) ke repository tersebut. Dua cara:
   - **Cara mudah (tanpa command line):** di halaman repo GitHub, klik **Add file > Upload files**, drag semua file/folder, lalu **Commit changes**.
   - **Cara command line:**
     ```bash
     git init
     git add .
     git commit -m "Deploy e-Absen SMP AL-MIFTAH"
     git branch -M main
     git remote add origin https://github.com/USERNAME/eabsen-almiftah.git
     git push -u origin main
     ```
3. Di repo GitHub, buka **Settings > Pages**.
   - Pada **Source**, pilih branch `main` dan folder `/ (root)`.
   - Klik **Save**.
4. Tunggu 1–2 menit, GitHub akan menampilkan alamat situs, biasanya:
   `https://USERNAME.github.io/eabsen-almiftah/`
5. Buka alamat itu — aplikasi e-Absen sudah online dan bisa diakses semua guru/siswa/wali dari HP maupun laptop.

**Penting — amankan domain Firebase:** di Firebase Console, buka **Authentication > Settings > Authorized domains**, pastikan domain GitHub Pages Anda (`username.github.io`) sudah tercantum (biasanya otomatis tercantum untuk subdomain `*.github.io`/`*.web.app`; jika tidak ada, klik **Add domain** dan tambahkan manual).

Setiap kali Anda meng-upload ulang file yang diubah ke GitHub (commit baru), situs akan otomatis ter-update dalam waktu singkat.

---

## 7. Panduan penggunaan per peran

### Admin
- **Dasbor**: ringkasan jumlah siswa, guru, persentase kehadiran hari ini, jumlah kelas.
- **Data Siswa & Guru**: tambah manual satu-satu, atau klik **Upload Excel** untuk impor massal (unduh dulu **Template** agar formatnya sesuai). Tab **Akun Login** untuk membuatkan akun masuk ke Guru/Kepala Sekolah/Siswa/Wali Murid.
- **Rekap Absensi / Nilai / Pelanggaran / Pembayaran**: bisa difilter per kelas/tanggal/jenis, lalu **Unduh Excel** atau **Cetak**.
- **Jadwal Pelajaran**: atur jadwal per kelas, hari, jam, mapel, dan guru pengampu.
- **Pengaturan Aplikasi**: ubah nama sekolah, logo (emoji/simbol), warna tema aplikasi, jam pelajaran (jam 1/2/3), dan **Pencadangan Data** (backup seluruh data ke satu file Excel).

### Kepala Sekolah
- Akses yang sama seperti Admin untuk **melihat** semua rekap dan data, namun **tidak bisa mengubah** data (read-only) — cocok untuk memantau kondisi sekolah secara real-time.

### Guru
- **Absen Siswa**: pilih kelas & jam pelajaran (Jam 1/2/3), klik status (Hadir/Izin/Sakit/Alpha) untuk tiap siswa, lalu **Kirim Absen**. Siswa yang terlambat tetap bisa diubah statusnya kapan saja walau absen sudah terkirim.
- **Absen Guru**: guru hanya bisa mengabsen dirinya sendiri (akun Pak Tono hanya bisa absen sebagai Pak Tono, tidak bisa mengabsenkan guru lain).
- **Input Nilai**: pilih kelas, mata pelajaran, dan jenis nilai (PT1–PT7, PS, PTS, PAS), lalu isi nilai tiap siswa.
- **Pelanggaran**: catat pelanggaran siswa (jenis, poin, keterangan).
- **Pencatatan Keuangan**: catat pembayaran siswa — tinggal pilih jenis pembayaran (SPP, Uang Gedung, dll) atau tulis sendiri.
- **Jadwal**: melihat jadwal pelajaran.

### Siswa
- **Dasbor**: ringkasan kehadiran, pelanggaran, status pembayaran.
- **Riwayat Saya**: riwayat lengkap kehadiran, nilai, dan pelanggaran.
- **Profil**: data diri & tombol keluar.

### Wali Murid
- Sama seperti Siswa namun untuk memantau anaknya, ditambah halaman **Notifikasi** berisi info kehadiran/pelanggaran/pembayaran terbaru.

---

## 8. Format Template Excel

Setiap tombol **Upload Excel** punya tombol **Template** di sebelahnya — selalu unduh template dulu agar nama kolom cocok.

| Data | Kolom Excel |
|---|---|
| Siswa | NIS, Nama, Kelas, JK, Nama Ortu/Wali, No. HP Ortu/Wali |
| Guru | NIP, Nama, Mapel, Kelas Wali, No. HP |
| Jadwal | Kelas, Hari, Jam Ke, Mapel, Guru |

Semua halaman rekap (Absensi, Nilai, Pelanggaran, Pembayaran) juga bisa diunduh sebagai Excel dengan tombol **Unduh Excel**, atau dicetak/disimpan sebagai PDF lewat tombol **Cetak** (pakai fitur "Save as PDF" di dialog print browser).

---

## 9. Troubleshooting

- **"Akun ini belum terdaftar perannya. Hubungi admin."** → akun Firebase Auth-nya ada, tapi belum ada dokumen di koleksi `users` dengan ID = UID akun tersebut. Buat lewat Admin > Data > Akun Login, atau manual lewat Firebase Console seperti langkah 4.
- **Tidak bisa login sama sekali** → cek kembali isi `firebase-config.js`, pastikan sudah diganti dengan punya Anda sendiri (bukan `GANTI_...`).
- **Data tidak muncul / error permission** → cek **Firestore > Rules** sudah dipublish sesuai `firestore.rules`, dan pastikan tanggal/jam di perangkat benar.
- **Upload Excel gagal/kolom kosong** → pastikan nama header kolom Excel persis sama dengan template (huruf besar/kecil tidak masalah, tapi ejaan harus sama).
- **Lupa password** → reset manual lewat Firebase Console: Authentication > Users > pilih user > ikon titik tiga > Reset password, atau buat ulang passwordnya di sana.

---

Selamat menggunakan **e-Absen SMP AL-MIFTAH**! 🕌📚
