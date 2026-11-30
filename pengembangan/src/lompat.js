/* ===== LOMPAT KE BAGIAN DAN KEMBALI KE ATAS (6.10.0) =====
   Halaman panjang (Bab 5, Kontrol, Data saya) mendapat deretan tombol "Lompat ke" di atas,
   supaya pengasuh tidak perlu menggulir panjang. Tidak ada isi yang disembunyikan. */
const JUMP_PAGES=['harian','kontrol','data'];let jn=0;
function buildJump(id){const sec=$(id);if(!sec||sec.querySelector('nav.jump'))return;
 const cards=[...sec.querySelectorAll('.card')].filter(c=>!c.closest('nav.jump')&&c.querySelector(':scope > h2'));if(cards.length<4)return;
 const nav=document.createElement('nav');nav.className='jump noprint';nav.setAttribute('aria-label','Lompat ke bagian');
 nav.innerHTML='<span class="small"><b>Lompat ke:</b></span>'+cards.map(c=>{if(!c.id)c.id='jp-'+(++jn);const t=c.querySelector(':scope > h2').textContent.replace(/\s*\(.*?\)\s*/g,' ').trim();return `<a class="jchip" href="#${id}" data-jump="${c.id}">${esc(t)}</a>`}).join('');
 const head=sec.querySelector('.babhead,.pagehead');(head||sec.firstElementChild).after(nav);
 nav.addEventListener('click',e=>{const a=e.target.closest('[data-jump]');if(!a)return;e.preventDefault();const c=$(a.dataset.jump);if(!c||c.hidden)return;
  c.scrollIntoView({block:'start'});const h=c.querySelector('h2');h.setAttribute('tabindex','-1');h.focus({preventScroll:true})})}
function refreshJump(){JUMP_PAGES.forEach(id=>{const nav=$(id)&&$(id).querySelector('nav.jump');if(!nav)return;nav.querySelectorAll('[data-jump]').forEach(a=>{const c=$(a.dataset.jump);a.hidden=!c||c.hidden||c.classList.contains('thide')})})}
JUMP_PAGES.forEach(buildJump);onChange(refreshJump);refreshJump();
const toTop=document.createElement('button');toTop.type='button';toTop.id='toTop';toTop.className='totop noprint';toTop.textContent='Ke atas';toTop.hidden=true;toTop.setAttribute('aria-label','Kembali ke atas halaman');document.body.appendChild(toTop);
toTop.addEventListener('click',()=>{window.scrollTo({top:0});const s=document.querySelector('main section:not([hidden])');const h=s&&s.querySelector('h1');if(h){h.setAttribute('tabindex','-1');h.focus({preventScroll:true})}});
let ttRaf=0;window.addEventListener('scroll',()=>{if(ttRaf)return;ttRaf=requestAnimationFrame(()=>{ttRaf=0;toTop.hidden=window.scrollY<900||document.body.dataset.kind==='welcome'})},{passive:true});
window.addEventListener('hashchange',()=>{toTop.hidden=true});
