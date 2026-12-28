/* =========================================================
   e-Absen SMP AL-MIFTAH — pages.js
   Dasbor, komponen generik, dan seluruh halaman per menu.
   ========================================================= */

/* ---------- KOMPONEN UI KECIL ---------- */
function statCard(color, icon, value, label){
  const map = {blue:'from-brand to-blue-400', green:'from-leaf to-emerald-400', amber:'from-gold to-amber-400', purple:'from-grape to-violet-400', navy:'from-navy to-navy-light'};
  return `<div class="stat-card bg-gradient-to-br ${map[color]||map.blue}">
    <div class="text-2xl mb-1">${icon}</div>
    <div class="text-2xl font-heading font-extrabold">${value}</div>
    <div class="text-xs opacity-90">${label}</div>
  </div>`;
}
function sectionTitle(t, right=''){ return `<div class="flex items-center justify-between mb-3"><h3 class="font-heading font-bold text-navy">${t}</h3>${right}</div>`; }
function emptyState(msg){ return `<div class="text-center text-slate-400 text-sm py-10">${msg}</div>`; }
function btn(label, onclick, variant='primary', extra=''){
  const variants = {
    primary:'bg-brand hover:bg-navy-light text-white',
    outline:'border border-slate-200 text-slate-600 hover:bg-slate-50',
    danger:'bg-red-50 text-danger hover:bg-red-100',
    success:'bg-leaf hover:bg-emerald-600 text-white',
  };
  return `<button onclick="${onclick}" class="${variants[variant]} px-3.5 py-2 rounded-xl text-sm font-semibold transition ${extra}">${label}</button>`;
}
function badgeStatus(status){
  const cls = {Hadir:'badge-hadir', Izin:'badge-izin', Sakit:'badge-sakit', Alpha:'badge-alpha'}[status] || 'badge-alpha';
  const ic = {Hadir:'✓', Izin:'!', Sakit:'+', Alpha:'–'}[status] || '';
  return `<span class="badge ${cls}">${status} ${ic}</span>`;
}

/* ---------- DASBOR ---------- */
async function dashAdmin(){
  const [siswaSnap, guruSnap, kelasCount] = [CACHE.siswa, CACHE.guru, CACHE.kelasList.length];
  const todaySnap = await db.collection('absensi').where('tanggal','==', todayStr()).get().catch(()=>({docs:[]}));
  const hadirHariIni = todaySnap.docs.filter(d=>d.data().status==='Hadir').length;
  const totalAbsenHariIni = todaySnap.docs.length || 1;
  const persen = Math.round((hadirHariIni/totalAbsenHariIni)*100) || 0;

  document.getElementById('page-content').innerHTML = `
    <div class="card bg-gradient-to-r from-navy to-brand text-white p-6 mb-5">
      <h2 class="font-heading font-bold text-xl mb-1">Selamat Datang, Admin 👋</h2>
      <p class="text-blue-100 text-sm">Kelola data sekolah ${esc(APP_SETTINGS.namaSekolah)} dengan mudah</p>
    </div>
    <div class="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-5">
      ${statCard('blue','👥', siswaSnap.length, 'Siswa')}
      ${statCard('green','🧑‍🏫', guruSnap.length, 'Guru')}
      ${statCard('amber','📊', persen+'%', 'Kehadiran Hari Ini')}
      ${statCard('purple','🏫', kelasCount, 'Kelas')}
    </div>
    <div class="card p-5">
      ${sectionTitle('Menu Utama')}
      <div class="grid grid-cols-2 sm:grid-cols-3 gap-3">
        ${menuTile('👥','Data Siswa & Guru',"navigate('data')")}
        ${menuTile('✅','Rekap Absensi',"navigate('rekapAbsen')")}
        ${menuTile('📝','Rekap Nilai',"navigate('rekapNilai')")}
        ${menuTile('⚠️','Rekap Pelanggaran',"navigate('rekapPelanggaran')")}
        ${menuTile('💰','Rekap Pembayaran',"navigate('rekapPembayaran')")}
        ${menuTile('📅','Jadwal Pelajaran',"navigate('jadwal')")}
        ${menuTile('⚙️','Pengaturan',"navigate('pengaturan')")}
      </div>
    </div>`;
}
function menuTile(icon,label,onclick){
  return `<div onclick="${onclick}" class="rounded-xl border border-slate-100 hover:border-brand hover:shadow-soft transition cursor-pointer p-4 text-center">
    <div class="text-2xl mb-1">${icon}</div><div class="text-xs font-semibold text-slate-600">${label}</div></div>`;
}

async function dashKepala(){
  const todaySnap = await db.collection('absensi').where('tanggal','==', todayStr()).get().catch(()=>({docs:[]}));
  const hadir = todaySnap.docs.filter(d=>d.data().status==='Hadir').length;
  const persen = Math.round((hadir/(todaySnap.docs.length||1))*100) || 0;
  document.getElementById('page-content').innerHTML = `
    <div class="card bg-gradient-to-r from-navy to-grape text-white p-6 mb-5">
      <h2 class="font-heading font-bold text-xl mb-1">Selamat Datang, Kepala Sekolah 👋</h2>
      <p class="text-blue-100 text-sm">Pantau kondisi sekolah secara real-time</p>
    </div>
    <div class="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-5">
      ${statCard('blue','👥', CACHE.siswa.length, 'Siswa')}
      ${statCard('green','🧑‍🏫', CACHE.guru.length, 'Guru')}
      ${statCard('amber','📊', persen+'%', 'Kehadiran Hari Ini')}
      ${statCard('purple','🏫', CACHE.kelasList.length, 'Kelas')}
    </div>
    <div class="card p-5">
      ${sectionTitle('Rekap Cepat')}
      <div class="divide-y divide-slate-100">
        ${quickLink('📊','Rekap Absensi (Jam 1,2,3)',"navigate('rekapAbsen')")}
        ${quickLink('📝','Rekap Nilai (PT1–PAS)',"navigate('rekapNilai')")}
        ${quickLink('⚠️','Rekap Pelanggaran',"navigate('rekapPelanggaran')")}
        ${quickLink('💰','Rekap Pembayaran',"navigate('rekapPembayaran')")}
      </div>
    </div>`;
}
function quickLink(icon,label,onclick){
  return `<div onclick="${onclick}" class="flex items-center justify-between py-3 cursor-pointer hover:bg-slate-50 px-2 rounded-lg">
    <span class="flex items-center gap-3 text-sm font-medium text-slate-700"><span>${icon}</span>${label}</span><span class="text-slate-300">›</span></div>`;
}

async function dashGuru(){
  const kelasAmpu = currentUser.kelasAmpu || CACHE.kelasList[0] || '-';
  const jmlSiswa = CACHE.siswa.filter(s=>s.kelas===kelasAmpu).length;
  document.getElementById('page-content').innerHTML = `
    <div class="card bg-gradient-to-r from-navy to-brand text-white p-6 mb-5">
      <h2 class="font-heading font-bold text-xl mb-1">Halo, ${esc(currentUser.nama||'')} 👋</h2>
      <p class="text-blue-100 text-sm">Semangat mengajar hari ini!</p>
    </div>
    <div class="grid grid-cols-2 gap-3 mb-5">
      <div class="card p-4"><p class="text-xs text-slate-400">Kelas Wali</p><p class="font-heading font-bold text-navy text-lg">${esc(kelasAmpu)}</p></div>
      <div class="card p-4"><p class="text-xs text-slate-400">Jumlah Siswa</p><p class="font-heading font-bold text-navy text-lg">👥 ${jmlSiswa}</p></div>
    </div>
    <div class="card p-5">
      ${sectionTitle('Menu Guru')}
      <div class="grid grid-cols-2 sm:grid-cols-3 gap-3">
        ${menuTile('✅','Absen Siswa',"navigate('absenSiswa')")}
        ${menuTile('🧑‍🏫','Absen Guru',"navigate('absenGuru')")}
        ${menuTile('📝','Input Nilai',"navigate('nilai')")}
        ${menuTile('⚠️','Pelanggaran',"navigate('pelanggaran')")}
        ${menuTile('💰','Pencatatan Keuangan',"navigate('keuangan')")}
        ${menuTile('📅','Jadwal Pelajaran',"navigate('jadwal')")}
      </div>
    </div>`;
}

async function dashSiswa(){
  const sId = currentUser.siswaId;
  const siswa = CACHE.siswa.find(s=>s.id===sId) || {nama:currentUser.nama, kelas:currentUser.kelas};
  const [absenSnap, pelSnap, bayarSnap] = await Promise.all([
    db.collection('absensi').where('siswaId','==', sId||'-').get().catch(()=>({docs:[]})),
    db.collection('pelanggaran').where('siswaId','==', sId||'-').get().catch(()=>({docs:[]})),
    db.collection('pembayaran').where('siswaId','==', sId||'-').get().catch(()=>({docs:[]})),
  ]);
  const totalHadir = absenSnap.docs.filter(d=>d.data().status==='Hadir').length;
  const persenHadir = absenSnap.docs.length ? Math.round(totalHadir/absenSnap.docs.length*100) : 100;
  const belumLunas = bayarSnap.docs.filter(d=>d.data().status!=='Lunas').length;
  document.getElementById('page-content').innerHTML = `
    <div class="card p-5 mb-5 flex items-center gap-4">
      <div class="w-16 h-16 rounded-full bg-navy text-white flex items-center justify-center text-2xl font-heading font-bold">${(siswa.nama||'?').charAt(0)}</div>
      <div><p class="font-heading font-bold text-lg text-navy">${esc(siswa.nama||'-')}</p><p class="text-sm text-slate-400">Kelas : ${esc(siswa.kelas||'-')}</p></div>
    </div>
    <div class="card p-5 mb-5">
      ${sectionTitle('Rekap Dirimu')}
      <div class="space-y-1">
        ${rowKV('✓ Kehadiran', persenHadir+'%','text-leaf')}
        ${rowKV('! Pelanggaran', pelSnap.docs.length, pelSnap.docs.length? 'text-gold':'text-slate-500')}
        ${rowKV('Rp Pembayaran', belumLunas? 'Ada Tunggakan':'Lunas', belumLunas?'text-danger':'text-brand')}
      </div>
    </div>
    <div class="card p-6 text-center bg-gradient-to-br from-amber-50 to-white">
      <div class="text-4xl mb-2">🏆</div>
      <p class="font-heading font-bold text-navy">Tetap Semangat Belajar ya!</p>
    </div>`;
}
function rowKV(label, value, valCls=''){
  return `<div class="flex items-center justify-between py-2.5 border-b border-slate-50 last:border-0">
    <span class="text-sm text-slate-600">${label}</span><span class="font-bold text-sm ${valCls}">${value}</span></div>`;
}

