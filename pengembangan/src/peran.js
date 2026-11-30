/* ===== PERAN PENGGUNA, MODE LATIHAN, DAN MASUKAN (6.2.0) =====
   Peran hanya mengubah petunjuk dan jalan pintas. Peran tidak mengubah wewenang klinis: rencana tetap mengikuti
   tenaga kesehatan yang menangani pasien, dan aplikasi tetap tidak menentukan tekstur atau kekentalan. */
const ROLES={pengasuh:'Pengasuh',keluarga:'Keluarga pasien',perawat:'Perawat',gizi:'Ahli gizi',plp:'Tendik PLP Poltekkes'};
const ROLE_TXT={
 pengasuh:{lead:'SANTAP adalah buku rawat di HP untuk keluarga yang merawat penyintas stroke di rumah. Catat minum, makan, dan perawatan mulut setiap hari, lalu bawa ringkasannya saat kontrol.',
  steps:['<b>Salin rencana</b> dari tenaga kesehatan: tekstur makanan, kekentalan minuman, batas garam, pantangan.','<b>Catat setiap hari</b> di halaman Hari ini. Cukup ketuk, tidak perlu mengetik.','<b>Bawa ringkasan</b> saat kontrol agar rencana bisa dievaluasi.'],
  go:['#tekstur','Mulai: isi rencana dari tenaga kesehatan'],alt:['#hari','Langsung ke Hari ini'],today:null},
 keluarga:{lead:'SANTAP membantu keluarga ikut memantau perawatan penyintas stroke di rumah. Lihat catatan hari ini, bantu mencatat saat Anda yang menyuapi atau memberi minum, dan kenali tanda bahaya.',
  steps:['<b>Lihat Hari ini</b>: minum, makan, dan perawatan mulut yang sudah dicatat.','<b>Bantu mencatat</b> saat Anda yang merawat. Pakai HP yang sama dengan pengasuh agar catatan tidak terpisah.','<b>Kenali tanda stroke</b> di Kelas pengasuh materi 1, lalu ikuti Darurat bila perlu.'],
  go:['#hari','Lihat Hari ini'],alt:['#kelas','Pelajari tanda bahaya'],
  note:'Catatan tersimpan di HP masing-masing dan tidak tersambung otomatis. Bila Anda memakai HP berbeda, minta pengasuh menunjukkan ringkasan kontrol atau mengirim file cadangan.',
  today:'<b>Untuk keluarga:</b> catat hanya yang Anda lakukan sendiri agar tidak tercatat dua kali. Bila melihat batuk saat makan, suara basah, atau pasien tampak lemas, sampaikan ke pengasuh dan tenaga kesehatan. <a class="lbtn" href="#kelas"><svg aria-hidden="true"><use href="#i-kelas"/></svg>Tanda bahaya</a>'},
 perawat:{lead:'Pakai SANTAP bersama keluarga saat pulang rawat atau kunjungan rumah: bantu menyalin rencana tertulis, ajarkan cara mencatat, lalu baca catatan minum, perawatan mulut, tersedak, dan berat badan.',
  steps:['<b>Bantu keluarga mengisi Bab 2</b> dari rencana tertulis, lengkap dengan nama penetap dan tanggal.','<b>Ajarkan Hari ini dan Kelas pengasuh</b>: mencatat minum, sisa makan, dan tanda tersedak.','<b>Baca ringkasan kontrol</b> untuk menilai kepatuhan dan masalah yang muncul.'],
  go:['#tekstur','Bantu isi rencana'],alt:['#kontrol','Lihat ringkasan kontrol'],
  note:'SANTAP tidak menggantikan penilaian menelan dan tidak menentukan level IDDSI. Isi Bab 2 hanya dari rencana yang sudah ditetapkan.',
  today:'<b>Untuk perawat:</b> periksa catatan tersedak dan sisa makan di Bab 5, kepatuhan minum terhadap target, dan perawatan mulut. Ringkasan dan tren 14 atau 30 hari ada di halaman Kontrol. <a class="lbtn" href="#kontrol"><svg aria-hidden="true"><use href="#i-kal"/></svg>Ringkasan kontrol</a>',
  by:'Nama Anda, Perawat'},
 gizi:{lead:'Salin rencana gizi ke HP keluarga: tekstur, kekentalan minuman, batas natrium, pantangan, dan target minum. Setujui menu, lalu evaluasi asupan dari ringkasan kontrol.',
  steps:['<b>Isi Bab 2</b> sesuai rencana yang Anda tetapkan, lengkap dengan nama dan tanggal.','<b>Setujui ide menu</b> di Bab 3 agar keluarga tahu menu mana yang boleh dipakai.','<b>Evaluasi</b> sisa makan, minum, berat badan, dan produk kemasan dari ringkasan kontrol dan Bab 4.'],
  go:['#tekstur','Isi rencana gizi'],alt:['#menu','Buka menu'],
  note:'Angka formula di Bab 1 adalah perkiraan dengan status yang tercantum. Keputusan tetap berdasarkan penilaian Anda.',
  today:'<b>Untuk ahli gizi:</b> pastikan batas natrium dan target minum terisi agar perhitungan cek label dan catatan minum bermakna. Menu yang Anda setujui tampil di Bab 3. <a class="lbtn" href="#tekstur"><svg aria-hidden="true"><use href="#i-tekstur"/></svg>Rencana di Bab 2</a>',
  by:'Nama Anda, Ahli Gizi'},
 plp:{lead:'Untuk praktik, pelatihan, dan uji pengguna di laboratorium Poltekkes. Pakai data contoh, jangan memakai data pasien sungguhan, dan hapus data setelah sesi selesai.',
  steps:['<b>Isi data contoh</b> dengan tombol di bawah. Bilah "Mode latihan" akan tampil selama data contoh dipakai.','<b>Jalankan skenario</b> dari lembar uji pengguna, lalu minta peserta mengisi Beri masukan.','<b>Unduh rekap masukan</b> (CSV), lalu hapus data latihan sebelum perangkat dipakai peserta berikutnya.'],
  go:null,alt:['#masukan','Rekap masukan'],
  note:'Data contoh hanya bisa diisi pada perangkat yang belum berisi catatan, agar data pasien sungguhan tidak tertimpa.',
  today:'<b>Untuk tendik PLP:</b> perangkat ini untuk latihan. Sesudah sesi, unduh rekap masukan lalu hapus data latihan dari bilah di atas atau di Data saya. <a class="lbtn" href="#masukan"><svg aria-hidden="true"><use href="#i-catat"/></svg>Rekap masukan</a>'}};
