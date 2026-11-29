/* ===== Modul baca label NutriBestie v4.1 untuk SANTAP =====
   Gula dan pemanis (tiga kelompok), alergen (mengandung dan dapat mengandung), tingkat pengolahan NOVA,
   audit klaim kemasan (PerBPOM 1/2022), dan status bacaan per bagian. Semua penilaian memakai data yang terlihat
   saja; bila data kurang, hasilnya "belum bisa dipastikan", bukan tebakan. */

/* Kelompok A: gula atau pemanis berbasis gula (alat penyaring, bukan daftar hukum lengkap) */
const SUGAR_A=[
 {t:['gula','gula pasir','gula halus','gula cair','gula rafinasi','sugar','cane sugar','gula tebu'],n:'gula'},
 {t:['sukrosa','sucrose'],n:'sukrosa'},{t:['glukosa','glucose','sirup glukosa','glucose syrup'],n:'glukosa / sirup glukosa'},
 {t:['dekstrosa','dextrose'],n:'dekstrosa'},{t:['fruktosa','fructose'],n:'fruktosa'},{t:['maltosa','maltose'],n:'maltosa'},
 {t:['gula invert','invert sugar','sirup gula invert'],n:'gula invert'},
 {t:['high fructose corn syrup','hfcs','sirup jagung tinggi fruktosa','sirup fruktosa'],n:'sirup jagung tinggi fruktosa (HFCS)'},
 {t:['sirup jagung','corn syrup'],n:'sirup jagung'},{t:['sirup beras','rice syrup','brown rice syrup'],n:'sirup beras'},
 {t:['sirup malt','malt syrup','ekstrak malt','malt extract'],n:'sirup atau ekstrak malt',c:1},
 {t:['cane juice','evaporated cane juice','sari tebu'],n:'sari tebu'},{t:['madu','honey'],n:'madu'},
 {t:['agave','agave nectar','agave syrup','sirup agave'],n:'sirup agave'},
 {t:['gula kelapa','coconut sugar','gula aren','gula merah','gula palem','palm sugar','gula jawa'],n:'gula kelapa / aren'},
 {t:['molase','molasses','tetes tebu'],n:'molase'},
 {t:['konsentrat sari buah','fruit juice concentrate','konsentrat jus','juice concentrate'],n:'konsentrat sari buah',c:2}];
/* Kelompok C: karbohidrat berbasis pati, bukan otomatis gula */
const CARB_C=[{t:['maltodekstrin','maltodextrin'],n:'maltodekstrin'},{t:['dekstrin','dextrin'],n:'dekstrin'},
 {t:['pati termodifikasi','pati modifikasi','modified starch','modified tapioca starch','pati tapioka termodifikasi'],n:'pati termodifikasi'},
 {t:['pati terhidrolisis','hydrolyzed starch','hydrolysed starch'],n:'pati terhidrolisis'}];
/* Penanda NOVA 4 kelas A: zat pangan yang jarang atau tidak dipakai di dapur rumah (Monteiro 2019) */
const NOVA_A=[
 {t:['protein terhidrolisis','hydrolysed protein','hydrolyzed protein','hydrolyzed vegetable protein','hydrolysed vegetable protein','hvp','protein nabati terhidrolisis'],n:'protein terhidrolisis'},
 {t:['isolat protein kedelai','soy protein isolate','isolat protein','protein isolate','konsentrat protein kedelai','soy protein concentrate'],n:'isolat/konsentrat protein'},
 {t:['gluten gandum','wheat gluten','vital wheat gluten','gluten'],n:'gluten sebagai bahan formulasi'},
 {t:['kasein','casein','kaseinat','caseinate','natrium kaseinat','sodium caseinate'],n:'kasein / kaseinat'},
 {t:['whey','whey protein','protein whey','whey powder','bubuk whey'],n:'whey'},
 {t:['mechanically separated meat','daging pisah mekanis','mechanically separated chicken'],n:'daging pisah mekanis'},
 {t:['fruktosa','fructose'],n:'fruktosa'},{t:['high fructose corn syrup','hfcs','sirup jagung tinggi fruktosa','sirup fruktosa'],n:'HFCS'},
 {t:['konsentrat sari buah','fruit juice concentrate','konsentrat jus','juice concentrate'],n:'konsentrat sari buah'},
 {t:['gula invert','invert sugar'],n:'gula invert'},{t:['maltodekstrin','maltodextrin'],n:'maltodekstrin'},{t:['dekstrosa','dextrose'],n:'dekstrosa'},
 {t:['laktosa','lactose'],n:'laktosa sebagai bahan formulasi'},
 {t:['serat larut','soluble fibre','soluble fiber','serat tidak larut','insoluble fibre','insoluble fiber'],n:'serat isolat'},
 {t:['minyak terhidrogenasi','minyak nabati terhidrogenasi','hydrogenated oil','hydrogenated vegetable oil','partially hydrogenated','terhidrogenasi sebagian'],n:'minyak terhidrogenasi'},
 {t:['minyak terinteresterifikasi','interesterified oil','interesterified'],n:'minyak interesterifikasi'}];