async function dashWali(){
  const sId = currentUser.siswaId;
  const siswa = CACHE.siswa.find(s=>s.id===sId) || {};
  const [absenSnap, pelSnap, bayarSnap] = await Promise.all([
    db.collection('absensi').where('siswaId','==', sId||'-').get().catch(()=>({docs:[]})),
    db.collection('pelanggaran').where('siswaId','==', sId||'-').get().catch(()=>({docs:[]})),
    db.collection('pembayaran').where('siswaId','==', sId||'-').get().catch(()=>({docs:[]})),
  ]);
  const totalHadir = absenSnap.docs.filter(d=>d.data().status==='Hadir').length;
  const persenHadir = absenSnap.docs.length ? Math.round(totalHadir/absenSnap.docs.length*100) : 100;
  const belumLunas = bayarSnap.docs.filter(d=>d.data().status!=='Lunas').length;
  const recentAbsen = absenSnap.docs.map(d=>d.data()).sort((a,b)=> (b.tanggal||'').localeCompare(a.tanggal||''))[0];
  document.getElementById('page-content').innerHTML = `
    <div class="card p-5 mb-5 flex items-center gap-4">
      <div class="w-16 h-16 rounded-full bg-grape text-white flex items-center justify-center text-2xl font-heading font-bold">${(siswa.nama||'?').charAt(0)}</div>
      <div><p class="font-heading font-bold text-lg text-navy">${esc(siswa.nama||'-')}</p><p class="text-sm text-slate-400">Kelas : ${esc(siswa.kelas||'-')}</p></div>
    </div>
    <div class="card p-5 mb-5">
      ${sectionTitle('Informasi Anak')}
      ${rowKV('✓ Kehadiran', persenHadir+'%','text-leaf')}
      ${rowKV('! Pelanggaran', pelSnap.docs.length, pelSnap.docs.length?'text-gold':'text-slate-500')}
      ${rowKV('Rp Pembayaran', belumLunas? 'Ada Tunggakan':'Lunas', belumLunas?'text-danger':'text-brand')}
    </div>
    <div class="card p-5">
      ${sectionTitle('Notifikasi Terbaru', `<button onclick="navigate('notifikasi')" class="text-xs text-brand font-semibold">Lihat Semua ›</button>`)}
      ${recentAbsen ? `<div class="flex gap-3 items-start"><span class="text-xl">🔔</span><p class="text-sm text-slate-600">Anak Anda ${recentAbsen.status==='Hadir'?'hadir':recentAbsen.status.toLowerCase()} pada Jam ${recentAbsen.jam}, ${fmtDate(recentAbsen.tanggal)} pukul ${recentAbsen.waktu||'-'}</p></div>` : emptyState('Belum ada notifikasi')}
    </div>`;
}

/* =========================================================
   GENERIC CRUD TABLE (dipakai utk Siswa, Guru, Pelanggaran,
   Pembayaran, Jadwal, dan sebagai basis Rekap)
   ========================================================= */
function fieldInputHtml(f, val=''){
  const v = val===undefined||val===null ? '' : val;
  if(f.type==='select'){
    return `<select id="f_${f.key}" class="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm">
      ${f.options.map(o=>`<option value="${esc(o)}" ${o===v?'selected':''}>${esc(o)}</option>`).join('')}
    </select>`;
  }
  if(f.type==='textarea'){
    return `<textarea id="f_${f.key}" rows="2" class="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm">${esc(v)}</textarea>`;
  }
  if(f.type==='siswaSelect'){
    return `<select id="f_${f.key}" class="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm">
      ${CACHE.siswa.map(s=>`<option value="${s.id}" ${s.id===v?'selected':''}>${esc(s.nama)} — ${esc(s.kelas)}</option>`).join('')}
    </select>`;
  }
  return `<input id="f_${f.key}" type="${f.type||'text'}" value="${esc(v)}" ${f.required?'required':''}
    class="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm" />`;
}

function openFormModal({title, fields, initial={}, onSubmit}){
  const html = `
    <div class="flex items-center justify-between mb-4">
      <h3 class="font-heading font-bold text-navy">${title}</h3>
      <button onclick="closeModal()" class="text-slate-400 text-xl leading-none">✕</button>
    </div>
    <form id="generic-form" class="space-y-3 max-h-[65vh] overflow-y-auto pr-1">
      ${fields.map(f=>`<div><label class="text-xs font-semibold text-slate-500">${f.label}</label><div class="mt-1">${fieldInputHtml(f, initial[f.key])}</div></div>`).join('')}
    </form>
    <div class="flex gap-2 mt-4">
      ${btn('Batal',"closeModal()",'outline','flex-1')}
      <button id="save-form-btn" class="flex-1 bg-brand hover:bg-navy-light text-white rounded-xl py-2.5 text-sm font-semibold">Simpan</button>
    </div>`;
  openModal(html);
  document.getElementById('save-form-btn').addEventListener('click', async ()=>{
    const data = {};
    for(const f of fields){
      const el = document.getElementById('f_'+f.key);
      if(f.required && !el.value){ toast('Mohon lengkapi '+f.label,'error'); return; }
      data[f.key] = f.type==='number' ? Number(el.value||0) : el.value;
    }
    const saveBtn = document.getElementById('save-form-btn');
    saveBtn.disabled = true; saveBtn.textContent = 'Menyimpan…';
    try{ await onSubmit(data); closeModal(); }
    catch(err){ toast('Gagal menyimpan: '+err.message,'error'); saveBtn.disabled=false; saveBtn.textContent='Simpan'; }
  });
}

function confirmAction(msg, onYes){
  openModal(`
    <div class="text-center py-2">
      <div class="text-3xl mb-3">⚠️</div>
      <p class="text-sm text-slate-600 mb-5">${msg}</p>
      <div class="flex gap-2">
        ${btn('Batal',"closeModal()",'outline','flex-1')}
        <button id="confirm-yes-btn" class="flex-1 bg-danger text-white rounded-xl py-2.5 text-sm font-semibold">Ya, Lanjutkan</button>
      </div>
    </div>`);
  document.getElementById('confirm-yes-btn').addEventListener('click', async ()=>{ closeModal(); await onYes(); });
}

/**
 * Generic CRUD renderer.
 * opts: { collection, title, columns[{key,label,render?}], fields[], filters(optional kelas filter),
 *         canWrite(bool), exportFileName, docToRow(doc)->row, importRowToDoc(row)->doc|null, search(row)->string }
 */
async function renderCrudPage(opts){
  const content = document.getElementById('page-content');
  content.innerHTML = `<div class="text-center text-slate-400 py-16">Memuat data…</div>`;
  let query = db.collection(opts.collection);
  const snap = await query.get().catch(e=>{ console.error(e); return {docs:[]}; });
  let rows = snap.docs.map(d=> ({id:d.id, ...d.data()}));
  opts._allRows = rows;
  renderCrudTable(opts);
}

