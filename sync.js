/* Speicher der Monatsküche: Die Daten liegen im Browser und werden mit einer Datei in einem privaten GitHub-Repository abgeglichen.
   Jeder Eintrag trägt seine Änderungszeit, bei zwei Geräten gewinnt die neuere Änderung je Eintrag. */
(()=>{
const C={owner:'smattyschule-cmd',repo:'Monatskueche-Daten',path:'daten.json',api:'https://api.github.com'};
const KEY='mk-daten',TOK='mk-schluessel',SEEN='mk-abgleich',DAY=864e5;
let docs={};try{docs=JSON.parse(localStorage[KEY]||'{}')}catch{}
let token=localStorage[TOK]||'',busy=false,again=false,timer=0,rev=0,state='',connected=null;
const subs={};
const keep=()=>{try{localStorage[KEY]=JSON.stringify(docs)}catch{show('fehler','Der Speicher im Browser ist voll.')}};
const snap=c=>({metadata:{fromCache:false},docs:Object.entries(docs).filter(([p,d])=>d.v&&p.startsWith(c+'/')).map(([p,d])=>({id:p.slice(c.length+1),data:()=>structuredClone(d.v)}))});
const emit=cs=>cs.forEach(c=>(subs[c]||[]).forEach(f=>f(snap(c))));
function write(p,v){docs[p]={t:Math.max(Date.now(),(docs[p]?.t||0)+1),v};rev++;keep();emit([p.split('/')[0]]);later(2500)}
const later=ms=>{clearTimeout(timer);timer=setTimeout(sync,ms)};
const db={doc:p=>({set:async v=>write(p,structuredClone(v)),delete:async()=>write(p,null)}),collection:c=>({onSnapshot(f){(subs[c]??=[]).push(f);queueMicrotask(()=>f(snap(c)))}})};

const b64=s=>{const b=new TextEncoder().encode(s);let o='';for(let i=0;i<b.length;i+=8192)o+=String.fromCharCode(...b.subarray(i,i+8192));return btoa(o)};
const un64=s=>new TextDecoder().decode(Uint8Array.from(atob(s.replace(/\s/g,'')),c=>c.charCodeAt(0)));
const base=()=>`${C.api}/repos/${C.owner}/${C.repo}`;
const call=(u,o={},t=token)=>fetch(u,{cache:'no-store',...o,headers:{Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28',Authorization:'Bearer '+t,...o.headers}});
const pack=d=>'{"v":1,"docs":{\n'+Object.keys(d).sort().map(k=>JSON.stringify(k)+':'+JSON.stringify(d[k])).join(',\n')+'\n}}\n';
async function read(){const u=base()+'/contents/'+C.path,r=await call(u);if(r.status==404)return{docs:{}};if(!r.ok)throw r;const j=await r.json();
 const txt=j.encoding=='base64'&&j.content?un64(j.content):await(await call(u,{headers:{Accept:'application/vnd.github.raw+json'}})).text();
 const o=JSON.parse(txt);if(o.v!=1||!o.docs)throw Error('format');return{docs:o.docs,sha:j.sha}}
async function sync(){if(!token)return false;if(busy){again=true;return false}busy=true;clearTimeout(timer);let ok=false;
 try{for(let i=0;i<5;i++){const far=await read(),at=rev,t0=Date.now(),ch=new Set;let push=!far.sha&&Object.keys(docs).length>0;
   for(const[p,d]of Object.entries(far.docs)){const m=docs[p];if(!m||d.t>m.t){docs[p]=d;ch.add(p.split('/')[0])}}
   for(const[p,d]of Object.entries(docs)){const f=far.docs[p];if(!d.v&&Date.now()-d.t>180*DAY){if(f)push=true;delete docs[p];continue}if(!f||d.t>f.t)push=true}
   if(ch.size){keep();emit([...ch])}
   if(push){const r=await call(base()+'/contents/'+C.path,{method:'PUT',body:JSON.stringify({message:'Stand vom '+new Date().toLocaleString('de-DE'),content:b64(pack(docs)),sha:far.sha})});
    if(r.status==409||r.status==422){await new Promise(r=>setTimeout(r,400*(i+1)));continue}if(!r.ok)throw r}
   keep();localStorage[SEEN]=t0;ok=true;if(rev!=at)again=true;show('ok');break}
  if(!ok)show('fehler','Der Abgleich hat nicht geklappt. Die App versucht es weiter.')}
 catch(e){if(e instanceof Response){if(e.status==401){show('zugang','Der Zugangsschlüssel ist abgelaufen oder ungültig.')}else if(e.status==403||e.status==404)show('zugang','Der Zugangsschlüssel darf nicht in Monatskueche-Daten schreiben.');else show('fehler','GitHub antwortet gerade nicht. Die App versucht es weiter.')}
  else if(e instanceof TypeError)show('offline');else show('fehler','Die Datei bei GitHub ließ sich nicht lesen. Auf diesem Gerät ist alles gespeichert.')}
 busy=false;if(again){again=false;later(1500)}return ok}
const waiting=()=>{const s=+localStorage[SEEN]||0;return Object.values(docs).some(d=>d.t>s)};
setInterval(()=>{if(!document.hidden&&token)sync()},30000);
document.addEventListener('visibilitychange',()=>{if(token)sync()});addEventListener('online',()=>sync());addEventListener('offline',()=>show('offline'));

/* Anzeige und Verbindung */
const bar=document.createElement('div');bar.className='in gh';const warn=document.createElement('div');warn.className='ghw';warn.hidden=true;
const btn=(t,f)=>{const b=document.createElement('button');b.type='button';b.className='b';b.textContent=t;b.onclick=f;return b};
function show(s,m){state=s;const z=+localStorage[SEEN];bar.replaceChildren(Object.assign(document.createElement('span'),{textContent:s=='offline'?'Ohne Internet. Änderungen bleiben auf diesem Gerät und werden später abgeglichen.':z?'Mit GitHub abgeglichen: '+new Date(z).toLocaleString('de-DE',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})+' Uhr'+(waiting()?', neue Änderungen folgen gleich.':'.'):'Noch nicht abgeglichen.'}),btn('Verbindung',()=>ask()));
 warn.hidden=!m;if(m){const d=document.createElement('div');d.className='in row sp';d.append(Object.assign(document.createElement('span'),{textContent:m}));if(s=='zugang')d.append(btn('Neuen Schlüssel eintragen',()=>ask()));warn.replaceChildren(d)}}
const LINK='https://github.com/settings/personal-access-tokens/new?name='+encodeURIComponent('Monatsküche')+'&description='+encodeURIComponent('Abgleich der Monatsküche')+'&contents=write&expires_in=365';
const dg=document.createElement('dialog');dg.id='ghd';
function ask(){dg.innerHTML=`<form><h2>${token?'Verbindung zu GitHub':'Mit GitHub verbinden'}</h2><p>${token?'Dieses Gerät ist verbunden. Trag hier einen neuen Schlüssel ein, wenn der alte abgelaufen ist.':'Deine Rezepte, Pläne und Vorräte liegen in deinem privaten Speicher bei GitHub. Dafür braucht dieses Gerät einmal einen Zugangsschlüssel.'}</p>
<ol><li><a href="${LINK}" target="_blank" rel="noopener">Schlüssel bei GitHub erstellen</a></li><li>Bei „Repository access“ <b>Only select repositories</b> wählen und dann <b>Monatskueche-Daten</b>.</li><li>Unten auf <b>Generate token</b> tippen und den Schlüssel kopieren.</li><li>Hier einsetzen:</li></ol>
<label>Zugangsschlüssel<input id="gh_t" type="password" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="github_pat_…"></label><p id="gh_m" role="status" class="warn" hidden></p><p class="mute">Der Schlüssel bleibt auf diesem Gerät. Gib ihn niemandem und schick ihn nicht in einen Chat.</p>
<div class="row"><button class="b go">Verbinden</button>${token?'<button type="button" class="b" data-x="zu">Schließen</button><button type="button" class="b bad" data-x="aus">Gerät trennen</button>':''}</div></form>`;
 dg.querySelector('[data-x=zu]')?.addEventListener('click',()=>dg.close());
 dg.querySelector('[data-x=aus]')?.addEventListener('click',async e=>{if(waiting()&&!await sync()&&!e.target.dataset.ja){e.target.dataset.ja=1;e.target.textContent='Trotzdem trennen, neue Änderungen gehen verloren';return}[KEY,TOK,SEEN].forEach(k=>localStorage.removeItem(k));location.reload()});
 dg.querySelector('form').addEventListener('submit',async e=>{e.preventDefault();const t=dg.querySelector('#gh_t').value.trim(),m=dg.querySelector('#gh_m'),b=dg.querySelector('.go'),say=x=>{m.textContent=x;m.hidden=!x;b.disabled=false;b.textContent='Verbinden'};if(!t)return say('Setz den Schlüssel in das Feld ein.');b.disabled=true;b.textContent='Wird geprüft …';
  let r;try{r=await call(base(),{},t)}catch{return say('Keine Verbindung zu GitHub. Prüf dein Internet.')}
  if(r.status==401)return say('Dieser Schlüssel stimmt nicht. Kopier ihn noch einmal vollständig.');if(!r.ok)return say('Der Schlüssel hat keinen Zugriff auf Monatskueche-Daten. Wähl dieses Repository beim Erstellen aus.');
  const old=token;token=t;if(!await sync()){const x=warn.textContent.replace('Neuen Schlüssel eintragen','');token=old;return say(x||'Der Abgleich hat nicht geklappt. Versuch es noch einmal.')}
  localStorage[TOK]=t;navigator.storage?.persist?.();dg.close();connected?.()});
 if(!dg.open)dg.showModal();dg.querySelector('#gh_t').focus()}
dg.addEventListener('cancel',e=>{if(!token)e.preventDefault()});
document.addEventListener('DOMContentLoaded',()=>{document.querySelector('header').after(warn);document.querySelector('main').after(bar);document.body.append(dg);show('');});

/* Produktsuche über die freie Datenbank Open Food Facts */
const product=async(code,names)=>{const r=await fetch(`https://world.openfoodfacts.org/api/v2/product/${code}.json?fields=product_name,product_name_de,generic_name_de,brands,product_quantity,product_quantity_unit`);if(r.status==404)return{found:false};if(!r.ok)throw Error('off');
 const j=await r.json(),p=j.product;if(!p)return{found:false};const n=p.product_name_de||p.product_name||p.generic_name_de||'';if(!n)return{found:false};const all=(n+' '+(p.generic_name_de||'')).toLowerCase(),stem=x=>x.toLowerCase().replace(/(en|n|e|er)$/,'');
 const hit=names.filter(x=>stem(x).length>2&&all.includes(stem(x))).sort((a,b)=>b.length-a.length)[0];let q=parseFloat(p.product_quantity),u=(p.product_quantity_unit||'').toLowerCase();if(u=='kg'||u=='l')q*=1000,u=u=='kg'?'g':'ml';
 return{found:true,product:[p.brands?.split(',')[0],n].filter(Boolean).join(' '),name:hit||n,qty:q>0&&(u=='g'||u=='ml')?q:0,unit:u,url:'https://world.openfoodfacts.org/product/'+code}};
const save=async({filename,data})=>{const f=new File([data],filename,{type:data.type||'application/pdf'});if(navigator.canShare?.({files:[f]})&&navigator.maxTouchPoints>1)try{return await navigator.share({files:[f]})}catch(e){if(e.name=='AbortError')throw{code:'declined'}}
 const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000)};
window.claude={use:n=>n=='downloads'?Promise.resolve({save}):n=='sample'?Promise.resolve({limits:async()=>({webSearch:true}),product}):new Promise(ok=>{
 const go=()=>ok(db);if(token){if(Object.keys(docs).length){go();sync()}else sync().then(go)}else{connected=()=>{connected=null;go()};const o=()=>ask();document.readyState=='loading'?document.addEventListener('DOMContentLoaded',o):o()}})};
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js');
window.__s={sync,docs:()=>docs};
})();