/* Penanda NOVA 4 kelas B: kelas BTP kosmetik, ditulis sebagai nama golongan di komposisi */
const NOVA_B=[{t:['perisa','perisa alami','perisa identik alami','perisa sintetik','perisa artifisial','flavour','flavor','flavouring','flavoring','natural flavour','artificial flavour'],n:'perisa'},
 {t:['penguat rasa','flavour enhancer','flavor enhancer'],n:'penguat rasa'},{t:['pewarna','pewarna alami','pewarna sintetik','pewarna makanan','colour','color','colouring','coloring'],n:'pewarna'},
 {t:['pengemulsi','emulsifier','emulsifiers'],n:'pengemulsi'},{t:['garam pengemulsi','emulsifying salt','emulsifying salts'],n:'garam pengemulsi'},
 {t:['pemanis','pemanis buatan','pemanis alami','sweetener','sweeteners','artificial sweetener'],n:'pemanis (BTP)'},
 {t:['pengental','thickener','thickeners'],n:'pengental'},{t:['antibuih','anti foaming agent','antifoaming agent'],n:'antibuih'},
 {t:['peningkat volume','bulking agent'],n:'peningkat volume'},{t:['bahan pengkarbonasi','carbonating agent'],n:'pengkarbonasi'},
 {t:['pembuih','foaming agent'],n:'pembuih'},{t:['pembentuk gel','gelling agent'],n:'pembentuk gel'},{t:['pelapis','glazing agent','bahan pelapis'],n:'pelapis'}];
const COSMETIC=/Pewarna|Pengemulsi|Pengental|Pembentuk Gel|Penguat Rasa|Pemanis|Antibuih|Peningkat Volume|Pembuih|Pelapis|Pengkarbonasi/;
const MAY_RE=/(dapat|mungkin|bisa)\s+mengandung|may\s+contain|diproduksi|diproses|fasilitas|jalur\s+produksi|peralatan\s+yang\s+(sama|juga)|shared/i;

/* Status bacaan: empat keadaan supaya null tidak dianggap gagal membaca */
const STX={terbaca:['Terbaca','ok'],tidak_terbaca:['Terlihat, tetapi kurang jelas','warn'],tidak_terlihat:['Tidak ada di foto','warn'],tidak_relevan:['Tidak berlaku untuk produk ini','']};
const STKEYS=[['nama_produk','Nama produk'],['takaran_saji','Takaran saji'],['tabel_gizi','Tabel gizi'],['komposisi','Komposisi'],['alergen','Pernyataan alergen'],['klaim','Klaim kemasan'],['petunjuk_penyajian','Petunjuk penyajian'],['kedaluwarsa','Tanggal kedaluwarsa'],['izin_edar','Nomor izin edar']];
const INTI=[['energi_kkal','Energi total','kkal'],['energi_dari_lemak_kkal','Energi dari lemak','kkal'],['lemak_total_g','Lemak total','g'],['lemak_jenuh_g','Lemak jenuh','g'],['lemak_trans_g','Lemak trans','g'],['kolesterol_mg','Kolesterol','mg'],['protein_g','Protein','g'],['karbohidrat_total_g','Karbohidrat total','g'],['serat_pangan_g','Serat pangan','g'],['gula_g','Gula total','g'],['natrium_mg','Natrium','mg'],['garam_g','Garam','g']];