function renderCrudTable(opts){
  let rows = opts._allRows.slice();
  const kelasFilter = opts._kelasFilter || '';
  const searchTerm = (opts._search || '').toLowerCase();
  if(kelasFilter) rows = rows.filter(r=> r.kelas === kelasFilter);
  if(searchTerm) rows = rows.filter(r=> JSON.stringify(r).toLowerCase().includes(searchTerm));
  rows.sort((a,b)=> (a.nama||a.hari||'').localeCompare(b.nama||b.hari||''));

  const kelasOptions = CACHE.kelasList.map(k=>`<option value="${esc(k)}" ${k===kelasFilter?'selected':''}>${esc(k)}</option>`).join('');

  const content = document.getElementById(opts.container || 'page-content');
  content.innerHTML = `
    <div class="card p-4 mb-4 flex flex-col sm:flex-row sm:items-center gap-3">
      <input id="crud-search" placeholder="Cari ${opts.title.toLowerCase()}..." value="${esc(opts._search||'')}"
        class="flex-1 rounded-xl border border-slate-200 px-3 py-2.5 text-sm" />
      ${opts.hasKelasFilter ? `<select id="crud-kelas-filter" class="rounded-xl border border-slate-200 px-3 py-2.5 text-sm">
        <option value="">Semua Kelas</option>${kelasOptions}</select>` : ''}
      <div class="flex gap-2 flex-wrap">
        ${opts.canWrite ? btn('+ Tambah', `openCrudAdd('${opts._id}')`, 'primary') : ''}
        ${opts.canWrite && opts.excelFields ? btn('⬆ Upload Excel', `document.getElementById('crud-upload-${opts._id}').click()`, 'outline') : ''}
        ${opts.canWrite && opts.templateHeaders ? btn('📄 Template', `crudDownloadTemplate(${JSON.stringify(opts.templateHeaders)}, '${opts.templateFile||('template_'+opts.collection+'.xlsx')}')`, 'outline') : ''}
        ${btn('⬇ Unduh Excel', `crudExport('${opts._id}')`, 'outline')}
        ${btn('🖨 Cetak', `window.print()`, 'outline no-print')}
      </div>
      ${opts.excelFields ? `<input type="file" id="crud-upload-${opts._id}" class="file-input" accept=".xlsx,.xls,.csv" onchange="crudImport('${opts._id}', this.files[0])" />` : ''}
    </div>
    <div class="card p-0 overflow-x-auto">
      <table class="data-table">
        <thead><tr>${opts.columns.map(c=>`<th>${c.label}</th>`).join('')}${opts.canWrite?'<th>Aksi</th>':''}</tr></thead>
        <tbody>
          ${rows.length ? rows.map(r=>`<tr>${opts.columns.map(c=>`<td>${c.render? c.render(r) : esc(r[c.key])}</td>`).join('')}
            ${opts.canWrite?`<td class="whitespace-nowrap">
              <button onclick="openCrudEdit('${opts._id}','${r.id}')" class="text-brand text-xs font-semibold mr-3">Edit</button>
              <button onclick="crudDelete('${opts._id}','${r.id}')" class="text-danger text-xs font-semibold">Hapus</button></td>`:''}
          </tr>`).join('') : `<tr><td colspan="${opts.columns.length+1}">${emptyState('Belum ada data')}</td></tr>`}
        </tbody>
      </table>
    </div>`;

  document.getElementById('crud-search').addEventListener('input', (e)=>{ opts._search = e.target.value; renderCrudTable(opts); });
  const kf = document.getElementById('crud-kelas-filter');
  if(kf) kf.addEventListener('change', (e)=>{ opts._kelasFilter = e.target.value; renderCrudTable(opts); });
}

const CRUD_REGISTRY = {};
function registerCrud(opts){ opts._id = opts.collection+'_'+(opts.suffix||''); CRUD_REGISTRY[opts._id] = opts; return opts; }

window.openCrudAdd = function(id){
  const opts = CRUD_REGISTRY[id];
  openFormModal({ title:'Tambah '+opts.title, fields:opts.fields, initial: opts.defaultValue? opts.defaultValue() : {},
    onSubmit: async (data)=>{
      if(opts.beforeSave) opts.beforeSave(data);
      data._createdBy = currentUser.uid; data._createdByName = currentUser.nama||currentUser.email; data._createdAt = new Date().toISOString();
      const ref = await db.collection(opts.collection).add(data);
      opts._allRows.push({id:ref.id, ...data});
      toast('Data berhasil ditambahkan','success');
      renderCrudTable(opts);
      if(opts.onChange) opts.onChange();
    }});
};
window.openCrudEdit = function(id, rowId){
  const opts = CRUD_REGISTRY[id];
  const row = opts._allRows.find(r=>r.id===rowId);
  openFormModal({ title:'Edit '+opts.title, fields:opts.fields, initial:row,
    onSubmit: async (data)=>{
      if(opts.beforeSave) opts.beforeSave(data);
      await db.collection(opts.collection).doc(rowId).set(data, {merge:true});
      Object.assign(row, data);
      toast('Perubahan disimpan','success');
      renderCrudTable(opts);
      if(opts.onChange) opts.onChange();
    }});
};
window.crudDelete = function(id, rowId){
  const opts = CRUD_REGISTRY[id];
  confirmAction('Hapus data ini? Tindakan tidak bisa dibatalkan.', async ()=>{
    await db.collection(opts.collection).doc(rowId).delete();
    opts._allRows = opts._allRows.filter(r=>r.id!==rowId);
    toast('Data dihapus','success');
    renderCrudTable(opts);
    if(opts.onChange) opts.onChange();
  });
};
window.crudExport = function(id){
  const opts = CRUD_REGISTRY[id];
  const rows = opts._allRows.map(r=>{ const o={}; opts.columns.forEach(c=>{ o[c.label]= c.exportValue? c.exportValue(r) : r[c.key]; }); return o; });
  exportExcel(rows, `${opts.exportFileName||opts.collection}_${todayStr()}.xlsx`, opts.title);
};
window.crudImport = async function(id, file){
  if(!file) return;
  const opts = CRUD_REGISTRY[id];
  try{
    const json = await importExcel(file);
    if(!json.length){ toast('File Excel kosong','error'); return; }
    confirmAction(`Impor ${json.length} baris data dari Excel ke ${opts.title}?`, async ()=>{
      const batchSize = 400; let imported=0;
      for(let i=0;i<json.length;i+=batchSize){
        const chunk = json.slice(i,i+batchSize);
        const batch = db.batch();
        chunk.forEach(row=>{
          const doc = opts.importRowToDoc(row);
          if(doc){ const ref = db.collection(opts.collection).doc(); batch.set(ref, doc); imported++; }
        });
        await batch.commit();
      }
      toast(`${imported} baris berhasil diimpor`,'success');
      await preloadCache();
      renderPage(currentPage);
    });
  }catch(err){ toast('Gagal membaca file Excel: '+err.message,'error'); }
};
window.crudDownloadTemplate = function(headers, filename){
  exportExcel([headers.reduce((o,h)=>(o[h]='',o),{})], filename, 'Template');
};

/* =========================================================
   HALAMAN: DATA SISWA & GURU (+ Akun Login)  — admin & kepala
   ========================================================= */
let DATA_TAB = 'siswa';
async function pageData(){
  const canWrite = currentUser.role === 'admin';
  const content = document.getElementById('page-content');
  content.innerHTML = `
    <div class="flex gap-2 mb-4 overflow-x-auto">
      ${['siswa','guru'].concat(canWrite?['akun']:[]).map(t=>`
        <button onclick="switchDataTab('${t}')" class="px-4 py-2 rounded-xl text-sm font-semibold whitespace-nowrap ${DATA_TAB===t?'bg-navy text-white':'bg-white text-slate-500 border border-slate-200'}">
          ${t==='siswa'?'Data Siswa':t==='guru'?'Data Guru':'Akun Login'}</button>`).join('')}
    </div>
    <div id="data-tab-content"></div>`;
  renderDataTab();
}
window.switchDataTab = function(t){ DATA_TAB = t; pageData(); };

async function renderDataTab(){
  const canWrite = currentUser.role === 'admin';
  if(DATA_TAB === 'siswa'){
    const opts = registerCrud({
      collection:'siswa', suffix:'main', title:'Siswa', canWrite, hasKelasFilter:true, excelFields:true,
      exportFileName:'data_siswa', container:'data-tab-content',
      templateHeaders:['NIS','Nama','Kelas','JK','Nama Ortu/Wali','No. HP Ortu/Wali'], templateFile:'template_siswa.xlsx',
      columns:[
        {key:'nis', label:'NIS'}, {key:'nama', label:'Nama'}, {key:'kelas', label:'Kelas'},
        {key:'jk', label:'JK'}, {key:'namaOrtu', label:'Nama Ortu/Wali'}, {key:'noHpOrtu', label:'No. HP Ortu/Wali'},
      ],
      fields:[
        {key:'nis', label:'NIS', required:true}, {key:'nama', label:'Nama Lengkap', required:true},
        {key:'kelas', label:'Kelas', required:true}, {key:'jk', label:'Jenis Kelamin', type:'select', options:['L','P']},
        {key:'namaOrtu', label:'Nama Orang Tua/Wali'}, {key:'noHpOrtu', label:'No. HP Orang Tua/Wali'},
      ],
      importRowToDoc:(row)=> row.nama ? {nis:String(row.NIS||row.nis||''), nama:String(row.Nama||row.nama||''),
        kelas:String(row.Kelas||row.kelas||''), jk:String(row.JK||row.jk||'L'),
        namaOrtu:String(row['Nama Ortu/Wali']||row.namaOrtu||''), noHpOrtu:String(row['No. HP Ortu/Wali']||row.noHpOrtu||'')} : null,
      onChange: async ()=>{ await preloadCache(); }
    });
    opts._allRows = CACHE.siswa.slice();
    renderCrudTable(opts);
  } else if(DATA_TAB === 'guru'){
    const opts = registerCrud({
      collection:'guru', suffix:'main', title:'Guru', canWrite, excelFields:true, exportFileName:'data_guru', container:'data-tab-content',
      templateHeaders:['NIP','Nama','Mapel','Kelas Wali','No. HP'], templateFile:'template_guru.xlsx',
      columns:[
        {key:'nip', label:'NIP/NUPTK'}, {key:'nama', label:'Nama'}, {key:'mapel', label:'Mapel'},
        {key:'kelasAmpu', label:'Kelas Wali'}, {key:'noHp', label:'No. HP'},
      ],
      fields:[
        {key:'nip', label:'NIP/NUPTK'}, {key:'nama', label:'Nama Lengkap', required:true},
        {key:'mapel', label:'Mata Pelajaran', required:true}, {key:'kelasAmpu', label:'Kelas Wali (jika ada)'},
        {key:'noHp', label:'No. HP'},
      ],
      importRowToDoc:(row)=> row.nama||row.Nama ? {nip:String(row.NIP||row.nip||''), nama:String(row.Nama||row.nama||''),
        mapel:String(row.Mapel||row.mapel||''), kelasAmpu:String(row['Kelas Wali']||row.kelasAmpu||''), noHp:String(row['No. HP']||row.noHp||'')} : null,
      onChange: async ()=>{ await preloadCache(); }
    });
    opts._allRows = CACHE.guru.slice();
    renderCrudTable(opts);
  } else if(DATA_TAB === 'akun'){
    renderAkunLogin();
  }
}

