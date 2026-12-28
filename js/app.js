/* =========================================================
   e-Absen SMP AL-MIFTAH — app.js
   Firebase compat SDK + SheetJS. Satu file, dibagi per bagian.
   ========================================================= */

/* ---------- KONSTANTA ---------- */
const JENIS_NILAI = ['PT1','PT2','PT3','PT4','PT5','PT6','PT7','PS','PTS','PAS'];
const STATUS_ABSEN = ['Hadir','Izin','Sakit','Alpha'];
const HARI = ['Senin','Selasa','Rabu','Kamis','Jumat','Sabtu'];
const JENIS_PEMBAYARAN_DEFAULT = ['SPP','Uang Gedung','Seragam','Buku/LKS','Kegiatan/Study Tour','Lainnya'];

const MENUS = {
  admin: [
    {key:'dasbor', label:'Dasbor', icon:'🏠'},
    {key:'data', label:'Data Siswa & Guru', icon:'👥'},
    {key:'rekapAbsen', label:'Rekap Absensi', icon:'✅'},
    {key:'rekapNilai', label:'Rekap Nilai', icon:'📝'},
    {key:'rekapPelanggaran', label:'Rekap Pelanggaran', icon:'⚠️'},
    {key:'rekapPembayaran', label:'Rekap Pembayaran', icon:'💰'},
    {key:'jadwal', label:'Jadwal Pelajaran', icon:'📅'},
    {key:'pengaturan', label:'Pengaturan Aplikasi', icon:'⚙️'},
  ],
  kepala: [
    {key:'dasbor', label:'Dasbor', icon:'🏠'},
    {key:'data', label:'Data Siswa & Guru', icon:'👥'},
    {key:'rekapAbsen', label:'Rekap Absensi', icon:'✅'},
    {key:'rekapNilai', label:'Rekap Nilai', icon:'📝'},
    {key:'rekapPelanggaran', label:'Rekap Pelanggaran', icon:'⚠️'},
    {key:'rekapPembayaran', label:'Rekap Pembayaran', icon:'💰'},
    {key:'jadwal', label:'Jadwal Pelajaran', icon:'📅'},
  ],
  guru: [
    {key:'dasbor', label:'Dasbor', icon:'🏠'},
    {key:'absenSiswa', label:'Absen Siswa', icon:'✅'},
    {key:'absenGuru', label:'Absen Guru', icon:'🧑‍🏫'},
    {key:'nilai', label:'Input Nilai', icon:'📝'},
    {key:'pelanggaran', label:'Pelanggaran', icon:'⚠️'},
    {key:'keuangan', label:'Pencatatan Keuangan', icon:'💰'},
    {key:'jadwal', label:'Jadwal Pelajaran', icon:'📅'},
  ],
  siswa: [
    {key:'dasbor', label:'Dasbor', icon:'🏠'},
    {key:'riwayat', label:'Riwayat Saya', icon:'📜'},
    {key:'profil', label:'Profil', icon:'👤'},
  ],
  wali: [
    {key:'dasbor', label:'Dasbor', icon:'🏠'},
    {key:'notifikasi', label:'Notifikasi', icon:'🔔'},
    {key:'profil', label:'Profil', icon:'👤'},
  ],
};
const BOTTOM_NAV_KEYS = {
  admin: ['dasbor','data','rekapAbsen','pengaturan'],
  kepala: ['dasbor','data','rekapAbsen','jadwal'],
  guru: ['dasbor','absenSiswa','nilai','jadwal'],
  siswa: ['dasbor','riwayat','profil'],
  wali: ['dasbor','notifikasi','profil'],
};
const ROLE_LABEL = {admin:'Admin', kepala:'Kepala Sekolah', guru:'Guru', siswa:'Siswa', wali:'Wali Murid'};