/* Bersihkan JSON AI. Menerima pulih-label-1 (lama) dan santap-label-2 (baru). Hasil selalu berbentuk versi 2. */
function cleanLabel(d){d=d&&typeof d==='object'?d:{};
 const N=v=>{if(typeof v==='string')v=parseFloat(v.replace(/\s/g,'').replace(',','.'));return(typeof v==='number'&&isFinite(v)&&v>=0)?v:null};
 const S=(v,m=4000)=>typeof v==='string'&&v.trim()?v.trim().slice(0,m):null;
 const ST=v=>STX[v]?v:null;
 const o={versi:'santap-label-2',nama_produk:S(d.nama_produk,200),jenis:S(d.jenis,40),basis:S(d.basis,20),takaran_saji:N(d.takaran_saji),satuan_takaran:S(d.satuan_takaran,10),sajian_per_kemasan:N(d.sajian_per_kemasan),berat_bersih:S(typeof d.berat_bersih==='number'?String(d.berat_bersih):d.berat_bersih,60),volume_saji_ml:N(d.volume_saji_ml),inti:{},gizi:[],nutri_level_tercantum:null,komposisi:S(d.komposisi),alergen:{mengandung:null,dapat_mengandung:null},klaim:[],petunjuk_penyajian:S(d.petunjuk_penyajian,600),petunjuk_penyimpanan:S(d.petunjuk_penyimpanan,600),kedaluwarsa:S(d.kedaluwarsa,60),izin_edar:S(d.izin_edar,80),status:{},foto_tambahan:[],catatan:S(d.catatan,600),tidak_terbaca:[]};
 if(!['per_sajian','per_100g','per_100ml','per_kemasan'].includes(o.basis))o.basis=null;
 if(!['minuman_siap_minum','minuman_bubuk_konsentrat','pangan_padat','pangan_lain'].includes(o.jenis))o.jenis=null;
 const src=d.inti&&typeof d.inti==='object'?d.inti:d;
 INTI.forEach(([k])=>o.inti[k]=N(src[k]));
 if(Array.isArray(d.gizi))o.gizi=d.gizi.filter(r=>r&&typeof r==='object'&&S(r.zat,80)).slice(0,40).map(r=>({zat:S(r.zat,80),nilai:N(r.nilai),satuan:S(r.satuan,8),akg_persen:N(r.akg_persen)}));
 const nl=S(d.nutri_level_tercantum,4);o.nutri_level_tercantum=nl&&/^[ABCD]$/i.test(nl)?nl.toUpperCase():null;
 if(d.alergen&&typeof d.alergen==='object'){o.alergen.mengandung=S(d.alergen.mengandung,600);o.alergen.dapat_mengandung=S(d.alergen.dapat_mengandung,600)}
 else{const pa=S(d.pernyataan_alergen,600);if(pa){const parts=pa.split(/(?<=[.;])\s+/);o.alergen.mengandung=parts.filter(x=>!MAY_RE.test(x)).join(' ')||null;o.alergen.dapat_mengandung=parts.filter(x=>MAY_RE.test(x)).join(' ')||null}}
 if(Array.isArray(d.klaim))o.klaim=d.klaim.map(x=>S(x,160)).filter(Boolean).slice(0,20);
 if(d.status&&typeof d.status==='object')for(const[k,v]of Object.entries(d.status))if(ST(v)&&k.length<40)o.status[k]=v;
 if(Array.isArray(d.foto_tambahan))o.foto_tambahan=d.foto_tambahan.map(x=>S(x,80)).filter(Boolean).slice(0,8);
 if(Array.isArray(d.tidak_terbaca))o.tidak_terbaca=d.tidak_terbaca.map(x=>S(x,120)).filter(Boolean).slice(0,20);
 return o}

/* Modul gula dan pemanis: kelompok A, B (BTP pemanis), C (pati) */
function sugarCheck(comp,btps){if(!comp.trim())return null;
 const a=findTerms(comp,SUGAR_A).map(x=>x.rec),cC=findTerms(comp,CARB_C).map(x=>x.rec),b=btps.filter(x=>/Pemanis/.test(x.rec.g)).map(x=>x.rec);
 return{a:[...new Map(a.map(r=>[r.n,r])).values()],b,c:[...new Map(cC.map(r=>[r.n,r])).values()]}}

/* Modul alergen: pisahkan "mengandung" dan "dapat mengandung" */
function allergenSplit(decl,may){const parts=String(decl||'').split(/(?<=[.;])\s+/).filter(Boolean),m=parts.filter(x=>MAY_RE.test(x)),c=parts.filter(x=>!MAY_RE.test(x));
 const mayTxt=[may||'',...m].join(' ').trim(),conTxt=c.join(' ').trim();
 const hit=t=>t?[...new Map(findTerms(t,ALG).filter(x=>!['LABEL_DECLARATION','AMBIGUOUS_SOURCE'].includes(x.rec.k)).map(x=>[x.rec.c,x.rec])).values()]:[];
 return{conTxt,mayTxt,con:hit(conTxt),may:hit(mayTxt)}}