async function renderAkunLogin(){
  const snap = await db.collection('users').get();
  const users = snap.docs.map(d=>({id:d.id, ...d.data()}));
  document.getElementById('data-tab-content').innerHTML = `
    <div class="card p-4 mb-4 flex justify-between items-center">
      <p class="text-sm text-slate-500">Buat akun login untuk Guru, Kepala Sekolah, Siswa, atau Wali Murid.</p>
      ${btn('+ Tambah Akun', 'openAkunModal()', 'primary')}
    </div>
    <div class="card p-0 overflow-x-auto">
      <table class="data-table">
        <thead><tr><th>Nama</th><th>Email</th><th>Peran</th><th>Terhubung ke</th><th>Aksi</th></tr></thead>
        <tbody>${users.length? users.map(u=>`<tr>
          <td>${esc(u.nama)}</td><td>${esc(u.email)}</td><td>${ROLE_LABEL[u.role]||u.role}</td>
          <td>${esc(u.kelas||u.linkedName||'-')}</td>
          <td><button onclick="akunDelete('${u.id}')" class="text-danger text-xs font-semibold">Hapus Peran</button></td>
        </tr>`).join('') : `<tr><td colspan="5">${emptyState('Belum ada akun')}</td></tr>`}</tbody>
      </table>
    </div>`;
}
window.akunDelete = function(uidToRemove){
  confirmAction('Hapus peran akun ini? (Login Firebase Auth tetap ada, hanya aksesnya yang dicabut)', async ()=>{
    await db.collection('users').doc(uidToRemove).delete();
    toast('Peran akun dihapus','success');
    renderAkunLogin();
  });
};
window.openAkunModal = function(){
  const siswaOpts = CACHE.siswa.map(s=>`<option value="${s.id}">${esc(s.nama)} - ${esc(s.kelas)}</option>`).join('');
  const guruOpts = CACHE.guru.map(g=>`<option value="${g.id}">${esc(g.nama)}</option>`).join('');
  openModal(`
    <div class="flex items-center justify-between mb-4"><h3 class="font-heading font-bold text-navy">Tambah Akun Login</h3>
      <button onclick="closeModal()" class="text-slate-400 text-xl">✕</button></div>
    <div class="space-y-3">
      <div><label class="text-xs font-semibold text-slate-500">Peran</label>
        <select id="ak-role" onchange="toggleAkunLinkField()" class="w-full mt-1 rounded-xl border border-slate-200 px-3 py-2.5 text-sm">
          <option value="guru">Guru</option><option value="kepala">Kepala Sekolah</option>
          <option value="siswa">Siswa</option><option value="wali">Wali Murid</option>
        </select></div>
      <div id="ak-link-field"><label class="text-xs font-semibold text-slate-500">Pilih Guru</label>
        <select id="ak-link" class="w-full mt-1 rounded-xl border border-slate-200 px-3 py-2.5 text-sm">${guruOpts}</select></div>
      <div><label class="text-xs font-semibold text-slate-500">Nama Tampilan</label>
        <input id="ak-nama" class="w-full mt-1 rounded-xl border border-slate-200 px-3 py-2.5 text-sm" /></div>
      <div><label class="text-xs font-semibold text-slate-500">Email</label>
        <input id="ak-email" type="email" class="w-full mt-1 rounded-xl border border-slate-200 px-3 py-2.5 text-sm" /></div>
      <div><label class="text-xs font-semibold text-slate-500">Kata Sandi Awal</label>
        <input id="ak-pw" type="text" placeholder="min. 6 karakter" class="w-full mt-1 rounded-xl border border-slate-200 px-3 py-2.5 text-sm" /></div>
    </div>
    <div class="flex gap-2 mt-4">${btn('Batal',"closeModal()",'outline','flex-1')}
      <button id="ak-save" class="flex-1 bg-brand hover:bg-navy-light text-white rounded-xl py-2.5 text-sm font-semibold">Buat Akun</button></div>
  `);
  window._akuruData = {siswaOpts, guruOpts};
  document.getElementById('ak-save').addEventListener('click', createAkunLogin);
};
window.toggleAkunLinkField = function(){
  const role = document.getElementById('ak-role').value;
  const wrap = document.getElementById('ak-link-field');
  if(role==='guru'){ wrap.classList.remove('hidden'); wrap.innerHTML = `<label class="text-xs font-semibold text-slate-500">Pilih Guru</label><select id="ak-link" class="w-full mt-1 rounded-xl border border-slate-200 px-3 py-2.5 text-sm">${CACHE.guru.map(g=>`<option value="${g.id}">${esc(g.nama)}</option>`).join('')}</select>`; }
  else if(role==='siswa' || role==='wali'){ wrap.classList.remove('hidden'); wrap.innerHTML = `<label class="text-xs font-semibold text-slate-500">Pilih Siswa</label><select id="ak-link" class="w-full mt-1 rounded-xl border border-slate-200 px-3 py-2.5 text-sm">${CACHE.siswa.map(s=>`<option value="${s.id}">${esc(s.nama)} - ${esc(s.kelas)}</option>`).join('')}</select>`; }
  else { wrap.classList.add('hidden'); }
};
/* =========================================================
   HALAMAN: PELANGGARAN (rekapPelanggaran utk admin/kepala, pelanggaran utk guru)
   ========================================================= */
async function pagePelanggaran(){
  const canWrite = currentUser.role !== 'kepala';
  const snap = await db.collection('pelanggaran').get().catch(()=>({docs:[]}));
  const opts = registerCrud({
    collection:'pelanggaran', suffix:'main', title:'Pelanggaran', canWrite, hasKelasFilter:true,
    exportFileName:'rekap_pelanggaran',
    columns:[
      {key:'tanggal', label:'Tanggal', render:r=>fmtDate(r.tanggal)},
      {key:'nama', label:'Nama Siswa'}, {key:'kelas', label:'Kelas'}, {key:'jenis', label:'Jenis Pelanggaran'},
      {key:'poin', label:'Poin'}, {key:'keterangan', label:'Keterangan'},
      {key:'_createdByName', label:'Dicatat Oleh'},
    ],
    fields:[
      {key:'siswaId', label:'Nama Siswa', type:'siswaSelect', required:true},
      {key:'tanggal', label:'Tanggal', type:'date', required:true},
      {key:'jenis', label:'Jenis Pelanggaran', type:'select', options:['Terlambat','Tidak Berseragam Lengkap','Tidak Mengerjakan Tugas','Membolos','Membawa HP','Merokok','Berkelahi','Lainnya']},
      {key:'poin', label:'Poin Pelanggaran', type:'number'},
      {key:'keterangan', label:'Keterangan', type:'textarea'},
    ],
    defaultValue:()=>({tanggal:todayStr()}),
    beforeSave:(data)=>{ const s = CACHE.siswa.find(x=>x.id===data.siswaId); if(s){ data.nama=s.nama; data.kelas=s.kelas; } },
  });
  opts._allRows = snap.docs.map(d=>({id:d.id, ...d.data()}));
  document.getElementById('page-content').innerHTML = `<div id="crud-host"></div>`;
  renderCrudTable(opts);
}

/* =========================================================
   HALAMAN: PEMBAYARAN / KEUANGAN
   ========================================================= */
async function pagePembayaran(){
  const canWrite = currentUser.role !== 'kepala';
  const snap = await db.collection('pembayaran').get().catch(()=>({docs:[]}));
  const opts = registerCrud({
    collection:'pembayaran', suffix:'main', title:'Pembayaran', canWrite, hasKelasFilter:true,
    exportFileName:'rekap_pembayaran',
    columns:[
      {key:'tanggal', label:'Tanggal', render:r=>fmtDate(r.tanggal)},
      {key:'nama', label:'Nama Siswa'}, {key:'kelas', label:'Kelas'}, {key:'jenis', label:'Jenis Pembayaran'},
      {key:'jumlah', label:'Jumlah (Rp)', render:r=> (r.jumlah||0).toLocaleString('id-ID')},
      {key:'status', label:'Status', render:r=> `<span class="badge ${r.status==='Lunas'?'badge-hadir':'badge-izin'}">${r.status}</span>`},
      {key:'_createdByName', label:'Dicatat Oleh'},
    ],
    fields:[
      {key:'siswaId', label:'Nama Siswa', type:'siswaSelect', required:true},
      {key:'tanggal', label:'Tanggal', type:'date', required:true},
      {key:'jenis', label:'Jenis Pembayaran', type:'select', options:JENIS_PEMBAYARAN_DEFAULT},
      {key:'jumlah', label:'Jumlah (Rp)', type:'number', required:true},
      {key:'status', label:'Status', type:'select', options:['Lunas','Belum Lunas','Cicilan']},
    ],
    defaultValue:()=>({tanggal:todayStr(), status:'Lunas'}),
    beforeSave:(data)=>{ const s = CACHE.siswa.find(x=>x.id===data.siswaId); if(s){ data.nama=s.nama; data.kelas=s.kelas; } },
  });
  opts._allRows = snap.docs.map(d=>({id:d.id, ...d.data()}));
  document.getElementById('page-content').innerHTML = `<div id="crud-host"></div>`;
  renderCrudTable(opts);
}

/* =========================================================
   HALAMAN: JADWAL PELAJARAN
   ========================================================= */
