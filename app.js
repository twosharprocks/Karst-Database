'use strict';
const $=id=>document.getElementById(id), {items,rev}=window.KARST, sites=items.filter(x=>!x.r), places=items.filter(x=>x.r);
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;');
const norm=s=>s.normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const coll=new Intl.Collator('en',{numeric:true,sensitivity:'base'}),sort=(a,b)=>coll.compare(a,b),unique=a=>[...new Set(a.filter(Boolean))].sort(sort);
const num=n=>n.toLocaleString('en-US'),limit=25;
const countries=unique(sites.map(x=>x.p[0])),features=unique(sites.map(x=>x.f));
const recordMap=new Map(items.map(x=>[x.id,x])),names=new Map(items.map(x=>[x.n,x.id]));
const index=new Map(sites.map(x=>[x.id,norm([x.n,...x.p,x.f,...Object.values(x.a),x.b.replace(/<[^>]*>/g,' ')].join(' '))]));
const controls=['q','country','region','feature','order'],params=()=>new URLSearchParams(location.hash.slice(1));
const href=obj=>'#'+new URLSearchParams(obj).toString();
let page=1,prev='',openFrom=null;
function options(id,values,label,choice){
 $(id).innerHTML='<option value="">'+label+'</option>'+values.map(v=>'<option>'+esc(v)+'</option>').join('');
 $(id).value=values.includes(choice)?choice:'';
}
function regions(value){
 const c=$('country').value;
 const values=unique(sites.filter(x=>!c||x.p[0]===c).flatMap(x=>x.p.slice(1)));
 options('region',values,'All regions',value);$('region').disabled=!values.length;
}
function state(){
 const o={}; for(const key of controls)if($(key).value)o[key]=$(key).value;
 if(page>1)o.page=page;return o;
}
function save(push=false){
 const hash=href(state())==='#'?'#home':href(state());
 history[push?'pushState':'replaceState']({},'',hash)
}
function remote(x){return 'https://github.com/twosharprocks/Karst-Database/blob/'+rev+'/'+x.src}
function recordURL(id){const p=params();p.set('record',id);return '#'+p.toString()}
function icon(x){
 const d=x.f==='Cave'?'M2 20l4-11 6-6 6 5 4 12h-6l-1-6-3-3-3 4-1 5z':x.f==='Sinkhole'?'M2 5h5l2 9 3 5 3-5 2-9h5M5 21h14':'M2 19l7-13 4 7 3-5 6 11zM7 10l3 1 1-2';
 return '<span class="symbol"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+d+'"/></svg></span>'
}
function paint(){
 const c=$('country').value,r=$('region').value,f=$('feature').value,q=norm($('q').value),words=q.split(' ').filter(Boolean),order=$('order').value;
 const matches=sites.filter(x=>(!c||x.p[0]===c)&&(!r||x.p.slice(1).includes(r))&&(!f||f===x.f)&&words.every(w=>index.get(x.id).includes(w)));
 const score=x=>{const title=norm(x.n);return title===q?0:title.startsWith(q)?1:title.includes(q)?2:3};
 matches.sort((a,b)=>(order==='date'?sort(b.u,a.u):order==='country'?sort(a.p[0],b.p[0]):order==='reverse'?sort(b.n,a.n):q?score(a)-score(b):0)||sort(a.n,b.n));
 const pages=Math.max(1,Math.ceil(matches.length/limit));page=Math.min(pages,Math.max(1,Math.floor(page)||1));
 $('count').textContent=num(matches.length)+(matches.length===1?' site':' sites');
 $('list').innerHTML=matches.slice((page-1)*limit,page*limit).map(x=>{
 const reg=x.p.slice(1).join(' › ');
 return '<a class="row" href="'+esc(recordURL(x.id))+'"><span class="name">'+icon(x)+esc(x.n)+'</span><span class="country" data-more="'+esc(reg?' · '+reg:'')+'">'+esc(x.p[0])+'</span><span class="region">'+esc(reg||'—')+'</span><span class="tag '+(x.f==='Cave'?'':'alt')+'">'+esc(x.f)+'</span><span class="arrow" aria-hidden="true">→</span></a>'
 }).join('')||'<div class="empty"><h3>No matching sites</h3><p>Try another place or a shorter search.</p><button id="emptyReset">Clear filters</button></div>';
 $('context').innerHTML=[c,r].filter(n=>names.has(n)).map(n=>'<a href="'+esc(recordURL(names.get(n)))+'">'+esc(n)+' overview →</a>').join('');
 $('pager').innerHTML=pages<=1?'':'<button '+(page===1?'disabled':'')+' data-dir="-1">← Previous</button> '+page+' of '+pages+' <button '+(page===pages?'disabled':'')+' data-dir="1">Next →</button>';
}
function clearAll(){for(const key of controls)$(key).value='';regions('');page=1;save();paint();$('q').focus()}
function showPlaces(){
 const q=norm($('find').value),ok=x=>norm(x).includes(q);
 $('countries').innerHTML=countries.map(c=>{
  const group=sites.filter(x=>x.p[0]===c),rs=unique(group.flatMap(x=>x.p.slice(1))).filter(ok);
  if(!ok(c)&&!rs.length)return '';
  const r=q&&!ok(c)?rs[0]:'';
  return '<a class="place" href="'+esc(href(r?{country:c,region:r}:{country:c}))+'"><span>'+esc(r?r+' · '+c:c)+'</span><small>'+num(r?group.filter(x=>x.p.includes(r)).length:group.length)+' →</small></a>'
 }).join('')||'<p>No matching countries.</p>';
 $('pages').innerHTML=places.filter(x=>ok(x.n)).sort((a,b)=>sort(a.n,b.n)).map(x=>'<a href="#places&record='+x.id+'">'+esc(x.n)+'</a>').join(' ')||'<p>No matching place pages.</p>'
}
function styleRecord(x){
 const notes=$('notes'),jump=$('jump'),headings=[...notes.children].filter(el=>el.tagName==='H2');
 let section;
 for(const el of [...notes.children]){
  if(el.tagName==='H2'){
   section=document.createElement('section');
   section.className='chapter';
   notes.insertBefore(section,el);
   if(headings.length>2){
    const btn=document.createElement('button');btn.textContent=el.textContent;
    btn.onclick=()=>sectionJump(el);
    jump.append(btn)
   }
  }
  if(section)section.append(el)
 }
 function sectionJump(h){h.tabIndex=-1;h.focus({preventScroll:true});h.scrollIntoView({block:'start'})}
 const details=headings.find(h=>h.textContent==='Details')?.parentNode;
 if(!details)return;
 details.classList.add('facts');
 for(const head of [...details.querySelectorAll(':scope > h3')]){
  const list=head.nextElementSibling;
  if(!list||list.tagName!=='UL')continue;
  const block=document.createElement('div');block.className='factgroup';
  if(head.textContent==='Access and warnings')block.classList.add('warning');
  head.before(block);block.append(head);
  const dl=document.createElement('dl');block.append(dl);
  for(const li of [...list.children]){
   const label=li.querySelector(':scope > strong');
   const dt=document.createElement('dt'),dd=document.createElement('dd');
   dt.textContent=label?label.textContent.replace(/:$/,''):'Note';
   label?.remove();
   while(li.firstChild)dd.append(li.firstChild);
   for(const a of dd.querySelectorAll('a')){
    if(a.textContent.startsWith('http'))a.textContent=a.hostname.replace(/^www\./,'')+' ↗';
   }
   if(!dd.children.length && ['Region','Subregion','Part of','Components','Canonical record'].includes(dt.textContent)){
    const terms=dd.textContent.trim().split('; ');
    if(terms.every(s=>names.has(s))){
     dd.replaceChildren();
     for(const name of terms){
      const a=document.createElement('a');a.textContent=name;a.href='#record='+names.get(name);
      if(dd.childNodes.length)dd.append('; ');dd.append(a)
     }
    }
   }
   dl.append(dt,dd)
  }
  list.remove()
 }
 // Only pair neighboring short groups of similar height, always in source order.
 const groups=[...details.querySelectorAll('.factgroup')];
 const rows=g=>g.querySelectorAll('dd').length;
 const short=g=>g&&!g.classList.contains('warning')&&rows(g)<6&&[...g.querySelectorAll('dd')].every(e=>e.textContent.length<60);
 for(let i=0;i<groups.length;i++){
  const a=groups[i],b=groups[i+1];
  if(short(a)&&short(b)&&Math.abs(rows(a)-rows(b))<=2){a.classList.add('pair');b.classList.add('pair');i++}
 }
}
function openRecord(x){
 const d=$('record');if(!d.open){openFrom=document.activeElement;d.showModal()}
 $('copy').textContent='Copy link';$('back').hidden=!history.state?.fromCatalog;
 if(!x){$('entry').innerHTML='<h2 id="title">Record unavailable</h2><p>This entry may have been renamed or removed.</p>';return}
 document.title=x.n+' · Karst Database';
 const browse=x.p.map((v,i)=>countries.includes(x.p[0])&&(!i||sites.some(z=>z.p[0]===x.p[0]&&z.p.slice(1).includes(v)))?'<a class="pill" href="'+esc(href(i?{country:x.p[0],region:v}:{country:v}))+'">'+esc(v)+' →</a>':'').join('');
 const db=x.a.cavedb;
 const more=typeof db==='string'&&/^https?:\/\//i.test(db)?'<a href="'+esc(db)+'" target="_blank" rel="noopener">CaveDB ↗</a>':'';
 $('entry').innerHTML='<div class="eyebrow">'+esc(x.f)+(x.u?' · Updated '+esc(x.u):'')+'</div><h2 id="title">'+esc(x.title||x.n)+'</h2><div class="geo">'+browse+'</div><div id="jump"></div><div id="notes">'+x.b+'</div><div class="source"><a href="'+esc(remote(x))+'" target="_blank" rel="noopener">Public record on GitHub ↗</a>'+more+'<p>Reference only. A listing does not establish access, safety or permission to enter.</p></div>';
 styleRecord(x);
 for(const a of $('notes').querySelectorAll('a[href]'))if(a.protocol==='https:'||a.protocol==='http:'){a.target='_blank';a.rel='noopener noreferrer'}
 for(const img of $('notes').querySelectorAll('img[src]')){if(!img.getAttribute('src')){img.remove();continue}if(!img.closest('a')){const a=document.createElement('a');a.href=img.src;a.target='_blank';a.rel='noopener';img.replaceWith(a);a.append(img)}}
 d.scrollTop=0;$('close').focus({preventScroll:true});
}
function closeRecord(){
 const p=params();p.delete('record');history.replaceState({},'','#'+(p.toString().replace(/^(places|about|home)=$/,'$1')||'home'));route(false);openFrom?.focus({preventScroll:true});
}
function route(scroll=true){
 const p=params(),mode=p.has('places')?'places':p.has('about')?'about':'home',token=p.get('record');
 const bare=new URLSearchParams(p);bare.delete('record');const key=bare.toString();
 if(!token||key!==prev||!$('list').children.length){
  for(const id of ['home','places','about']){if(mode===id)$(id).setAttribute('aria-current','page');else $(id).removeAttribute('aria-current')}
  $('directory').hidden=mode!=='home';$('atlas').hidden=mode!=='places';$('info').hidden=mode!=='about';
  $('subtitle').textContent=num(sites.length)+' sites  ·  '+countries.length+' countries and territories';
  document.title=(mode==='home'?'Cave index':mode==='places'?'Places':'About')+' · Karst Database';
  if(mode==='home'){for(const id of controls)$(id).value=p.get(id)||'';regions(p.get('region'));page=Number(p.get('page'))||1;paint()}
  if(mode==='places')showPlaces();prev=key;
 }
 if(token)openRecord(recordMap.get(token));else{if($('record').open)$('record').close();if(scroll)window.scrollTo(0,0)}
}
options('country',countries,'All countries','');options('feature',features,'All features','');
for(const key of controls)$(key).addEventListener(key==='q'?'input':'change',()=>{if(key==='country')regions('');page=1;save();paint()});
$('list').addEventListener('click',e=>{if(e.target.id==='emptyReset')clearAll()});$('reset').onclick=clearAll;$('find').oninput=showPlaces;
$('pager').onclick=e=>{if(e.target.dataset.dir){page+=Number(e.target.dataset.dir);save(true);paint();$('directory').scrollIntoView({block:'start'})}};
$('close').onclick=closeRecord;$('back').onclick=()=>history.back();
$('record').oncancel=e=>{e.preventDefault();closeRecord()};
$('record').onclick=e=>{if(e.target===$('record')){const b=e.target.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)closeRecord()}};
$('copy').onclick=async()=>{try{await navigator.clipboard.writeText(location.href);$('copy').textContent='Copied'}catch{prompt('Copy this link',location.href)}};
document.addEventListener('click',e=>{const a=e.target.closest('a');if(!a||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||!a.getAttribute('href')?.startsWith('#'))return;e.preventDefault();
 const target=new URLSearchParams(a.hash.slice(1));if(target.has('record')){history.pushState({fromCatalog:true},'',recordURL(target.get('record')));route(false)}
 else{history.pushState({},'',a.hash);route()}});
document.addEventListener('keydown',e=>{if(e.key==='/'&&!$('record').open&&!$('directory').hidden&&e.target.tagName!=='INPUT'){e.preventDefault();$('q').focus()}});
window.addEventListener('popstate',()=>route(false));window.addEventListener('hashchange',()=>route(false));route();