let role=store.get('role','');if(!ROLES[role])role='';
function applyRole(r){role=ROLES[r]?r:'';const T=ROLE_TXT[role||'pengasuh'];
 document.querySelectorAll('input[name=role]').forEach(i=>i.checked=i.value===role);$('roleSel').value=role;
 $('wlLead').textContent=T.lead;$('wlSteps').innerHTML=T.steps.map(x=>`<li><span>${x}</span></li>`).join('');
 const g=$('wlGo');if(T.go){g.hidden=false;g.href=T.go[0];g.textContent=T.go[1]}else g.hidden=true;$('wlDemo').hidden=role!=='plp';
 const n=$('wlNext');if(!n.dataset.fixed){n.href=T.alt[0];n.textContent=T.alt[1]}
 $('wlNote').hidden=!T.note;$('wlNote').textContent=T.note||'';
 $('tRole').hidden=!T.today;$('tRole').innerHTML=T.today||'';
 $('lvBy').placeholder=T.by||'Nama dan profesi';
 document.querySelectorAll('input[name=fbRole]').forEach(i=>i.checked=i.value===role);renderFbQs()}
function setRole(r){if(ROLES[r])store.set('role',r);else store.del('role');applyRole(r)}
document.querySelectorAll('input[name=role]').forEach(i=>i.addEventListener('change',()=>setRole(i.value)));
$('roleSel').addEventListener('change',()=>setRole($('roleSel').value));
/* Tombol kedua halaman pembuka bisa sudah diubah menjadi "Lanjut ke halaman terakhir"; jangan ditimpa peran */
if($('wlNext').getAttribute('href')!=='#hari')$('wlNext').dataset.fixed='1';