async function pageJadwal(){
  const canWrite = currentUser.role === 'admin';
  const snap = await db.collection('jadwal').get().catch(()=>({docs:[]}));
  const opts = registerCrud({
    collection:'jadwal', suffix:'main', title:'Jadwal Pelajaran', canWrite, hasKelasFilter:true, excelFields:true,
    exportFileName:'jadwal_pelajaran', templateHeaders:['Kelas','Hari','Jam Ke','Mapel','Guru'], templateFile:'template_jadwal.xlsx',
    columns:[
      {key:'kelas', label:'Kelas'}, {key:'hari', label:'Hari'}, {key:'jam', label:'Jam Ke'},
      {key:'mapel', label:'Mata Pelajaran'}, {key:'guruNama', label:'Guru'},
    ],
    fields:[
      {key:'kelas', label:'Kelas', required:true},
      {key:'hari', label:'Hari', type:'select', options:HARI},
      {key:'jam', label:'Jam Ke', type:'number', required:true},
      {key:'mapel', label:'Mata Pelajaran', required:true},
      {key:'guruId', label:'Guru Pengampu', type:'select', options:CACHE.guru.map(g=>g.nama)},
    ],
    importRowToDoc:(row)=> row.Kelas||row.kelas ? {kelas:String(row.Kelas||row.kelas||''), hari:String(row.Hari||row.hari||''),
      jam:Number(row['Jam Ke']||row.jam||1), mapel:String(row.Mapel||row.mapel||''), guruNama:String(row.Guru||row.guruNama||'')} : null,
    beforeSave:(data)=>{ const g = CACHE.guru.find(x=>x.nama===data.guruId); data.guruNama = g? g.nama : data.guruId; },
  });
  opts._allRows = snap.docs.map(d=>({id:d.id, ...d.data()}));
  renderCrudTable(opts);
}

/* =========================================================
   HALAMAN: REKAP ABSENSI (admin/kepala)
   ========================================================= */
let REKAP_ABSEN_FILTER = { tanggal: todayStr(), kelas:'', jam:'' };
async function pageRekapAbsen(){
  const content = document.getElementById('page-content');
  content.innerHTML = `<div class="text-center text-slate-400 py-16">Memuat data…</div>`;
  const snap = await db.collection('absensi').where('tanggal','==', REKAP_ABSEN_FILTER.tanggal).get().catch(()=>({docs:[]}));
  let rows = snap.docs.map(d=>({id:d.id, ...d.data()}));
  renderRekapAbsen(rows);
}
function renderRekapAbsen(rows){
  let filtered = rows.slice();
  if(REKAP_ABSEN_FILTER.kelas) filtered = filtered.filter(r=>r.kelas===REKAP_ABSEN_FILTER.kelas);
  if(REKAP_ABSEN_FILTER.jam) filtered = filtered.filter(r=> String(r.jam)===String(REKAP_ABSEN_FILTER.jam));
  filtered.sort((a,b)=> (a.nama||'').localeCompare(b.nama||''));
  const rekapCount = {Hadir:0,Izin:0,Sakit:0,Alpha:0};
  filtered.forEach(r=> rekapCount[r.status] = (rekapCount[r.status]||0)+1);

  document.getElementById('page-content').innerHTML = `
    <div class="card p-4 mb-4 grid grid-cols-2 sm:flex sm:items-center gap-3">
      <input type="date" id="ra-tanggal" value="${REKAP_ABSEN_FILTER.tanggal}" class="rounded-xl border border-slate-200 px-3 py-2.5 text-sm" />
      <select id="ra-kelas" class="rounded-xl border border-slate-200 px-3 py-2.5 text-sm">
        <option value="">Semua Kelas</option>${CACHE.kelasList.map(k=>`<option ${k===REKAP_ABSEN_FILTER.kelas?'selected':''}>${esc(k)}</option>`).join('')}
      </select>
      <select id="ra-jam" class="rounded-xl border border-slate-200 px-3 py-2.5 text-sm">
        <option value="">Semua Jam</option>${APP_SETTINGS.jamList.map(j=>`<option value="${j.jam}" ${String(j.jam)===String(REKAP_ABSEN_FILTER.jam)?'selected':''}>Jam ${j.jam} (${j.mulai}-${j.selesai})</option>`).join('')}
      </select>
      <div class="flex gap-2 col-span-2 sm:col-span-1 sm:ml-auto">
        ${btn('⬇ Unduh Excel', `exportRekapAbsen()`, 'outline')}
        ${btn('🖨 Cetak', `window.print()`, 'outline no-print')}
      </div>
    </div>
    <div class="grid grid-cols-4 gap-3 mb-4">
      ${statCard('green','✓', rekapCount.Hadir||0, 'Hadir')}
      ${statCard('amber','!', rekapCount.Izin||0, 'Izin')}
      ${statCard('purple','+', rekapCount.Sakit||0, 'Sakit')}
      ${statCard('navy','–', rekapCount.Alpha||0, 'Alpha')}
    </div>
    <div class="card p-0 overflow-x-auto">
      <table class="data-table">
        <thead><tr><th>No</th><th>Nama Siswa</th><th>Kelas</th><th>Jam</th><th>Status</th><th>Waktu</th><th>Dicatat Guru</th></tr></thead>
        <tbody>${filtered.length? filtered.map((r,i)=>`<tr><td>${i+1}</td><td>${esc(r.nama)}</td><td>${esc(r.kelas)}</td><td>${esc(r.jam)}</td>
          <td>${badgeStatus(r.status)}</td><td>${esc(r.waktu||'-')}</td><td>${esc(r.guruNama||'-')}</td></tr>`).join('') : `<tr><td colspan="7">${emptyState('Belum ada data absensi untuk filter ini')}</td></tr>`}</tbody>
      </table>
    </div>`;
  window._rekapAbsenRows = filtered;
  document.getElementById('ra-tanggal').addEventListener('change', e=>{ REKAP_ABSEN_FILTER.tanggal = e.target.value; pageRekapAbsen(); });
  document.getElementById('ra-kelas').addEventListener('change', e=>{ REKAP_ABSEN_FILTER.kelas = e.target.value; renderRekapAbsen(rows_cacheForFilter()); });
  document.getElementById('ra-jam').addEventListener('change', e=>{ REKAP_ABSEN_FILTER.jam = e.target.value; renderRekapAbsen(rows_cacheForFilter()); });
}
let LAST_REKAP_ABSEN_RAW = [];
function rows_cacheForFilter(){ return LAST_REKAP_ABSEN_RAW; }
// wrap pageRekapAbsen to cache raw rows for client-side re-filter without refetch
const _origPageRekapAbsen = pageRekapAbsen;
pageRekapAbsen = async function(){
  const snap = await db.collection('absensi').where('tanggal','==', REKAP_ABSEN_FILTER.tanggal).get().catch(()=>({docs:[]}));
  LAST_REKAP_ABSEN_RAW = snap.docs.map(d=>({id:d.id, ...d.data()}));
  renderRekapAbsen(LAST_REKAP_ABSEN_RAW);
};
window.exportRekapAbsen = function(){
  const rows = (window._rekapAbsenRows||[]).map(r=>({Tanggal:fmtDate(r.tanggal), Nama:r.nama, Kelas:r.kelas, Jam:r.jam, Status:r.status, Waktu:r.waktu||'', 'Dicatat Guru':r.guruNama||''}));
  exportExcel(rows, `rekap_absensi_${REKAP_ABSEN_FILTER.tanggal}.xlsx`, 'Rekap Absensi');
};

/* =========================================================
   HALAMAN: ABSEN SISWA (guru input per kelas & jam)
   ========================================================= */