let currentUser = null;      // {uid,email,role,nama,...}
let currentPage = 'dasbor';
let APP_SETTINGS = { namaSekolah:'SMP AL-MIFTAH', logo:'🕌', primary:'#13285F', primary2:'#2563EB',
  jamList:[{jam:1,mulai:'07:00',selesai:'08:00'},{jam:2,mulai:'08:00',selesai:'09:00'},{jam:3,mulai:'09:00',selesai:'10:00'}] };
let CACHE = { siswa:[], guru:[], kelasList:[], users:[] };

/* ---------- UTIL: toast & modal ---------- */
function toast(msg, type=''){
  const root = document.getElementById('toast-root');
  const el = document.createElement('div');
  el.className = 'toast ' + type;
  el.textContent = msg;
  root.appendChild(el);
  setTimeout(()=>{ el.style.opacity='0'; el.style.transition='.3s'; setTimeout(()=>el.remove(),300); }, 2600);
}
function openModal(html){
  const root = document.getElementById('modal-root');
  root.innerHTML = `<div class="modal-backdrop" id="modal-backdrop"><div class="modal-box">${html}</div></div>`;
  document.getElementById('modal-backdrop').addEventListener('click', (e)=>{ if(e.target.id==='modal-backdrop') closeModal(); });
}
function closeModal(){ document.getElementById('modal-root').innerHTML = ''; }
function fmtDate(d){ if(!d) return '-'; const dt = (d instanceof Date)?d:new Date(d); return dt.toLocaleDateString('id-ID',{day:'2-digit',month:'short',year:'numeric'}); }
function todayStr(){ return new Date().toISOString().slice(0,10); }
function uid(){ return Math.random().toString(36).slice(2,10); }
function esc(s){ return (s===undefined||s===null) ? '' : String(s).replace(/[&<>"]/g, c=>({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])); }

/* ---------- EXCEL HELPERS ---------- */
function exportExcel(rows, filename, sheetName='Data'){
  if(!rows || !rows.length){ toast('Tidak ada data untuk diunduh','error'); return; }
  const ws = XLSX.utils.json_to_sheet(rows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, sheetName);
  XLSX.writeFile(wb, filename);
  toast('File Excel berhasil diunduh','success');
}
function exportExcelMultiSheet(sheets, filename){
  const wb = XLSX.utils.book_new();
  sheets.forEach(s=>{
    const ws = XLSX.utils.json_to_sheet(s.rows && s.rows.length ? s.rows : [{info:'tidak ada data'}]);
    XLSX.utils.book_append_sheet(wb, ws, s.name.slice(0,31));
  });
  XLSX.writeFile(wb, filename);
  toast('Backup berhasil diunduh','success');
}
function importExcel(file){
  return new Promise((resolve,reject)=>{
    const reader = new FileReader();
    reader.onload = (e)=>{
      try{
        const wb = XLSX.read(e.target.result, {type:'array'});
        const ws = wb.Sheets[wb.SheetNames[0]];
        const json = XLSX.utils.sheet_to_json(ws, {defval:''});
        resolve(json);
      }catch(err){ reject(err); }
    };
    reader.onerror = reject;
    reader.readAsArrayBuffer(file);
  });
}

/* ---------- AUTH ---------- */
document.getElementById('year').textContent = new Date().getFullYear();

document.getElementById('toggle-pw').addEventListener('click', ()=>{
  const inp = document.getElementById('login-password');
  inp.type = inp.type === 'password' ? 'text' : 'password';
});

document.getElementById('login-form').addEventListener('submit', async (e)=>{
  e.preventDefault();
  const email = document.getElementById('login-email').value.trim();
  const pw = document.getElementById('login-password').value;
  const btn = document.getElementById('login-btn');
  const errEl = document.getElementById('login-error');
  errEl.classList.add('hidden');
  btn.disabled = true; btn.textContent = 'Memproses…';
  try{
    await auth.signInWithEmailAndPassword(email, pw);
  }catch(err){
    errEl.textContent = 'Email atau kata sandi salah, atau akun belum terdaftar.';
    errEl.classList.remove('hidden');
  }finally{
    btn.disabled = false; btn.textContent = 'Masuk →';
  }
});

function doLogout(){
  auth.signOut();
}
document.getElementById('logout-btn-desktop').addEventListener('click', doLogout);
document.getElementById('logout-btn-mobile').addEventListener('click', doLogout);

auth.onAuthStateChanged(async (user)=>{
  document.getElementById('loading-screen').classList.remove('hidden');
  if(user){
    try{
      const udoc = await db.collection('users').doc(user.uid).get();
      if(!udoc.exists){
        toast('Akun ini belum terdaftar perannya. Hubungi admin.','error');
        await auth.signOut();
        showLogin();
        return;
      }
      currentUser = Object.assign({uid:user.uid, email:user.email}, udoc.data());
      await loadSettings();
      await preloadCache();
      showApp();
    }catch(err){
      console.error(err);
      toast('Gagal memuat data pengguna: '+err.message,'error');
      showLogin();
    }
  } else {
    currentUser = null;
    showLogin();
  }
  document.getElementById('loading-screen').classList.add('hidden');
});

function showLogin(){
  document.getElementById('login-screen').classList.remove('hidden');
  document.getElementById('app-shell').classList.add('hidden');
}
async function showApp(){
  document.getElementById('login-screen').classList.add('hidden');
  document.getElementById('app-shell').classList.remove('hidden','lg:flex');
  document.getElementById('app-shell').classList.add('lg:flex');
  document.getElementById('user-name').textContent = currentUser.nama || currentUser.email;
  document.getElementById('user-role').textContent = ROLE_LABEL[currentUser.role] || currentUser.role;
  document.getElementById('user-avatar').textContent = (currentUser.nama||currentUser.email||'?').charAt(0).toUpperCase();
  applyTheme();
  buildNav();
  navigate('dasbor');
}

/* ---------- SETTINGS ---------- */
async function loadSettings(){
  try{
    const doc = await db.collection('settings').doc('app').get();
    if(doc.exists){ APP_SETTINGS = Object.assign(APP_SETTINGS, doc.data()); }
  }catch(e){ console.warn('settings belum ada, pakai default'); }
}
function applyTheme(){
  let style = document.getElementById('theme-vars');
  if(!style){ style = document.createElement('style'); style.id = 'theme-vars'; document.head.appendChild(style); }
  style.textContent = `:root{ --c1:${APP_SETTINGS.primary}; --c2:${APP_SETTINGS.primary2}; }`;
  document.querySelectorAll('.login-logo-emoji,.app-logo-emoji').forEach(el=>el.textContent = APP_SETTINGS.logo||'🕌');
  document.getElementById('login-logo-wrap') && (document.getElementById('login-logo-wrap').textContent = APP_SETTINGS.logo||'🕌');
}

/* ---------- PRELOAD CACHE (siswa/guru/kelas/users) ---------- */
async function preloadCache(){
  const [siswaSnap, guruSnap, usersSnap] = await Promise.all([
    db.collection('siswa').orderBy('nama').get().catch(()=>({docs:[]})),
    db.collection('guru').orderBy('nama').get().catch(()=>({docs:[]})),
    (currentUser.role==='admin') ? db.collection('users').get().catch(()=>({docs:[]})) : Promise.resolve({docs:[]}),
  ]);
  CACHE.siswa = siswaSnap.docs.map(d=>({id:d.id, ...d.data()}));
  CACHE.guru = guruSnap.docs.map(d=>({id:d.id, ...d.data()}));
  CACHE.users = usersSnap.docs.map(d=>({id:d.id, ...d.data()}));
  CACHE.kelasList = [...new Set(CACHE.siswa.map(s=>s.kelas).filter(Boolean))].sort();
}

/* ---------- NAV ---------- */
function navIconSvg(){ return ''; } // icons are emoji, kept simple & dependency-free

function buildNav(){
  const menus = MENUS[currentUser.role] || [];
  const bottomKeys = BOTTOM_NAV_KEYS[currentUser.role] || [];
  const navHtml = (container)=> menus.map(m=>`
    <div class="nav-item" data-page="${m.key}" onclick="navigate('${m.key}')">
      <span class="ic">${m.icon}</span><span>${m.label}</span>
    </div>`).join('');
  document.getElementById('sidebar-nav').innerHTML = navHtml();
  document.getElementById('drawer-nav').innerHTML = navHtml();
  document.getElementById('bottom-nav').innerHTML = menus.filter(m=>bottomKeys.includes(m.key)).map(m=>`
    <div class="bn-item" data-page="${m.key}" onclick="navigate('${m.key}')">
      <span class="ic">${m.icon}</span><span>${m.label.split(' ')[0]}</span>
    </div>`).join('');
}
function setActiveNav(key){
  document.querySelectorAll('[data-page]').forEach(el=>{
    el.classList.toggle('active', el.getAttribute('data-page')===key);
  });
}

document.getElementById('mobile-menu-btn').addEventListener('click', ()=>{
  document.getElementById('mobile-drawer').classList.remove('hidden');
  document.getElementById('mobile-drawer').classList.add('flex');
  document.getElementById('mobile-drawer-backdrop').classList.remove('hidden');
});
function closeDrawer(){
  document.getElementById('mobile-drawer').classList.add('hidden');
  document.getElementById('mobile-drawer').classList.remove('flex');
  document.getElementById('mobile-drawer-backdrop').classList.add('hidden');
}
document.getElementById('close-drawer-btn').addEventListener('click', closeDrawer);
document.getElementById('mobile-drawer-backdrop').addEventListener('click', closeDrawer);

const PAGE_META = {
  dasbor:['Dasbor','Ringkasan aktivitas hari ini'],
  data:['Data Siswa & Guru','Kelola data induk sekolah'],
  rekapAbsen:['Rekap Absensi','Jam 1, 2, dan 3'],
  rekapNilai:['Rekap Nilai','PT1–PT7, PS, PTS, PAS'],
  rekapPelanggaran:['Rekap Pelanggaran','Catatan tata tertib siswa'],
  rekapPembayaran:['Rekap Pembayaran','Status pembayaran siswa'],
  jadwal:['Jadwal Pelajaran','Jadwal per kelas'],
  pengaturan:['Pengaturan Aplikasi','Login, logo, jam, warna, backup'],
  absenSiswa:['Absen Siswa','Input kehadiran per kelas & jam'],
  absenGuru:['Absen Guru','Absensi kehadiran mengajar Anda'],
  nilai:['Input Nilai','Kumpulkan nilai siswa'],
  pelanggaran:['Catat Pelanggaran','Catatan tata tertib siswa'],
  keuangan:['Pencatatan Keuangan','Catat pembayaran siswa'],
  riwayat:['Riwayat Saya','Kehadiran, nilai, pelanggaran'],
  profil:['Profil','Data akun Anda'],
  notifikasi:['Notifikasi','Info terbaru tentang anak Anda'],
};

function navigate(key){
  currentPage = key;
  closeDrawer();
  const meta = PAGE_META[key] || [key,''];
  document.getElementById('page-title').textContent = meta[0];
  document.getElementById('page-subtitle').textContent = meta[1];
  setActiveNav(key);
  document.getElementById('page-content').innerHTML = `<div class="text-center text-slate-400 py-20">Memuat…</div>`;
  renderPage(key).catch(err=>{
    console.error(err);
    document.getElementById('page-content').innerHTML = `<div class="card p-6 text-danger">Gagal memuat halaman: ${esc(err.message)}</div>`;
  });
  window.scrollTo(0,0);
}

async function renderPage(key){
  const fn = PAGE_RENDERERS[key];
  if(fn) return fn();
  document.getElementById('page-content').innerHTML = `<div class="card p-6">Halaman tidak ditemukan.</div>`;
}
const PAGE_RENDERERS = {}; // diisi oleh file bagian berikutnya