/* Mode latihan: data contoh untuk praktik dan uji pengguna */
/* Catatan nyata: rencana, atau isian yang tidak kosong. vals dan plan dibuat otomatis saat aplikasi dibuka, jadi tidak dihitung. */
const hasReal=()=>store.get('rx',null)!=null||['meals','prods','weights','visits','vitals','hv','labs','jurnal'].some(k=>(store.get(k,[])||[]).length)||['drink','oral','vitk','class','bowel','meds','card'].some(k=>Object.keys(store.get(k,{})||{}).length);
$('demoBar').hidden=!store.get('demo',false);
$('wlDemo').addEventListener('click',()=>{if(hasReal()&&!store.get('demo',false)){$('wlNote').hidden=false;$('wlNote').innerHTML='<b>Perangkat ini sudah berisi catatan.</b> Data contoh tidak diisi agar catatan yang ada tidak tertimpa. Bila ini perangkat latihan, hapus data dulu di <a href="#data">Data saya</a>.';return}
 store.set('rx',Object.assign({},RX0,{oral:'oral',status:'recorded',lv:'5',cair:'2',by:'Ahli Gizi Contoh (data latihan)',date:today,naLim:'1500',alg:'susu',minTarget:'8',gelasMl:'200',menu:'Bubur nasi saring dengan ayam cincang lembap (disetujui Ahli Gizi Contoh, data latihan)'}));
 const dd=n=>addDays(today,-n),dr={},orl={},ml=[],vt=[];for(let i=1;i<7;i++){dr[dd(i)]=4+(i%3);orl[dd(i)]={p:true,...(i%2?{s:true}:{}),m:true};ml.push({d:dd(i),t:'Siang',s:[0,25,50][i%3],n:'',...(i===3?{c:1}:{})});if(i%2)vt.push({d:dd(i),t:'07:00',sys:130+i,dia:82,pulse:76})}dr[today]=2;
 store.set('drink',dr);store.set('oral',orl);store.set('meals',ml);store.set('vitals',vt);store.set('weights',[{d:dd(14),kg:58.9,src:'scale',n:'data latihan'},{d:dd(7),kg:58.6,src:'scale',n:'data latihan'}]);
 store.set('card',{kNama:'Pasien Contoh (data latihan)',kObat:'Obat Contoh A, sesuai resep\nObat Contoh B, sesuai resep',kAlergi:'tidak diketahui',kCn1:'Keluarga Contoh',kCt1:'081200000000'});store.set('jurnal',[{id:'demo1',d:dd(2),t:'Pasien lebih lama menghabiskan makan siang (data latihan)'},{id:'demo2',d:dd(1),t:'Apakah minuman boleh dibuat lebih encer? (data latihan)',q:1}]);store.set('demo',true);store.set('role','plp');location.hash='hari';setTimeout(()=>location.reload(),50)});
let demoArm=false;$('demoEnd').addEventListener('click',()=>{if(!demoArm){demoArm=true;$('demoEnd').textContent='Tekan sekali lagi untuk menghapus';setTimeout(()=>{demoArm=false;$('demoEnd').textContent='Hapus data latihan'},6000);return}
 KEYS.filter(k=>!['role','feedback','theme','code'].includes(k)).forEach(k=>store.del(k));location.hash='';setTimeout(()=>location.reload(),50)});

/* Masukan pengguna */
const FB_COMMON=['Huruf dan tombol cukup besar untuk saya.','Saya mudah menemukan bagian yang saya perlukan.','Bahasa di SANTAP mudah dipahami.'];
const FB_ROLE={pengasuh:['Mencatat setiap hari tidak memberatkan.','Saya tahu kapan harus menghubungi tenaga kesehatan.'],keluarga:['Mencatat setiap hari tidak memberatkan.','Saya tahu kapan harus menghubungi tenaga kesehatan.'],
 perawat:['Ringkasan kontrol membantu saya mengevaluasi perawatan.','Isi SANTAP sesuai dengan praktik yang saya jalankan.'],gizi:['Ringkasan kontrol membantu saya mengevaluasi rencana gizi.','Isi SANTAP sesuai dengan praktik yang saya jalankan.'],
 plp:['SANTAP mudah disiapkan untuk praktik atau pelatihan.','Data latihan mudah diisi dan dihapus kembali.']};
const fbStatements=r=>[...FB_COMMON,...(FB_ROLE[r]||FB_ROLE.pengasuh),'Saya akan menyarankan SANTAP kepada orang lain.'];
let fbList=store.get('feedback',[]);if(!Array.isArray(fbList))fbList=[];
function fbRoleNow(){const c=document.querySelector('input[name=fbRole]:checked');return c?c.value:''}
function renderFbQs(){const keep={};document.querySelectorAll('#fbQs input:checked').forEach(i=>keep[i.name]=i.value);
 $('fbQs').innerHTML=fbStatements(fbRoleNow()).map((q,i)=>`<fieldset class="likert"><legend>${esc(q)}</legend><div class="rchips">${[1,2,3,4,5].map(v=>`<label class="rchip"><input type="radio" name="fbQ${i}" value="${v}"${keep['fbQ'+i]==v?' checked':''}><span>${v}</span></label>`).join('')}</div></fieldset>`).join('')}
document.querySelectorAll('input[name=fbRole]').forEach(i=>i.addEventListener('change',renderFbQs));
function fbCollect(){const r=fbRoleNow(),use=document.querySelector('input[name=fbUse]:checked');
 return{waktu:new Date().toISOString(),versi:VER,peran:r,pemakaian:use?use.value:'',nilai:fbStatements(r).map((p,i)=>{const c=document.querySelector(`input[name=fbQ${i}]:checked`);return{p,v:c?+c.value:null}}),
  membantu:[...document.querySelectorAll('input[name=fbHelp]:checked')].map(i=>i.value),membingungkan:$('fbConfuse').value.trim().slice(0,1000),saran:$('fbIdea').value.trim().slice(0,1000)}}