let ABSEN_SISWA_STATE = { tanggal: todayStr(), kelas:'', jam:'1' };
async function pageAbsenSiswa(){
  if(!ABSEN_SISWA_STATE.kelas) ABSEN_SISWA_STATE.kelas = currentUser.kelasAmpu || CACHE.kelasList[0] || '';
  await renderAbsenSiswaForm();
}
async function renderAbsenSiswaForm(){
  const siswaKelas = CACHE.siswa.filter(s=> s.kelas === ABSEN_SISWA_STATE.kelas);
  const content = document.getElementById('page-content');
  content.innerHTML = `
    <div class="card p-4 mb-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
      <div><label class="text-xs font-semibold text-slate-500">Tanggal</label>
        <input type="date" id="as-tanggal" value="${ABSEN_SISWA_STATE.tanggal}" class="w-full mt-1 rounded-xl border border-slate-200 px-3 py-2.5 text-sm" /></div>
      <div><label class="text-xs font-semibold text-slate-500">Kelas</label>
        <select id="as-kelas" class="w-full mt-1 rounded-xl border border-slate-200 px-3 py-2.5 text-sm">
          ${CACHE.kelasList.map(k=>`<option ${k===ABSEN_SISWA_STATE.kelas?'selected':''}>${esc(k)}</option>`).join('')}</select></div>
      <div><label class="text-xs font-semibold text-slate-500">Jam Pelajaran</label>
        <select id="as-jam" class="w-full mt-1 rounded-xl border border-slate-200 px-3 py-2.5 text-sm">
          ${APP_SETTINGS.jamList.map(j=>`<option value="${j.jam}" ${String(j.jam)===ABSEN_SISWA_STATE.jam?'selected':''}>Jam : ${j.jam} (${j.mulai} - ${j.selesai})</option>`).join('')}</select></div>
    </div>
    <div class="card p-0 overflow-x-auto mb-4">
      <table class="data-table">
        <thead><tr><th>No</th><th>Nama Siswa</th><th>Status</th></tr></thead>
        <tbody id="as-tbody">${siswaKelas.length? siswaKelas.map((s,i)=>`<tr><td>${i+1}</td><td>${esc(s.nama)}</td><td>
          <div class="flex gap-1.5 flex-wrap" data-siswa="${s.id}">
            ${STATUS_ABSEN.map(st=>`<button onclick="setAbsenStatus('${s.id}','${st}')" data-status-btn="${st}"
              class="absen-status-btn px-2.5 py-1.5 rounded-lg text-xs font-semibold border border-slate-200 text-slate-500">${st}</button>`).join('')}
          </div></td></tr>`).join('') : `<tr><td colspan="3">${emptyState('Tidak ada siswa di kelas ini')}</td></tr>`}</tbody>
      </table>
    </div>
    <div class="card p-4 bg-amber-50 border border-amber-100 flex items-start gap-3 mb-4">
      <span class="text-lg">ℹ️</span><p class="text-xs text-amber-800">Siswa yang terlambat tetap bisa absen meski absen sudah dikirim ke admin. Anda bisa mengubah status kapan saja.</p>
    </div>
    <button onclick="kirimAbsen()" class="w-full bg-brand hover:bg-navy-light text-white rounded-xl py-3 font-semibold shadow-soft">📨 Kirim Absen</button>
  `;
  window._absenPending = {};
  await loadExistingAbsen();
  document.getElementById('as-tanggal').addEventListener('change', e=>{ ABSEN_SISWA_STATE.tanggal=e.target.value; renderAbsenSiswaForm(); });
  document.getElementById('as-kelas').addEventListener('change', e=>{ ABSEN_SISWA_STATE.kelas=e.target.value; renderAbsenSiswaForm(); });
  document.getElementById('as-jam').addEventListener('change', e=>{ ABSEN_SISWA_STATE.jam=e.target.value; renderAbsenSiswaForm(); });
}
async function loadExistingAbsen(){
  const siswaKelas = CACHE.siswa.filter(s=> s.kelas === ABSEN_SISWA_STATE.kelas);
  if(!siswaKelas.length) return;
  const snap = await db.collection('absensi')
    .where('tanggal','==', ABSEN_SISWA_STATE.tanggal).where('kelas','==', ABSEN_SISWA_STATE.kelas).get().catch(()=>({docs:[]}));
  snap.docs.forEach(d=>{
    const data = d.data();
    if(String(data.jam) === String(ABSEN_SISWA_STATE.jam)) markStatusUI(data.siswaId, data.status);
  });
}
function markStatusUI(siswaId, status){
  const wrap = document.querySelector(`[data-siswa="${siswaId}"]`);
  if(!wrap) return;
  wrap.querySelectorAll('.absen-status-btn').forEach(b=>{
    const active = b.getAttribute('data-status-btn') === status;
    b.className = 'absen-status-btn px-2.5 py-1.5 rounded-lg text-xs font-semibold border ' +
      (active ? statusActiveClass(status) : 'border-slate-200 text-slate-500');
  });
}
function statusActiveClass(status){
  return {Hadir:'bg-leaf border-leaf text-white', Izin:'bg-gold border-gold text-white', Sakit:'bg-grape border-grape text-white', Alpha:'bg-slate-500 border-slate-500 text-white'}[status];
}
window.setAbsenStatus = function(siswaId, status){
  markStatusUI(siswaId, status);
  const s = CACHE.siswa.find(x=>x.id===siswaId);
  window._absenPending[siswaId] = {
    siswaId, nama:s.nama, kelas:s.kelas, tanggal:ABSEN_SISWA_STATE.tanggal, jam:Number(ABSEN_SISWA_STATE.jam),
    status, waktu: new Date().toLocaleTimeString('id-ID',{hour:'2-digit',minute:'2-digit'}),
    guruId: currentUser.uid, guruNama: currentUser.nama || currentUser.email,
  };
};
window.kirimAbsen = async function(){
  const pending = Object.values(window._absenPending||{});
  if(!pending.length){ toast('Belum ada status yang dipilih','error'); return; }
  try{
    const batch = db.batch();
    pending.forEach(rec=>{
      const docId = `${rec.tanggal}_${rec.jam}_${rec.siswaId}`;
      batch.set(db.collection('absensi').doc(docId), rec, {merge:true});
    });
    await batch.commit();
    toast(`Absen terkirim untuk ${pending.length} siswa`,'success');
    window._absenPending = {};
  }catch(err){ toast('Gagal mengirim absen: '+err.message,'error'); }
};

/* =========================================================
   HALAMAN: ABSEN GURU (self check-in — tidak bisa absenkan guru lain)
   ========================================================= */
async function pageAbsenGuru(){
  const docId = `${todayStr()}_${currentUser.uid}`;
  const doc = await db.collection('absensiGuru').doc(docId).get().catch(()=>null);
  const already = doc && doc.exists ? doc.data() : null;
  const riwayatSnap = await db.collection('absensiGuru').where('guruId','==', currentUser.uid).get().catch(()=>({docs:[]}));
  const riwayat = riwayatSnap.docs.map(d=>d.data()).sort((a,b)=>(b.tanggal||'').localeCompare(a.tanggal||'')).slice(0,15);
  document.getElementById('page-content').innerHTML = `
    <div class="card p-6 text-center mb-5">
      <div class="text-4xl mb-2">🧑‍🏫</div>
      <p class="font-heading font-bold text-navy text-lg">${esc(currentUser.nama||currentUser.email)}</p>
      <p class="text-sm text-slate-400 mb-4">${fmtDate(todayStr())}</p>
      ${already
        ? `<div class="inline-block">${badgeStatus(already.status)}</div><p class="text-xs text-slate-400 mt-2">Absen tercatat pukul ${already.waktu}</p>`
        : `<div class="flex gap-2 justify-center flex-wrap">
            ${STATUS_ABSEN.map(st=>`<button onclick="absenGuruNow('${st}')" class="px-4 py-2.5 rounded-xl text-sm font-semibold border border-slate-200 hover:bg-slate-50">${st}</button>`).join('')}
          </div>`}
    </div>
    <div class="card p-5">
      ${sectionTitle('Riwayat Absen Anda')}
      <table class="data-table"><thead><tr><th>Tanggal</th><th>Status</th><th>Waktu</th></tr></thead>
      <tbody>${riwayat.length? riwayat.map(r=>`<tr><td>${fmtDate(r.tanggal)}</td><td>${badgeStatus(r.status)}</td><td>${r.waktu}</td></tr>`).join('') : `<tr><td colspan="3">${emptyState('Belum ada riwayat')}</td></tr>`}</tbody></table>
    </div>`;
}
window.absenGuruNow = async function(status){
  try{
    const docId = `${todayStr()}_${currentUser.uid}`;
    await db.collection('absensiGuru').doc(docId).set({
      guruId: currentUser.uid, guruNama: currentUser.nama||currentUser.email, tanggal: todayStr(), status,
      waktu: new Date().toLocaleTimeString('id-ID',{hour:'2-digit',minute:'2-digit'}),
    });
    toast('Absen berhasil dikirim ke admin','success');
    pageAbsenGuru();
  }catch(err){ toast('Gagal absen: '+err.message,'error'); }
};

/* =========================================================
   HALAMAN: REKAP NILAI (admin/kepala)
   ========================================================= */
let REKAP_NILAI_FILTER = { kelas:'', jenis:'' };
async function pageRekapNilai(){
  const snap = await db.collection('nilai').get().catch(()=>({docs:[]}));
  window._nilaiRaw = snap.docs.map(d=>({id:d.id, ...d.data()}));
  renderRekapNilai();
}
function renderRekapNilai(){
  let rows = (window._nilaiRaw||[]).slice();
  if(REKAP_NILAI_FILTER.kelas) rows = rows.filter(r=>r.kelas===REKAP_NILAI_FILTER.kelas);
  if(REKAP_NILAI_FILTER.jenis) rows = rows.filter(r=>r.jenis===REKAP_NILAI_FILTER.jenis);
  rows.sort((a,b)=>(a.nama||'').localeCompare(b.nama||''));
  document.getElementById('page-content').innerHTML = `
    <div class="card p-4 mb-4 flex flex-wrap gap-3">
      <select id="rn-kelas" class="rounded-xl border border-slate-200 px-3 py-2.5 text-sm">
        <option value="">Semua Kelas</option>${CACHE.kelasList.map(k=>`<option ${k===REKAP_NILAI_FILTER.kelas?'selected':''}>${esc(k)}</option>`).join('')}</select>
      <select id="rn-jenis" class="rounded-xl border border-slate-200 px-3 py-2.5 text-sm">
        <option value="">Semua Jenis</option>${JENIS_NILAI.map(j=>`<option ${j===REKAP_NILAI_FILTER.jenis?'selected':''}>${j}</option>`).join('')}</select>
      <div class="flex gap-2 ml-auto">${btn('⬇ Unduh Excel','exportRekapNilai()','outline')}${btn('🖨 Cetak','window.print()','outline no-print')}</div>
    </div>
    <div class="card p-0 overflow-x-auto">
      <table class="data-table"><thead><tr><th>Nama</th><th>Kelas</th><th>Mapel</th><th>Jenis</th><th>Nilai</th><th>Guru</th></tr></thead>
      <tbody>${rows.length? rows.map(r=>`<tr><td>${esc(r.nama)}</td><td>${esc(r.kelas)}</td><td>${esc(r.mapel)}</td><td>${esc(r.jenis)}</td><td class="font-bold">${esc(r.nilai)}</td><td>${esc(r.guruNama||'-')}</td></tr>`).join('') : `<tr><td colspan="6">${emptyState('Belum ada data nilai')}</td></tr>`}</tbody></table>
    </div>`;
  window._rekapNilaiRows = rows;
  document.getElementById('rn-kelas').addEventListener('change', e=>{ REKAP_NILAI_FILTER.kelas=e.target.value; renderRekapNilai(); });
  document.getElementById('rn-jenis').addEventListener('change', e=>{ REKAP_NILAI_FILTER.jenis=e.target.value; renderRekapNilai(); });
}
window.exportRekapNilai = function(){
  const rows = (window._rekapNilaiRows||[]).map(r=>({Nama:r.nama, Kelas:r.kelas, Mapel:r.mapel, Jenis:r.jenis, Nilai:r.nilai, Guru:r.guruNama||''}));
  exportExcel(rows, `rekap_nilai_${todayStr()}.xlsx`, 'Rekap Nilai');
};