/* Modul NOVA: empat status, tanpa angka peluang dan tanpa hitungan E-number */
function novaCheck(comp,btps,compStatus){if(!comp.trim())return{st:'D',m:[]};
 const m=[...findTerms(comp,NOVA_A).map(x=>[x.term,x.rec.n+' (zat pangan khas industri)']),...findTerms(comp,NOVA_B).map(x=>[x.term,'kelas BTP '+x.rec.n]),...btps.filter(x=>COSMETIC.test(x.rec.g)).map(x=>[x.rec.n,'BTP '+x.rec.g.split(';')[0].toLowerCase()])];
 const uniq=[...new Map(m.map(x=>[norm(x[0]),x])).values()];
 const partial=compStatus&&compStatus!=='terbaca'||/(\.\.\.|…|dll)\s*$/i.test(comp.trim());
 return{st:uniq.length?(partial?'C':'A'):(partial?'C':'B'),m:uniq}}
const NOVA_TXT={A:['Konsisten dengan NOVA 4 (pangan ultra-proses)','Ditemukan penanda khas formulasi industri pada komposisi.'],B:['Kemungkinan pangan olahan, belum cukup untuk NOVA 4','Tidak ditemukan penanda NOVA 4 yang jelas pada komposisi yang diisi.'],C:['Mungkin NOVA 4, perlu kejelasan','Komposisi belum lengkap atau kurang jelas, jadi status belum bisa dipastikan.'],D:['Belum bisa dinilai','Komposisi belum diisi.']};

/* Modul klaim (PerBPOM 1/2022). Ambang hanya dari berkas NutriBestie v4; klaim yang butuh ALG, pembanding, atau persetujuan BPOM dinyatakan belum bisa dipastikan. */
const CLAIM_RULES=[
 [/bebas lemak jenuh|saturated fat free/i,'SF',[0.1,0.1],'lemak jenuh',1],[/rendah lemak jenuh|low saturated fat/i,'SF',[1.5,0.75],'lemak jenuh',1],
 [/bebas lemak trans|trans fat free|0 ?g lemak trans/i,'TF',[0.1,0.1],'lemak trans'],[/rendah lemak trans|low trans fat/i,'TF',[1.5,0.75],'lemak trans'],
 [/bebas kolesterol|cholesterol free|tanpa kolesterol/i,'Ch',[5,5],'kolesterol',1],[/rendah kolesterol|low cholesterol/i,'Ch',[20,10],'kolesterol',1],
 [/bebas lemak|fat free|tanpa lemak/i,'F',[0.5,0.5],'lemak total'],[/rendah lemak|low fat/i,'F',[3,1.5],'lemak total'],
 [/bebas gula|sugar free|tanpa gula(?! tambahan)/i,'S',[0.5,0.5],'gula'],[/rendah gula|low sugar/i,'S',[5,2.5],'gula'],
 [/bebas natrium|sodium free/i,'Na',[5,null],'natrium'],[/sangat rendah natrium|very low sodium/i,'Na',[40,null],'natrium'],[/rendah natrium|low sodium/i,'Na',[120,null],'natrium']];