function fbTextOf(f){return[`Masukan SANTAP ${f.versi}`,`Tanggal: ${dm(f.waktu.slice(0,10))}`,`Peran: ${ROLES[f.peran]}`,`Pemakaian: ${f.pemakaian||'-'}`,'Penilaian (1 sangat tidak setuju, 5 sangat setuju):',...f.nilai.map(q=>`- ${q.p} ${q.v??'-'}`),`Paling membantu: ${f.membantu.join(', ')||'-'}`,`Membingungkan: ${f.membingungkan||'-'}`,`Saran: ${f.saran||'-'}`].join('\n')}
let fbLast=null;
$('fbForm').addEventListener('submit',e=>{e.preventDefault();const f=fbCollect(),err=[];
 if(!f.peran)err.push('pilih peran Anda');if(f.nilai.some(q=>q.v==null))err.push('isi semua penilaian 1 sampai 5');if(!$('fbNoId').checked)err.push('centang pernyataan tidak menulis data pasien');
 if(err.length){$('fbErr').hidden=false;$('fbErr').textContent='Belum bisa disimpan: '+err.join(', ')+'.';return}
 $('fbErr').hidden=true;fbList.push(f);store.set('feedback',fbList);fbLast=f;const t=fbTextOf(f);
 $('fbText').textContent=t;$('fbWa').href='https://wa.me/?text='+encodeURIComponent(t);$('fbShare').hidden=!navigator.share;$('fbOut').hidden=false;$('fbMsg').textContent='';
 $('fbForm').reset();document.querySelectorAll('input[name=fbRole]').forEach(i=>i.checked=i.value===role);renderFbQs();renderFbCount();$('fbOut').scrollIntoView({block:'start'})});
$('fbShare').addEventListener('click',()=>{if(navigator.share)navigator.share({title:'Masukan SANTAP',text:$('fbText').textContent}).catch(()=>{})});
$('fbCopy').addEventListener('click',()=>{const t=$('fbText').textContent;(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>flash($('fbMsg'),'Teks disalin.')).catch(()=>flash($('fbMsg'),'Gagal menyalin. Tekan lama pada teks untuk menyalin manual.'))});
if(navigator.onLine)fetch('api/masukan.php',{method:'GET',cache:'no-store'}).then(r=>{if(r.status===405)$('fbSrv').hidden=false}).catch(()=>{});
$('fbSrv').addEventListener('click',()=>{if(!fbLast||!navigator.onLine){flash($('fbMsg'),'Perlu internet untuk mengirim ke server.');return}
 const h={'Content-Type':'application/json'},code=store.get('code','');if(code)h['X-Santap-Code']=code;
 fetch('api/masukan.php',{method:'POST',headers:h,body:JSON.stringify(fbLast)}).then(r=>r.json().then(j=>[r.ok,j])).then(([ok,j])=>flash($('fbMsg'),ok?'Terkirim ke server SANTAP. Terima kasih.':(j.error||'Gagal mengirim.'))).catch(()=>flash($('fbMsg'),'Gagal mengirim. Coba lagi nanti.'))});
function renderFbCount(){$('fbCount').textContent=fbList.length?`Ada ${fbList.length} masukan tersimpan di perangkat ini (${Object.entries(fbList.reduce((a,f)=>(a[f.peran]=(a[f.peran]||0)+1,a),{})).map(([k,n])=>ROLES[k]+' '+n).join(', ')}).`:'Belum ada masukan.'}
renderFbCount();
const csvCell=v=>{let s=String(v??'');if(/^[=+\-@]/.test(s))s="'"+s;return /[",\n;]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s};
$('fbCsv').addEventListener('click',()=>{if(!fbList.length){flash($('fbRekMsg'),'Belum ada masukan untuk diunduh.');return}
 const head=['waktu','versi','peran','pemakaian','p1','n1','p2','n2','p3','n3','p4','n4','p5','n5','p6','n6','membantu','membingungkan','saran'];
 const rows=fbList.map(f=>[f.waktu,f.versi,ROLES[f.peran]||f.peran,f.pemakaian,...[0,1,2,3,4,5].flatMap(i=>f.nilai[i]?[f.nilai[i].p,f.nilai[i].v]:['','']),f.membantu.join('; '),f.membingungkan,f.saran]);
 download('santap-masukan-'+today+'.csv','﻿'+[head,...rows].map(r=>r.map(csvCell).join(',')).join('\r\n'),'text/csv');flash($('fbRekMsg'),'Rekap diunduh.')});
let fbArm=false;$('fbClear').addEventListener('click',()=>{if(!fbList.length)return;if(!fbArm){fbArm=true;$('fbClear').textContent='Tekan sekali lagi untuk menghapus rekap';setTimeout(()=>{fbArm=false;$('fbClear').textContent='Hapus rekap'},6000);return}
 fbList=[];store.del('feedback');renderFbCount();$('fbClear').textContent='Hapus rekap';fbArm=false;flash($('fbRekMsg'),'Rekap dihapus.')});
applyRole(role);