/* =========================================================
   HALAMAN: INPUT NILAI (guru)
   ========================================================= */
let NILAI_INPUT_STATE = { kelas:'', mapel:'', jenis:'PT1' };
async function pageNilai(){
  if(!NILAI_INPUT_STATE.kelas) NILAI_INPUT_STATE.kelas = currentUser.kelasAmpu || CACHE.kelasList[0] || '';
  if(!NILAI_INPUT_STATE.mapel) NILAI_INPUT_STATE.mapel = currentUser.mapel || '';
  await renderNilaiInputForm();
}
async function renderNilaiInputForm(){
  const siswaKelas = CACHE.siswa.filter(s=> s.kelas === NILAI_INPUT_STATE.kelas);
  document.getElementById('page-content').innerHTML = `
    <div class="card p-4 mb-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
      <div><label class="text-xs font-semibold text-slate-500">Kelas</label>
        <select id="ni-kelas" class="w-full mt-1 rounded-xl border border-slate-200 px-3 py-2.5 text-sm">${CACHE.kelasList.map(k=>`<option ${k===NILAI_INPUT_STATE.kelas?'selected':''}>${esc(k)}</option>`).join('')}</select></div>
      <div><label class="text-xs font-semibold text-slate-500">Mata Pelajaran</label>
        <input id="ni-mapel" value="${esc(NILAI_INPUT_STATE.mapel)}" placeholder="Mis. Matematika" class="w-full mt-1 rounded-xl border border-slate-200 px-3 py-2.5 text-sm" /></div>
      <div><label class="text-xs font-semibold text-slate-500">Jenis Nilai</label>
        <select id="ni-jenis" class="w-full mt-1 rounded-xl border border-slate-200 px-3 py-2.5 text-sm">${JENIS_NILAI.map(j=>`<option ${j===NILAI_INPUT_STATE.jenis?'selected':''}>${j}</option>`).join('')}</select></div>
    </div>
    <div class="card p-0 overflow-x-auto mb-4">
      <table class="data-table"><thead><tr><th>No</th><th>Nama Siswa</th><th>Nilai (0-100)</th></tr></thead>
      <tbody>${siswaKelas.length? siswaKelas.map((s,i)=>`<tr><td>${i+1}</td><td>${esc(s.nama)}</td>
        <td><input type="number" min="0" max="100" data-nilai-siswa="${s.id}" class="w-24 rounded-lg border border-slate-200 px-2 py-1.5 text-sm" /></td></tr>`).join('') : `<tr><td colspan="3">${emptyState('Tidak ada siswa di kelas ini')}</td></tr>`}</tbody></table>
    </div>
    <button onclick="simpanNilai()" class="w-full bg-brand hover:bg-navy-light text-white rounded-xl py-3 font-semibold shadow-soft">💾 Simpan Nilai</button>
  `;
  await loadExistingNilai();
  document.getElementById('ni-kelas').addEventListener('change', e=>{ NILAI_INPUT_STATE.kelas=e.target.value; renderNilaiInputForm(); });
  document.getElementById('ni-mapel').addEventListener('change', e=>{ NILAI_INPUT_STATE.mapel=e.target.value; });
  document.getElementById('ni-jenis').addEventListener('change', e=>{ NILAI_INPUT_STATE.jenis=e.target.value; renderNilaiInputForm(); });
}
async function loadExistingNilai(){
  if(!NILAI_INPUT_STATE.mapel) return;
  const snap = await db.collection('nilai').where('kelas','==',NILAI_INPUT_STATE.kelas).where('jenis','==',NILAI_INPUT_STATE.jenis).get().catch(()=>({docs:[]}));
  snap.docs.forEach(d=>{
    const data = d.data();
    if(data.mapel===NILAI_INPUT_STATE.mapel){
      const el = document.querySelector(`[data-nilai-siswa="${data.siswaId}"]`);
      if(el) el.value = data.nilai;
    }
  });
}
window.simpanNilai = async function(){
  const mapel = document.getElementById('ni-mapel').value.trim();
  if(!mapel){ toast('Isi nama mata pelajaran dahulu','error'); return; }
  const inputs = document.querySelectorAll('[data-nilai-siswa]');
  const batch = db.batch(); let count=0;
  inputs.forEach(inp=>{
    if(inp.value===''){ return; }
    const siswaId = inp.getAttribute('data-nilai-siswa');
    const s = CACHE.siswa.find(x=>x.id===siswaId);
    const docId = `${NILAI_INPUT_STATE.kelas}_${mapel}_${NILAI_INPUT_STATE.jenis}_${siswaId}`.replace(/\s+/g,'-');
    batch.set(db.collection('nilai').doc(docId), {
      siswaId, nama:s.nama, kelas:s.kelas, mapel, jenis:NILAI_INPUT_STATE.jenis,
      nilai:Number(inp.value), guruId:currentUser.uid, guruNama:currentUser.nama||currentUser.email, tanggal:todayStr(),
    }, {merge:true});
    count++;
  });
  if(!count){ toast('Belum ada nilai yang diisi','error'); return; }
  try{ await batch.commit(); toast(`Nilai ${count} siswa berhasil disimpan`,'success'); }
  catch(err){ toast('Gagal menyimpan: '+err.message,'error'); }
};

/* =========================================================
   HALAMAN: PENGATURAN APLIKASI (admin)
   ========================================================= */
async function pagePengaturan(){
  document.getElementById('page-content').innerHTML = `
    <div class="space-y-5">
      <div class="card p-5">
        ${sectionTitle('Info Login & Logo')}
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div><label class="text-xs font-semibold text-slate-500">Nama Sekolah</label>
            <input id="pg-nama" value="${esc(APP_SETTINGS.namaSekolah)}" class="w-full mt-1 rounded-xl border border-slate-200 px-3 py-2.5 text-sm" /></div>
          <div><label class="text-xs font-semibold text-slate-500">Logo (emoji / simbol singkat)</label>
            <input id="pg-logo" value="${esc(APP_SETTINGS.logo)}" maxlength="4" class="w-full mt-1 rounded-xl border border-slate-200 px-3 py-2.5 text-sm" /></div>
        </div>
        <div class="mt-3">${btn('💾 Simpan Info','simpanInfoApp()','primary')}</div>
      </div>

      <div class="card p-5">
        ${sectionTitle('Warna Aplikasi')}
        <div class="grid grid-cols-2 gap-3">
          <div><label class="text-xs font-semibold text-slate-500">Warna Utama</label>
            <input id="pg-c1" type="color" value="${APP_SETTINGS.primary}" class="w-full mt-1 h-11 rounded-xl border border-slate-200" /></div>
          <div><label class="text-xs font-semibold text-slate-500">Warna Sekunder</label>
            <input id="pg-c2" type="color" value="${APP_SETTINGS.primary2}" class="w-full mt-1 h-11 rounded-xl border border-slate-200" /></div>
        </div>
        <div class="mt-3">${btn('💾 Simpan Warna','simpanWarnaApp()','primary')}</div>
      </div>

      <div class="card p-5">
        ${sectionTitle('Jam Pelajaran (Jam 1, 2, 3)')}
        <div class="space-y-2">
          ${APP_SETTINGS.jamList.map((j,i)=>`<div class="grid grid-cols-3 gap-2 items-center">
            <span class="text-sm font-semibold text-slate-600">Jam ${j.jam}</span>
            <input type="time" id="pg-jam-${i}-mulai" value="${j.mulai}" class="rounded-xl border border-slate-200 px-3 py-2 text-sm" />
            <input type="time" id="pg-jam-${i}-selesai" value="${j.selesai}" class="rounded-xl border border-slate-200 px-3 py-2 text-sm" />
          </div>`).join('')}
        </div>
        <div class="mt-3">${btn('💾 Simpan Jam Pelajaran','simpanJamApp()','primary')}</div>
      </div>

      <div class="card p-5">
        ${sectionTitle('Pencadangan Data (Backup)')}
        <p class="text-sm text-slate-500 mb-3">Unduh seluruh data (siswa, guru, absensi, nilai, pelanggaran, pembayaran, jadwal) dalam satu file Excel sebagai cadangan.</p>
        ${btn('⬇ Backup Sekarang','backupSemuaData()','success')}
      </div>
    </div>`;
}
window.simpanInfoApp = async function(){
  APP_SETTINGS.namaSekolah = document.getElementById('pg-nama').value.trim() || APP_SETTINGS.namaSekolah;
  APP_SETTINGS.logo = document.getElementById('pg-logo').value.trim() || '🕌';
  await db.collection('settings').doc('app').set(APP_SETTINGS, {merge:true});
  applyTheme(); toast('Info aplikasi disimpan','success');
};
window.simpanWarnaApp = async function(){
  APP_SETTINGS.primary = document.getElementById('pg-c1').value;
  APP_SETTINGS.primary2 = document.getElementById('pg-c2').value;
  await db.collection('settings').doc('app').set(APP_SETTINGS, {merge:true});
  applyTheme(); toast('Warna aplikasi disimpan','success');
};
window.simpanJamApp = async function(){
  APP_SETTINGS.jamList = APP_SETTINGS.jamList.map((j,i)=>({jam:j.jam,
    mulai: document.getElementById(`pg-jam-${i}-mulai`).value, selesai: document.getElementById(`pg-jam-${i}-selesai`).value}));
  await db.collection('settings').doc('app').set(APP_SETTINGS, {merge:true});
  toast('Jam pelajaran disimpan','success');
};
window.backupSemuaData = async function(){
  toast('Menyiapkan backup…');
  const cols = ['siswa','guru','absensi','absensiGuru','nilai','pelanggaran','pembayaran','jadwal'];
  const sheets = [];
  for(const c of cols){
    const snap = await db.collection(c).get().catch(()=>({docs:[]}));
    sheets.push({name:c, rows: snap.docs.map(d=>({id:d.id, ...d.data()}))});
  }
  exportExcelMultiSheet(sheets, `backup_eabsen_${todayStr()}.xlsx`);
};