const f1=x=>(Math.round(x*10)/10).toLocaleString('id-ID',{maximumFractionDigits:1});
const CL={ok:['Sesuai angka yang terlihat','ok'],no:['Tidak sesuai angka yang terlihat','bad'],unk:['Belum bisa dipastikan dari label','warn'],ctx:['Perlu konteks tambahan','']};
function claimCheck(claims,v,sug){const out=[];const liquid=v.form==='cair',solid=v.form==='padat';
 const per100=x=>isFinite(x)&&v.saji>0?x/v.saji*100:NaN;
 for(const c of claims){const t=c.toLowerCase();let r=null;
  if(/(lebih (rendah|sedikit|tinggi|banyak)|less|reduced|\blight\b|\blite\b|kurang|extra|ekstra|diperkaya|fewer|\d+ ?% lebih)/i.test(t))r=['unk','Klaim perbandingan. Perlu produk pembanding dengan selisih paling sedikit 25%, yang tidak tercantum di label.'];
  else if(/tanpa (penambahan|tambahan) gula|no added sugar|unsweetened|tanpa gula tambahan/i.test(t)){
   if(!sug)r=['unk','Komposisi belum diisi, jadi klaim ini belum bisa dicek.'];
   else{const add=sug.a.filter(x=>!x.c);r=add.length?['no',`Komposisi mencantumkan ${add.map(x=>x.n).join(', ')}, yang termasuk gula yang ditambahkan.`]:sug.a.some(x=>x.c===2)?['ctx','Ada konsentrat sari buah. Aturan khusus berlaku untuk klaim ini, jadi perlu dicek ke ketentuan BPOM.']:['unk','Tidak terlihat gula yang ditambahkan pada komposisi, tetapi bahan pembawa gula dan proses produksi tidak bisa dipastikan dari label.']}}
  else if(/tanpa (penambahan|tambahan) garam|no added salt/i.test(t))r=['unk','Klaim tanpa penambahan. Perlu dicek terhadap komposisi dan ketentuan BPOM; tidak bisa dipastikan hanya dari label.'];
  else if(/(menjaga|membantu|baik untuk|mendukung|menurunkan risiko|daya tahan|imun|glikemik|kecerdasan|pertumbuhan|kesehatan)/i.test(t))r=['unk','Klaim kesehatan. Perlu persetujuan BPOM dan bukti yang tidak tercantum di label.'];
  else if(/(sumber|tinggi|kaya|high|source|rich)\s/i.test(t)){
   if(/serat|fib(re|er)/i.test(t)){const need=/tinggi|kaya|high|rich/i.test(t)?[6,3]:[3,1.5];
    if(!isFinite(v.Fib))r=['unk','Angka serat pangan belum terbaca.'];else if(solid&&v.saji>0){const x=per100(v.Fib);r=x>=need[0]?['ok',`Serat ${f1(x)} g per 100 g, memenuhi batas ${f1(need[0])} g per 100 g.`]:['no',`Serat ${f1(x)} g per 100 g, di bawah batas ${f1(need[0])} g per 100 g.`]}
    else if(liquid&&isFinite(v.E)&&v.E>0){const x=v.Fib/v.E*100;r=x>=need[1]?['ok',`Serat ${f1(x)} g per 100 kkal, memenuhi batas ${f1(need[1])} g per 100 kkal.`]:['no',`Serat ${f1(x)} g per 100 kkal, di bawah batas ${f1(need[1])} g per 100 kkal.`]}
    else r=['unk','Bentuk produk atau takaran saji belum jelas.']}
   else r=['unk','Klaim sumber atau tinggi zat gizi dihitung dari Acuan Label Gizi (ALG) per 100 g atau 100 ml. Nilai ALG tidak tercantum di label, jadi belum bisa dipastikan di aplikasi ini.']}
  else{const rule=CLAIM_RULES.find(x=>x[0].test(t));
   if(rule){const[,k,th,nm,needTF]=rule;const val=v[k];
    if(!isFinite(val))r=['unk',`Angka ${nm} belum terbaca, jadi klaim belum bisa dicek.`];
    else if(!(v.saji>0)||!(liquid||solid))r=['unk','Takaran saji atau bentuk produk (padat atau cair) belum jelas, jadi angka per 100 g atau 100 ml tidak bisa dihitung.'];
    else if(liquid&&th[1]==null)r=['unk','Batas klaim ini untuk produk cair tidak ada di pedoman NutriBestie.'];
    else{const x=per100(val),lim=liquid?th[1]:th[0],u=(k==='Na'||k==='Ch'?'mg':'g')+(liquid?'/100 ml':'/100 g');
     r=x<=lim?['ok',`${nm[0].toUpperCase()+nm.slice(1)} ${f1(x)} ${u}, memenuhi batas ${f1(lim)} ${u}.`]:['no',`${nm[0].toUpperCase()+nm.slice(1)} ${f1(x)} ${u}, melebihi batas ${f1(lim)} ${u}.`];
     if(r[0]==='ok'&&needTF&&!isFinite(v.TF))r=['unk',r[1]+' Klaim ini juga mensyaratkan rendah lemak trans, tetapi angka lemak trans belum terbaca.']}}
   else if(/(alami|natural|asli|real|buah|rasa|tanpa pengawet|tanpa pewarna|no preservative|no msg|tanpa msg)/i.test(t))r=['ctx','Keterangan atau penekanan bahan, bukan otomatis klaim gizi. Cocokkan dengan komposisi dan persentase bahan.'];
   else r=['unk','Jenis klaim ini belum dikenali mesin baca. Tanyakan ke ahli gizi bila penting.']}
  out.push({c,s:r[0],w:r[1]})}
 const gate=[];if(isFinite(v.F)&&v.F>18)gate.push('lemak total '+f1(v.F)+' g');if(isFinite(v.SF)&&v.SF>6)gate.push('lemak jenuh '+f1(v.SF)+' g');if(isFinite(v.Ch)&&v.Ch>60)gate.push('kolesterol '+f1(v.Ch)+' mg');if(isFinite(v.Na)&&v.Na>300)gate.push('natrium '+Math.round(v.Na)+' mg');
 return{out,gate}}
