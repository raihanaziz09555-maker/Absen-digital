/**
 * =========================================================
 *  KONFIGURASI FIREBASE — e-Absen SMP AL-MIFTAH
 * =========================================================
 *  1. Buka https://console.firebase.google.com
 *  2. Buat project baru (atau pakai project yang sudah ada)
 *  3. Project Settings > General > scroll ke "Your apps" > Add app > Web (</>)
 *  4. Copy objek firebaseConfig yang diberikan ke sini, GANTI seluruh
 *     isi firebaseConfig di bawah ini dengan punya Anda.
 *  5. Aktifkan di Firebase Console:
 *     - Authentication > Sign-in method > Email/Password > Enable
 *     - Firestore Database > Create database (mode production)
 *  Panduan lengkap ada di README.md
 * =========================================================
 */

const firebaseConfig = {
  apiKey: "AIzaSyAYQXyGGyUsUv_WP-y9A97kA-45qpWmaag",
  authDomain: "absen-digital-19b7d.firebaseapp.com",
  projectId: "absen-digital-19b7d",
  storageBucket: "absen-digital-19b7d.firebasestorage.app",
  messagingSenderId: "925359038884",
  appId: "1:925359038884:web:f0220caeb726b32d95a131",
  measurementId: "G-VY93N1KMXK"
};

// Jangan ubah baris di bawah ini
firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
const db = firebase.firestore();

// App Firebase kedua, dipakai KHUSUS agar Admin bisa membuat akun
// Guru/Siswa/Wali Murid tanpa ter-logout dari akunnya sendiri.
const secondaryApp = firebase.initializeApp(firebaseConfig, "Secondary");
const secondaryAuth = secondaryApp.auth();