/* =========================================================
   HALAMAN: SISWA — RIWAYAT & PROFIL
   ========================================================= */
async function pageRiwayat(){
  const sId = currentUser.siswaId;
  const [absenSnap, nilaiSnap, pelSnap] = await Promise.all([
    db.collection('absensi').where('siswaId','==', sId||'-').get().catch(()=>({docs:[]})),
    db.collection('nilai').where('siswaId','==', sId||'-').get().catch(()=>({docs:[]})),
    db.collection('pelanggaran').where('siswaId','==', sId||'-').get().catch(()=>({docs:[]})),
  ]);
  const absen = absenSnap.docs.map(d=>d.data()).sort((a,b)=>(b.tanggal||'').localeCompare(a.tanggal||''));
  const nilai = nilaiSnap.docs.map(d=>d.data());
  const pel = pelSnap.docs.map(d=>d.data()).sort((a,b)=>(b.tanggal||'').localeCompare(a.tanggal||''));
  document.getElementById('page-content').innerHTML = `
    <div class="card p-5 mb-5">
      ${sectionTitle('Riwayat Kehadiran')}
      <table class="data-table"><thead><tr><th>Tanggal</th><th>Jam</th><th>Status</th></tr></thead>
      <tbody>${absen.length? absen.slice(0,30).map(r=>`<tr><td>${fmtDate(r.tanggal)}</td><td>${r.jam}</td><td>${badgeStatus(r.status)}</td></tr>`).join('') : `<tr><td colspan="3">${emptyState('Belum ada data')}</td></tr>`}</tbody></table>
    </div>
    <div class="card p-5 mb-5">
      ${sectionTitle('Riwayat Nilai')}
      <table class="data-table"><thead><tr><th>Mapel</th><th>Jenis</th><th>Nilai</th></tr></thead>
      <tbody>${nilai.length? nilai.map(r=>`<tr><td>${esc(r.mapel)}</td><td>${esc(r.jenis)}</td><td class="font-bold">${esc(r.nilai)}</td></tr>`).join('') : `<tr><td colspan="3">${emptyState('Belum ada data')}</td></tr>`}</tbody></table>
    </div>
    <div class="card p-5">
      ${sectionTitle('Riwayat Pelanggaran')}
      <table class="data-table"><thead><tr><th>Tanggal</th><th>Jenis</th><th>Poin</th></tr></thead>
      <tbody>${pel.length? pel.map(r=>`<tr><td>${fmtDate(r.tanggal)}</td><td>${esc(r.jenis)}</td><td>${esc(r.poin||0)}</td></tr>`).join('') : `<tr><td colspan="3">${emptyState('Tidak ada pelanggaran. Pertahankan!')}</td></tr>`}</tbody></table>
    </div>`;
}
async function pageProfil(){
  const sId = currentUser.siswaId;
  const siswa = sId ? CACHE.siswa.find(s=>s.id===sId) : null;
  document.getElementById('page-content').innerHTML = `
    <div class="card p-6 text-center mb-5">
      <div class="w-20 h-20 mx-auto rounded-full bg-navy text-white flex items-center justify-center text-3xl font-heading font-bold mb-3">${(currentUser.nama||'?').charAt(0)}</div>
      <p class="font-heading font-bold text-lg text-navy">${esc(currentUser.nama||'-')}</p>
      <p class="text-sm text-slate-400">${ROLE_LABEL[currentUser.role]}</p>
    </div>
    <div class="card p-5">
      ${rowKV('Email', esc(currentUser.email))}
      ${siswa? rowKV('NIS', esc(siswa.nis)) : ''}
      ${siswa? rowKV('Kelas', esc(siswa.kelas)) : ''}
      ${siswa? rowKV('Nama Orang Tua/Wali', esc(siswa.namaOrtu||'-')) : ''}
    </div>
    <button onclick="doLogout()" class="w-full mt-5 bg-red-50 text-danger rounded-xl py-3 font-semibold">⎋ Keluar Akun</button>`;
}

/* =========================================================
   HALAMAN: WALI MURID — NOTIFIKASI
   ========================================================= */
async function pageNotifikasi(){
  const sId = currentUser.siswaId;
  const [absenSnap, pelSnap, bayarSnap] = await Promise.all([
    db.collection('absensi').where('siswaId','==', sId||'-').get().catch(()=>({docs:[]})),
    db.collection('pelanggaran').where('siswaId','==', sId||'-').get().catch(()=>({docs:[]})),
    db.collection('pembayaran').where('siswaId','==', sId||'-').get().catch(()=>({docs:[]})),
  ]);
  const items = [
    ...absenSnap.docs.map(d=>({type:'absen', ...d.data()})),
    ...pelSnap.docs.map(d=>({type:'pelanggaran', ...d.data()})),
    ...bayarSnap.docs.map(d=>({type:'pembayaran', ...d.data()})),
  ].sort((a,b)=>(b.tanggal||'').localeCompare(a.tanggal||'')).slice(0,30);
  document.getElementById('page-content').innerHTML = `
    <div class="card p-5">
      ${sectionTitle('Semua Notifikasi')}
      <div class="divide-y divide-slate-50">
        ${items.length? items.map(it=>{
          let icon='🔔', text='';
          if(it.type==='absen') text = `Anak Anda ${it.status==='Hadir'?'hadir':it.status.toLowerCase()} pada Jam ${it.jam}, ${fmtDate(it.tanggal)} pukul ${it.waktu||'-'}`;
          if(it.type==='pelanggaran'){ icon='⚠️'; text = `Tercatat pelanggaran: ${it.jenis} pada ${fmtDate(it.tanggal)}`; }
          if(it.type==='pembayaran'){ icon='💰'; text = `Pembayaran ${it.jenis} sebesar Rp${(it.jumlah||0).toLocaleString('id-ID')} — ${it.status}`; }
          return `<div class="flex gap-3 items-start py-3"><span class="text-lg">${icon}</span><p class="text-sm text-slate-600">${text}</p></div>`;
        }).join('') : emptyState('Belum ada notifikasi')}
      </div>
    </div>`;
}

async function createAkunLogin(){
  const role = document.getElementById('ak-role').value;
  const nama = document.getElementById('ak-nama').value.trim();
  const email = document.getElementById('ak-email').value.trim();
  const pw = document.getElementById('ak-pw').value;
  if(!nama || !email || pw.length<6){ toast('Lengkapi semua data (sandi min. 6 karakter)','error'); return; }
  const btnEl = document.getElementById('ak-save'); btnEl.disabled=true; btnEl.textContent='Membuat…';
  try{
    const cred = await secondaryAuth.createUserWithEmailAndPassword(email, pw);
    const docData = {role, nama, email};
    if(role==='guru'){ const g = CACHE.guru.find(x=>x.id===document.getElementById('ak-link').value); docData.guruId=g.id; docData.linkedName=g.nama; docData.kelasAmpu=g.kelasAmpu||''; docData.mapel=g.mapel||''; }
    if(role==='siswa'){ const s = CACHE.siswa.find(x=>x.id===document.getElementById('ak-link').value); docData.siswaId=s.id; docData.kelas=s.kelas; docData.linkedName=s.nama; }
    if(role==='wali'){ const s = CACHE.siswa.find(x=>x.id===document.getElementById('ak-link').value); docData.siswaId=s.id; docData.kelas=s.kelas; docData.linkedName=s.nama; }
    await db.collection('users').doc(cred.user.uid).set(docData);
    await secondaryAuth.signOut();
    toast('Akun berhasil dibuat','success');
    closeModal();
    renderAkunLogin();
  }catch(err){
    toast('Gagal membuat akun: '+err.message,'error');
    btnEl.disabled=false; btnEl.textContent='Buat Akun';
  }
}

/* =========================================================
   ALIAS & ROUTER
   ========================================================= */
async function pageKeuangan(){ await pagePembayaran(); }

Object.assign(PAGE_RENDERERS, {
  dasbor: ()=>{
    if(currentUser.role==='admin') return dashAdmin();
    if(currentUser.role==='kepala') return dashKepala();
    if(currentUser.role==='guru') return dashGuru();
    if(currentUser.role==='siswa') return dashSiswa();
    if(currentUser.role==='wali') return dashWali();
  },
  data: pageData,
  rekapAbsen: pageRekapAbsen,
  rekapNilai: pageRekapNilai,
  rekapPelanggaran: pagePelanggaran,
  rekapPembayaran: pagePembayaran,
  jadwal: pageJadwal,
  pengaturan: pagePengaturan,
  absenSiswa: pageAbsenSiswa,
  absenGuru: pageAbsenGuru,
  nilai: pageNilai,
  pelanggaran: pagePelanggaran,
  keuangan: pageKeuangan,
  riwayat: pageRiwayat,
  profil: pageProfil,
  notifikasi: pageNotifikasi,
});
