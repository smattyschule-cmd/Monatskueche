{
const $=i=>document.getElementById(i),E=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const p2=n=>String(n).padStart(2,'0'),iso=d=>d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate()),D=s=>{const[a,b,c]=s.split('-');return new Date(+a,b-1,+(c||1))},today=()=>iso(new Date());
const df=(s,o)=>D(s).toLocaleDateString('de-DE',o),uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const PAL=['#ffb3a1','#ffd75e','#b9db8a','#dcbcf2','#ffbf80','#a9cdf5','#f7b6d2','#9fdccb'];
const DEP=['Obst & Gemüse','Brot & Backwaren','Kühlregal','Fleisch & Fisch','Tiefkühl','Trockenes & Konserven','Gewürze & Öle','Getränke','Haushalt & Sonstiges'];
const UN=['Stk','g','kg','ml','l','Pck','Dose','Glas','Bund','Zehe','Scheibe','Becher','Flasche','Würfel','Kopf','Stange','Handvoll'];

/* Mengen lesen: "1 1/2 kg Mehl", "200g Reis", "Mehl: 500 g", "Salz" */
const U={};for(const[k,f,ws]of[['g',1,'g gr gramm'],['g',1000,'kg kilo kilogramm'],['g',.001,'mg'],['ml',1,'ml milliliter'],['ml',10,'cl'],['ml',100,'dl'],['ml',1000,'l liter'],['ml',250,'tasse tassen'],['EL',1,'el esslöffel'],['TL',1,'tl teelöffel'],['Stk',1,'stk stück stücke st'],['Pck',1,'pck pkg pk packung packungen päckchen paket pakete tüte tüten beutel netz'],['Dose',1,'dose dosen'],['Glas',1,'glas gläser'],['Bund',1,'bund bd'],['Zehe',1,'zehe zehen'],['Scheibe',1,'scheibe scheiben'],['Becher',1,'becher'],['Flasche',1,'flasche flaschen'],['Würfel',1,'würfel'],['Kopf',1,'kopf köpfe'],['Stange',1,'stange stangen'],['Handvoll',1,'handvoll'],['some',0,'prise prisen msp messerspitze etwas spritzer schuss']])ws.split(' ').forEach(w=>U[w]=[k,f]);
const FR={'½':.5,'¼':.25,'¾':.75,'⅓':1/3,'⅔':2/3,'⅛':.125};
const ADJ=/^(klein|groß|mittelgroß|mittler|frisch|gehackt|gerieben|gewürfelt|getrocknet|reif|gestrichen|gehäuft)e?[rsn]?\s+/i;
function num(s){s=String(s).trim().replace(/\s+/g,' ');let m;if(m=s.match(/^(\d+)? ?([½¼¾⅓⅔⅛])$/))return +(m[1]||0)+FR[m[2]];if(m=s.match(/^(?:(\d+) )?(\d+)\/(\d+)$/))return +(m[1]||0)+m[2]/(+m[3]||1);if(/^\d{1,3}\.\d{3}$/.test(s))s=s.replace('.','');const n=parseFloat(s.replace(',','.'));return isFinite(n)?n:NaN}
const NR='(?:\\d+ )?\\d+\\/\\d+|\\d* ?[½¼¾⅓⅔⅛]|\\d+(?:[.,]\\d+)?';
const liquid=n=>/öl|milch|sahne|essig|soße|sauce|wasser|brühe|fond|saft|wein|sirup/i.test(n);
function parse(line){let s=line.replace(/\([^)]*\)/g,' ').replace(/^[\s\-–•*·☐]+/,'').replace(/\s+/g,' ').trim();if(!s||/^(zutaten|für .*):?$/i.test(s))return null;
 s=s.replace(/^(ca\.?|etwa|ungefähr)\s+/i,'');let q=null,unit=null,name=s,m;
 if(m=s.match(new RegExp('^('+NR+')(?:\\s*[-–]\\s*('+NR+'))?\\s*[x×]?\\s*(.+)$','i'))){q=num(m[2]||m[1]);name=m[3]}
 else if(m=s.match(new RegExp('^(.+?)[:\\s]\\s*('+NR+')\\s*([a-zäöüß]*)\\.?$','i'))){if(!m[3]||U[m[3].toLowerCase()]){q=num(m[2]);name=(m[3]?m[3]+' ':'')+m[1]}}
 name=name.replace(ADJ,'');
 if((m=name.match(/^([a-zäöüß]+)\.?\s+(.+)$/i))&&U[m[1].toLowerCase()]){unit=U[m[1].toLowerCase()];name=m[2];if(q==null&&unit[0]!='some')q=1}
 name=name.replace(/,.*$/,'').replace(/^(von|an)\s+/i,'').replace(/\s+(nach (geschmack|bedarf|belieben)|zum \S+)$/i,'').replace(ADJ,'').replace(/[:.]$/,'').trim();if(!name)return null;name=name[0].toUpperCase()+name.slice(1);
 if(q==null||unit?.[0]=='some')return{name,unit:'',qty:null};
 let[u,f]=unit||['Stk',1];if(u=='EL'||u=='TL'){const l=liquid(name);f=u=='EL'?(l?15:12):(l?5:4);u=l?'ml':'g'}
 return{name,unit:u,qty:q*f}}
const plist=t=>(t||'').split('\n').map(parse).filter(Boolean);
const IRR={eier:'ei',äpfel:'apfel',möhre:'karotte',möhren:'karotte',mohrrüben:'karotte',brötchen:'brötchen',paprikas:'paprika',avocados:'avocado',zucchinis:'zucchini',paprikaschote:'paprika',paprikaschoten:'paprika',knoblauchzehen:'knoblauchzehe'};
const nk=n=>{let k=n.toLowerCase().trim();if(IRR[k])return IRR[k];return/(e|el|er)n$/.test(k)&&k.length>4?k.slice(0,-1):k};
const slug=s=>s.replace(/ä/g,'ae').replace(/ö/g,'oe').replace(/ü/g,'ue').replace(/ß/g,'ss').replace(/[^a-z0-9]+/g,'_').slice(0,90)||'x';
const key=(n,u)=>slug(nk(n))+'-'+(slug((u||'').toLowerCase()));
const nf=n=>n.toLocaleString('de-DE',{maximumFractionDigits:n<10?2:1});
const PL={Dose:'Dosen',Glas:'Gläser',Zehe:'Zehen',Scheibe:'Scheiben',Flasche:'Flaschen',Kopf:'Köpfe',Stange:'Stangen'};
const fm=(q,u)=>q==null?'etwas':u=='g'&&q>=1000?nf(q/1000)+' kg':u=='ml'&&q>=1000?nf(q/1000)+' l':nf(q)+' '+(q>1&&PL[u]||u||'');
const CR=[[5,/thunfisch|fischsoße|dosentomate|harissa|mayonnaise|ketchup|kapern|panko|frik$|misopaste|cannelloni|gochujang|currypaste|currywürfel/i],[6,/tabil|ras el|kurkuma|sesam$/i],[2,/cheddar|gorgonzola|ricotta|flammkuchenteig|brikblätter/i],[3,/merguez|schulter/i],[0,/rosmarin|pak choi|^dill$|grüne bohnen/i],[4,/tiefkühl|\btk\b|gefroren|^eis$|eiscreme|speiseeis/i],[7,/saft|wein|bier|kaffee|^tee|limo|cola|sprudel|mineralwasser/i],[5,/tomatenmark|passiert|gehackte tom|kokosmilch|dosentom|erdnussbutter|brühe|fond|kichererbs|linse|kidney/i],[6,/salz|pfeffer(?!on)|paprikapulver|pulver|curry|zimt|kümmel|oregano|thymian|gewürz|essig|öl$|senf|sojasoße|sojasauce|muskat|vanille|chiliflocken/i],[3,/hack|hähn|huhn|rind|schwein|speck|schinken|wurst|würst|salami|lachs|fisch|garnele|pute|fleisch|steak/i],[2,/milch|sahne|joghurt|jogurt|quark|käse|butter|schmand|frischkäse|parmesan|mozzarella|feta|gouda|crème|creme|tofu|^ei(er)?$|skyr|margarine/i],[1,/brot|brötchen|toast|baguette|wrap|tortilla|fladen/i],[8,/papier|spül|wasch|seife|müll|folie|reiniger|shampoo|zahn/i],[5,/mehl|zucker|reis|nudel|spaghetti|penne|pasta|hafer|bohne|mais|couscous|bulgur|quinoa|dose|haferflocken|nuss|nüsse|mandel|hefe|back|stärke|honig|marmelade|schokolade|linsen|müsli|lasagne|gnocchi|kakao/i],[0,/zwiebel|knoblauch|kartoffel|karotte|möhre|tomate|gurke|paprika|zucchini|aubergine|salat|spinat|brokkoli|blumenkohl|kohl|lauch|porree|sellerie|pilz|champignon|ingwer|zitrone|limette|apfel|äpfel|banane|birne|beere|orange|avocado|petersilie|basilikum|schnittlauch|koriander|kräuter|kürbis|rucola|radies|chili|süßkart|traube|mango|spargel|erbse/i]];
const cat=n=>S.cats[slug(nk(n))]?.dep??(CR.find(r=>r[1].test(n))?.[0]??8);

/* Daten */
const COLS=['recipes','meals','stock','extras','shop','cats','places','prices','cfg','codes'],S={};COLS.forEach(c=>S[c]={});
let db=null,ready=false,local=false,pend=new Map(),busy=false,loaded=new Set(),cloud={};
const note=t=>{$('note').hidden=!t;$('note').firstElementChild.textContent=t||''};
function put(c,id,v){if(v)S[c][id]=v;else delete S[c][id];pend.set(c+'/'+id,v);flush()}
async function flush(){if(local){pend.clear();try{localStorage.mk=JSON.stringify(S)}catch{}return}if(busy||!db)return;busy=true;
 while(pend.size){const[p,v]=pend.entries().next().value;let ok=false;for(let i=0;i<4&&!ok;i++){try{v?await db.doc(p).set(v):await db.doc(p).delete();ok=true}catch(e){if(!/unavailable|exhausted/.test(e?.code)||i==3){note(e?.code=='quota_exceeded'?'Der Speicher ist voll. Lösche alte Einträge.':'Eine Änderung wurde nicht gespeichert. Prüfe Verbindung und Schreibrecht und lade die Seite neu.');break}await new Promise(r=>setTimeout(r,900*(i+1)+Math.random()*500))}}
  if(pend.get(p)===v)pend.delete(p)}
 busy=false;COLS.forEach(over);draw()}
function over(c){if(!cloud[c])return;const o={...cloud[c]};for(const[p,v]of pend){const[a,b]=p.split('/');if(a==c){if(v)o[b]=v;else delete o[b]}}S[c]=o}
let undo=null,tt;
function tx(list,msg){if(!ready){toast('Einen Moment, die Daten laden noch.');return false}const old=list.map(([c,id])=>[c,id,S[c][id]||null]);list.forEach(a=>put(...a));if(msg)toast(msg,()=>{old.forEach(a=>put(...a));draw()});draw();return true}
function toast(m,u){undo=u;$('toast').innerHTML=`<span>${E(m)}</span>`+(u?'<button data-a="undo">Rückgängig</button>':'<button data-a="undo">OK</button>');$('toast').hidden=false;clearTimeout(tt);tt=setTimeout(()=>$('toast').hidden=true,7000)}

/* Zustand */
const now=new Date();let rng='',store='rewe',tab='plan',M=iso(new Date(now.getFullYear(),now.getMonth()+(now.getDate()>=25?1:0),1)).slice(0,7),sel='',stamp='',sF='alle',rF='alle',cur=null;
const TABS=['plan','einkauf','vorrat','rezepte'];
const recs=()=>Object.entries(S.recipes).map(([id,r])=>({id,...r})).sort((a,b)=>(a.name||'').localeCompare(b.name||'','de'));
const OUT='auswaerts',ONAME='Auswärts essen';
const colr=id=>id==OUT?'#d9cfd4':PAL[Math.max(0,Object.keys(S.recipes).sort().indexOf(id))%PAL.length];
const meals=()=>Object.entries(S.meals).map(([id,m])=>({id,...m})).filter(m=>S.recipes[m.rid]||m.rid==OUT||m.cooked);
const mname=m=>m.rid==OUT?ONAME:S.recipes[m.rid]?.name||m.name||'Gericht';
const need1=(m)=>{const r=S.recipes[m.rid];if(!r)return[];const f=m.portions/(r.portions||1);return plist(r.text).map(i=>({...i,qty:i.qty==null?null:i.qty*f}))};
const has=n=>Object.values(S.stock).some(s=>nk(s.name)==nk(n)&&s.qty>0);
/* Einkaufstage Montag und Donnerstag: Jeder Einkauf reicht bis zum Tag vor dem nächsten. Fleisch kommt vom Fleischer */
const SD=[1,4],ORD=[0,1,3,2,5,6,8,7,4];
function trips(){const t=today(),d=D(t),out=[],x=D(t);x.setDate(x.getDate()+7);const end=meals().filter(m=>!m.cooked&&m.rid!=OUT).reduce((a,m)=>m.date>a?m.date:a,iso(x));while(!SD.includes(d.getDay()))d.setDate(d.getDate()-1);
 while(out.length<10){const s=iso(d);do d.setDate(d.getDate()+1);while(!SD.includes(d.getDay()));const e=new Date(d);e.setDate(e.getDate()-1);out.push({d:s,from:s<t?t:s,to:iso(e)});if(iso(d)>end)break}return out}
const trip=(T=trips())=>rng=='monat'?-1:Math.max(0,T.findIndex(x=>x.d==rng));
const skey=()=>{const T=trips(),i=trip(T);return(i<0?M:T[i].d)+'_'};
const butcher=(n,u)=>S.cats[slug(nk(n))]?.bu??(cat(n)==3&&info(n,u).cls=='M');
const stale=()=>{const d=trips()[0].d;return Object.entries(S.shop).filter(([id,x])=>x.done&&/^\d{4}-\d\d-\d\d_/.test(id)&&id.slice(0,10)<d)};
/* Ein Einkauf nach dem anderen: Reste aus Packungen zählen weiter, solange sie haltbar sind */
function simu(r,T,ti,st){let s=st,left=0,ld='',b=0;for(let w=0;w<=ti;w++){const n=r.w[w]||0;if(left&&(D(T[w].d)-D(ld))/864e5>(r.p?.life??365))left=0;b=Math.max(0,n+r.min-s-left);b=b>1e-6?r.round(b):0;let u=n;const a=Math.min(left,u);left-=a;u-=a;const c=Math.min(s,u);s-=c;u-=c;if(b){left+=b-u;ld=T[w].d}}return b}
function calc(){const t=today(),a=M+'-01',T=trips(),ti=trip(T),sk=(ti<0?M:T[ti].d)+'_',rows={};const R=(n,u)=>rows[key(n,u)]??={id:key(n,u),name:n,unit:u,need:0,prior:0,some:false,src:new Set,ex:[],extra:0,w:[]};
 for(const m of meals()){if(m.cooked||m.date<t)continue;const w=ti<0?-1:T.findIndex(x=>m.date>=x.from&&m.date<=x.to),into=ti<0?m.date.slice(0,7)==M:w==ti;if(ti<0?!into&&m.date>=a:w<0||w>ti)continue;
  for(const i of need1(m)){const r=R(i.name,i.unit);if(into)r.src.add(mname(m));if(i.qty==null){if(into||ti<0)r.some=true;else r.before=true}else{if(into)r.need+=i.qty;else r.prior+=i.qty;if(w>=0)r.w[w]=(r.w[w]||0)+i.qty}}}
 for(const s of Object.values(S.stock))if(s.min>0)R(s.name,s.unit).min=s.min;
 for(const[id,x]of Object.entries(S.extras))if(ti<0?x.month==M:ti?x.trip==T[ti].d:x.trip?x.trip<=T[0].d:x.month<=t.slice(0,7)){const r=R(x.name,x.unit||'');r.ex.push(id);if(x.qty==null)r.some=r.force=true;else r.extra+=x.qty}
 for(const[id,x]of Object.entries(S.shop))if(x.done&&id.startsWith(sk))R(x.name,x.unit);
 return Object.values(rows).map(r=>{const st=S.stock[r.id]?.qty||0,x=S.shop[sk+r.id];r.have=st;r.min??=0;r.p=r.unit?PR(r.id):null;r.bu=butcher(r.name,r.unit);
  r.round=q=>{const k=r.bu?(r.unit=='g'?50:1):r.p?.pack||1;return+(Math.ceil(q/k-1e-6)*k).toFixed(3)};
  const b=ti<0?r.need+r.prior+r.min-st:simu(r,T,ti,st);if(ti>=0)r.prior=0;
  r.calc=r.round(Math.max(0,b)+r.extra);
  r.sm=!r.unit;r.done=!!x?.done;r.show=r.done||(r.sm?r.force||(r.some&&!r.before&&!has(r.name)):r.calc>0);r.qty=r.sm?null:x?.qty??r.calc;r.own=!!x?.own;r.cost=r.p?.pack&&r.p.price&&r.qty?r.qty/r.p.pack*r.p.price:null;
  const o=Object.entries(S.stock).find(([k,s])=>k!=r.id&&s.qty>0&&nk(s.name)==nk(r.name));r.other=o&&!r.sm?fm(o[1].qty,o[1].unit):'';r.dep=cat(r.name);return r})}
/* Packung, geschätzter Preis, Tage haltbar nach dem Öffnen, Art (V Gemüse, P Hülsenfrucht, M Fleisch, F Fisch, K Beilage), Gramm je Einheit */
const BASE={};`Zwiebel|Stk|10|1.29|35|V|100
Knoblauchzehe|Stk|10|0.45|30||5
Petersilie|Bund|1|0.99|6||30
Karotte|Stk|10|1.19|21|V|90
Zucchini|Stk|1|0.79|7|V|220
Paprika|Stk|3|2.29|8|V|160
Spitzpaprika|Stk|3|2.29|8|V|110
Kartoffel|g|1000|1.29|28|K|1
Süßkartoffel|Stk|3|2.29|21|K|280
Zitrone|Stk|4|1.49|21||60
Limette|Stk|3|1.19|21||50
Eisbergsalat|Kopf|1|1.29|7|V|400
Römersalat|Kopf|2|1.79|7|V|250
Tomate|Stk|6|1.99|7|V|90
Lauch|Stange|3|1.99|10|V|200
Hokkaido-Kürbis|Stk|1|2.79|30|V|1000
Ingwer|g|100|0.69|21||1
Brokkoli|Stk|1|1.49|5|V|400
Grüne Bohnen|g|500|2.49|6|V|1
Rosmarin|Bund|1|0.99|10||10
Frühlingszwiebel|Bund|1|0.79|6|V|120
Staudensellerie|Stange|8|1.49|12|V|50
Koriander|Bund|1|0.99|5||30
Schnittlauch|Bund|1|0.89|6||25
Dill|Bund|1|0.89|5||25
Avocado|Stk|2|1.99|4|V|150
Pak Choi|Stk|2|1.79|5|V|200
Aubergine|Stk|1|1.19|7|V|280
Champignons|g|400|1.99|5|V|1
Spinat|g|450|1.29|60|V|1
Gurke|Stk|1|0.89|6|V|400
Burgerbrötchen|Stk|4|1.29|5|K|60
Baguette|Stk|1|0.99|2|K|250
Wraps|Stk|6|1.39|7|K|60
Parmesan|g|200|2.99|30||1
Butter|g|250|1.59|40||1
Milch|ml|1000|0.99|5||1
Käse|g|250|1.99|14||1
Ei|Stk|10|2.29|21||55
Cheddar|Scheibe|10|1.99|14||20
Sahne|ml|200|0.99|4||1
Gorgonzola|g|200|1.99|10||1
Schmand|g|200|0.79|5||1
Joghurt|g|500|0.99|7||1
Brikblätter|Stk|10|2.99|10|K|20
Ricotta|g|250|1.29|4||1
Mozzarella|g|125|0.89|2||1
Schmelzkäse|g|200|1.29|14||1
Hirtenkäse|g|200|1.29|5||1
Flammkuchenteig|Pck|1|1.29|2|K|260
Crème fraîche|g|150|0.79|5||1
Rindfleisch|g|500|7.49|30|M|1
Rinderhackfleisch|g|500|5.79|30|M|1
Fischfilet|g|400|4.49|30|F|1
Hähnchenbrust|g|600|6.29|30|M|1
Rinderwürstchen|Stk|4|3.49|30|M|80
Hähnchenschenkel|g|1000|4.49|30|M|0.65
Lammfleisch|g|500|10.99|30|M|1
Rindersteak|Stk|2|9.99|30|M|200
Rindersteaks|Stk|2|9.99|30|M|200
Merguez|g|400|5.49|30|M|1
Lachsfilet|g|250|4.99|30|F|1
Garnele|g|225|4.49|30|F|1
Ganzes Hähnchen|Stk|1|6.99|30|M|900
Lammschulter|g|1000|15.99|30|M|0.7
Putenschinken|g|200|2.49|6|M|1
Hähnchenkeule|Stk|4|4.99|30|M|160
Hähnchenflügel|g|1000|4.99|30|M|0.5
Tiefkühl-Erbse|g|750|1.79|90|P|1
Weiße Bohne|g|500|1.79|365|P|2.4
Tomatenmark|g|200|0.89|30||1
Harissa|g|140|1.99|60||1
Spaghetti|g|500|0.79|365|K|2.3
Passierte Tomate|g|500|0.79|5|V|1
Lasagneplatte|g|500|0.99|365|K|2.3
Mehl|g|1000|0.79|180||1
Paniermehl|g|400|0.79|120||1
Mayonnaise|g|500|1.79|60||1
Kidneybohne|Dose|1|0.79|3|P|250
Mais|Dose|1|0.89|3|V|285
Dosentomate|Dose|1|0.69|3|V|400
Reis|g|1000|1.89|365|K|2.8
Tellerlinse|g|500|1.59|365|P|2.4
Rote Linse|g|500|1.79|365|P|2.4
Linse|g|500|1.59|365|P|2.4
Kokosmilch|ml|400|1.19|3||1
Couscous|g|500|1.19|365|K|2.4
Kichererbse|Dose|1|0.79|3|P|250
Thunfisch|Dose|1|1.29|2|F|140
Kaper|g|60|1.19|60||1
Mie-Nudel|g|250|1.19|365|K|2.3
Ramen-Nudel|g|300|2.49|365|K|2.3
Japanische Currywürfel|Pck|1|3.99|60||1
Panko|g|200|1.79|120||1
Chorba Frik|g|500|3.49|365|K|2.4
Misopaste|g|300|3.99|120||1
Cannelloni|g|250|1.29|365|K|2.3
Gelbe Currypaste|g|100|1.99|30||1
Fischsoße|ml|200|1.99|180||1
Erdnussbutter|g|350|2.29|90||1
Speisestärke|g|400|0.99|365||1
Gochujang|g|200|3.49|90||1
Honig|g|500|3.99|365||1
Olivenöl|ml|750|6.99|180||1
Rapsöl|ml|1000|1.79|180||1
Gewürzgurke|Glas|1|1.49|30||360
Essig|ml|750|0.79|365||1
Sojasoße|ml|250|1.99|180||1
Sesamöl|ml|250|3.49|180||1
Currypulver|g|40|0.99|365||1
Senf|g|250|0.79|120||1`.split('\n').forEach(l=>{const[n,u,p,e,d,c,g]=l.split('|');BASE[key(n,u)]={pack:+p,price:+e,life:+d,cls:c,g:+g}});
const PR=id=>{const b=BASE[id],o=S.prices[id];return b||o?.pack?{life:365,...b,...o}:null};
const info=(n,u)=>{const p=PR(key(n,u)),k=cat(n),f=/fisch|lachs|garnele|forelle|kabeljau|hering/i.test(n);return{pack:0,price:0,life:k<4?7:365,cls:k==3?(f?'F':'M'):k==0?'V':'',g:['g','ml'].includes(u)?1:100,...p}};
const eur=n=>n.toLocaleString('de-DE',{style:'currency',currency:'EUR'}),eu0=n=>Math.round(n).toLocaleString('de-DE')+' €';
const expd=s=>s.exp?Math.round((D(s.exp)-D(today()))/864e5):null;

/* Ansicht */
let raf;const draw=()=>{cancelAnimationFrame(raf);raf=requestAnimationFrame(render)};
function render(){const ae=document.activeElement,fk=ae?.dataset?.a&&!ae.closest('dialog')?[ae.dataset.a,ae.dataset.id]:null;
 const rows=calc(),open=rows.filter(r=>r.show&&!r.done),mm=meals().filter(m=>m.date.slice(0,7)==M),stock=Object.entries(S.stock).map(([id,s])=>({id,...s}));
 const soon=stock.filter(s=>s.qty>0&&s.exp&&expd(s)<=5),low=stock.filter(s=>s.min>0&&s.qty<s.min);
 $('mname').textContent=df(M,{month:'long',year:'numeric'});
 TABS.forEach(t=>{$(t).hidden=t!=tab});document.querySelectorAll('#tabs button').forEach(b=>b.setAttribute('aria-selected',b.dataset.id==tab));
 const pd=new Set(mm.map(m=>m.date)).size;
 $('kpi').innerHTML=[['plan',pd,pd==1?'Tag geplant':'Tage geplant'],['einkauf',open.length,'noch zu kaufen'],['vorrat',soon.length,'läuft bald ab']].map(k=>`<button data-a="tab" data-id="${k[0]}"><b>${k[1]}</b>${k[2]}</button>`).join('');
 ({plan:()=>vPlan(mm),einkauf:()=>vShop(rows),vorrat:()=>vStock(stock,soon,low),rezepte:vRec})[tab]();
 if(fk&&!ae.isConnected){[...document.querySelectorAll(`[data-a="${fk[0]}"]`)].find(e=>e.dataset.id===fk[1])?.focus({preventScroll:true})}}
const none=()=>`<div class="empty"><h2>Fang mit deinen Gerichten an</h2><p>Trag Rezepte mit Zutaten ein. Danach tippst du sie auf Kalendertage, und die Einkaufsliste rechnet sich gegen deinen Vorrat von selbst aus.</p><div class="row"><button class="b go" data-a="rec" data-id="">Erstes Rezept eintragen</button></div></div>`;
function vPlan(mm){const rs=recs(),t=today();if(stamp&&stamp!=OUT&&!S.recipes[stamp])stamp='';
 $('stamps').innerHTML=!rs.length?(ready?none():''):`<p class="${stamp?'':'mute'}">${stamp?`<b>${E(mname({rid:stamp}))}</b> ist gewählt. Tippe auf Tage, um es ein- oder auszutragen.${stamp==OUT?' Ein offenes Gericht an diesem Tag wird ersetzt.':''}`:'Gericht wählen, dann auf Tage tippen. Ohne Auswahl öffnet ein Tag seine Details.'}</p>`;$('pick').hidden=!rs.length;const pq=$('pq').value.trim().toLowerCase(),pl=[{id:OUT,name:ONAME},...rs].filter(r=>!pq||r.id==stamp||r.name.toLowerCase().includes(pq));$('stc').innerHTML=`${pl.map(r=>`<button class="chip" style="--c:${colr(r.id)}" data-a="stamp" data-id="${E(r.id)}" aria-pressed="${stamp==r.id}">${E(r.name)}</button>`).join('')}${pl.length?'':'<p class="mute">Kein Gericht passt dazu.</p>'}`;
 const first=D(M),n=new Date(first.getFullYear(),first.getMonth()+1,0).getDate(),off=(first.getDay()+6)%7;if(sel.slice(0,7)!=M)sel=t.slice(0,7)==M?t:M+'-01';
 const by={};mm.forEach(m=>(by[m.date]??=[]).push(m));
 $('cal').innerHTML=['Mo','Di','Mi','Do','Fr','Sa','So'].map(w=>`<span>${w}</span>`).join('')+'<span></span>'.repeat(off)+Array.from({length:n},(_,i)=>{const d=M+'-'+p2(i+1),l=by[d]||[];return`<button class="day${d<t?' past':''}${d==t?' now':''}${d==sel?' sel':''}" data-a="day" data-id="${d}" aria-label="${E(df(d,{weekday:'long',day:'numeric',month:'long'})+(l.length?': '+l.map(mname).join(', '):', frei'))}"><b>${i+1}</b>${l.map(m=>`<i class="${m.cooked?'ok':''}" style="--c:${colr(m.rid)}">${E(mname(m))}</i>`).join('')}</button>`}).join('');
 const late=mm.filter(m=>m.date<t&&!m.cooked&&m.rid!=OUT).length;
 $('planact').innerHTML=rs.length?`<button class="b go" data-a="opt">Optimalen Monatsplan berechnen</button><button class="b" data-a="fill">Zufällig auffüllen</button><button class="b" data-a="clear" ${mm.some(m=>!m.cooked&&m.rid!=OUT)?'':'disabled'}>Offene Gerichte leeren</button>${late?`<button class="b go" data-a="late">${late} vergangene als gekocht abhaken</button>`:''}`:'';
 const l=by[sel]||[];
 $('daybox').innerHTML=!rs.length&&!l.length?'':`<h2>${E(df(sel,{weekday:'long',day:'numeric',month:'long'}))}</h2><div style="margin-top:10px">${l.map(m=>`<div class="meal" style="--c:${colr(m.rid)}"><h3><span class="dot"></span>${E(mname(m))}</h3><div class="row">${m.rid==OUT?`<span class="mute grow">Kein Einkauf nötig</span><button class="b" data-a="mdel" data-id="${E(m.id)}">Entfernen</button>`:m.cooked?`<span class="mute">Gekocht für ${nf(m.portions)}, Vorrat abgebucht</span><button class="b" data-a="uncook" data-id="${E(m.id)}">Doch nicht</button>`:`<span class="step"><button data-a="pm" data-id="${E(m.id)}" aria-label="Eine Portion weniger">−</button><b>${nf(m.portions)} Port.</b><button data-a="pp" data-id="${E(m.id)}" aria-label="Eine Portion mehr">+</button></span><button class="b go" data-a="cook" data-id="${E(m.id)}">Gekocht</button><button class="b" data-a="mdel" data-id="${E(m.id)}">Entfernen</button>`}</div></div>`).join('')||'<p class="mute" style="padding-bottom:10px">Noch nichts geplant.</p>'}</div>${rs.length?`<select id="addsel" aria-label="Gericht für diesen Tag hinzufügen"><option value="">Gericht hinzufügen …</option><option value="${OUT}">${ONAME}</option>${rs.map(r=>`<option value="${E(r.id)}">${E(r.name)}</option>`).join('')}</select>`:''}`}
function vShop(all){const T=trips(),ti=trip(T),cnt=b=>all.filter(r=>r.show&&!r.done&&r.bu==b).length,bu=store=='fleisch',rows=all.filter(r=>r.bu==bu),old=stale(),dl=(d,o)=>df(d,{weekday:'short',day:'numeric',month:'short',...o}).replace('.,',''),sh=rows.filter(r=>r.show),dn=sh.filter(r=>r.done),cov=rows.filter(r=>!r.show&&(r.need||r.prior||r.some||r.min));
 const sum=sh.reduce((a,r)=>a+(r.cost||0),0),np=sh.filter(r=>!r.sm&&r.cost==null).length;const early=ti>=0?0:meals().filter(m=>!m.cooked&&m.rid!=OUT&&m.date>=today()&&m.date<M+'-01').length;
 const why=r=>[[...r.src].slice(0,4).join(', ')+(r.src.size>4?' und '+(r.src.size-4)+' weitere':''),r.prior>0?fm(r.prior,r.unit)+' für Gerichte davor':'',r.extra||r.force?'extra':'',r.min?'Mindestbestand '+fm(r.min,r.unit):'',r.have>0&&!r.sm?fm(r.have,r.unit)+' vorrätig':'',r.other?'Vorrat auch: '+r.other:'',r.own?'Menge angepasst':'',!r.bu&&r.p?.pack&&r.qty!=null?nf(r.qty/r.p.pack)+' × '+fm(r.p.pack,r.unit)+(r.cost?' ≈ '+eur(r.cost):''):''].filter(Boolean).join(' · ');
 const sx=$('trips')?.scrollLeft||0;$('shop').innerHTML=(old.length?`<div class="pl"><p>${old.length} abgehakte Artikel vom letzten Einkauf liegen noch nicht im Vorrat.</p><div class="row"><button class="b go" data-a="stowold">Jetzt einräumen</button></div></div>`:'')+`<div class="chips" id="trips" style="margin-top:8px">${[...T.map((x,i)=>[x.d,i?dl(x.d):x.d==today()?'Heute':'Jetzt bis '+df(x.to,{weekday:'long'})]),['monat',df(M,{month:'long'})+' komplett']].map((k,i)=>`<button class="chip" data-a="rng" data-id="${k[0]}" aria-pressed="${ti<0?k[0]=='monat':i==ti}">${k[1]}</button>`).join('')}</div><div class="seg">${[['rewe','REWE',cnt(false)],['fleisch','Fleischer',cnt(true)]].map(k=>`<button data-a="store" data-id="${k[0]}" aria-pressed="${store==k[0]}">${k[1]} <span>${k[2]}</span></button>`).join('')}</div>${ti>=0?`<p style="margin-top:12px">Für die Gerichte von <b>${E(dl(T[ti].from))}</b> bis <b>${E(dl(T[ti].to))}</b>${ti?' <span class="mute">Die Einkäufe davor sind eingerechnet.</span>':''}</p>`:''}`+(sh.length?`<p style="margin-top:6px"><b style="font:700 26px/1.2 Gabarito,sans-serif">ca. ${eur(sum)}</b> <span class="mute">geschätzt${np?`, ${np} Artikel ohne Preis`:''}</span></p><div class="bar" role="img" aria-label="${dn.length} von ${sh.length} im Wagen"><i style="width:${dn.length/sh.length*100}%"></i></div><p class="mute">${dn.length} von ${sh.length} ${bu?'besorgt. Mengen nach Bedarf, ohne Packungen gerechnet. Die Kosten beruhen auf Discounterpreisen, beim Fleischer zahlst du meist mehr. Tippe auf eine Menge, um seinen Preis einzutragen.':'im Wagen. Mengen sind auf ganze Packungen gerundet. Tippe auf eine Menge, um Packung und Preis einzutragen.'}${early?` Die Liste enthält auch, was für ${early} ${early==1?'offenes Gericht':'offene Gerichte'} vor dem ${E(df(M,{day:'numeric',month:'long'}))} noch fehlt.`:''}</p><div class="cols">${ORD.map(k=>{const d=DEP[k];const l=sh.filter(r=>r.dep==k).sort((a,b)=>a.name.localeCompare(b.name,'de'));return l.length?`<div class="dep"><h3>${E(d)}</h3>${l.map(r=>`<div class="it${r.done?' done':''}"><label><input type="checkbox" data-a="tick" data-id="${E(r.id)}" ${r.done?'checked':''}><span><strong>${E(r.name)}</strong><small>${E(why(r))}</small></span></label><button class="amt" data-a="amt" data-id="${E(r.id)}" aria-label="${E(r.name)}: Menge ändern">${E(fm(r.qty,r.unit))}</button></div>`).join('')}</div>`:''}).join('')}</div>${dn.length?`<div class="stick"><button class="b go" data-a="stow">${dn.length} ${dn.length==1?'Artikel':'Artikel'} in den Vorrat einräumen</button></div>`:''}`:`<div class="empty" style="margin-top:16px"><h2>${ready?'Nichts zu kaufen':'Lädt …'}</h2><p>${!ready?'':bu?'Für diesen Einkauf brauchst du nichts vom Fleischer.':cov.length?'Dein Vorrat deckt alles, was hier geplant ist.':'Sobald im Plan Gerichte stehen, erscheinen hier die fehlenden Zutaten. Extras kannst du oben direkt eintragen.'}</p></div>`)+(cov.length?`<details id="cov" ${covOpen?'open':''}><summary>${ti>0?'Schon da oder vorher gekauft':'Schon im Vorrat'} (${cov.length})</summary>${cov.map(r=>`<div class="it"><span class="grow">${E(r.name)}</span><span class="mute">${r.sm&&!r.before?'vorhanden':r.before||r.have<r.need+r.prior?'aus einem Einkauf davor':E(fm(r.need+r.prior||r.min,r.unit))+' von '+E(fm(r.have,r.unit))}</span></div>`).join('')}</details>`:'');$('trips').scrollLeft=sx}
let covOpen=false;document.addEventListener('toggle',e=>{if(e.target.id=='cov')covOpen=e.target.open},true);
/* Inventur: geht alle Zutaten aus Rezepten und Vorrat nach Abteilungen durch. cfg/inv merkt sich, was gezählt ist */
let invOpen=false,iD=-1;
const inv=()=>S.cfg.inv||{},ion=()=>!!inv().on;
const imark=(...ks)=>['cfg','inv',{...inv(),done:{...inv().done,...Object.fromEntries(ks.map(k=>[k,1]))}}];
function iitems(){const m={},nm=new Set,sp={};for(const[k,x]of Object.entries(S.stock)){m[k]={k,name:x.name,unit:x.unit};nm.add(nk(x.name))}
 for(const r of Object.values(S.recipes))for(const i of plist(r.text))if(i.unit){const k=key(i.name,i.unit);m[k]??={k,name:i.name,unit:i.unit};m[k].rec=1;nm.add(nk(i.name))}else sp[nk(i.name)]??=i.name;
 for(const n in sp){const k=key(sp[n],'Pck');if(m[k])m[k].spice=1;else if(!nm.has(n))m[k]={k,name:sp[n],unit:'Pck',spice:1}}
 const d=inv().done||{};return Object.values(m).map(x=>({...x,qty:S.stock[x.k]?.qty||0,ok:!!d[x.k],dep:cat(x.name)})).sort((a,b)=>a.name.localeCompare(b.name,'de'))}
/* Ein Tipp ist eine halbe Packung, bei Stück, Dosen und Ähnlichem eins */
const istep=x=>['g','ml'].includes(x.unit)?(PR(x.k)?.pack/2||stp(x)):1;
const iset=(x,q)=>{const o=S.stock[x.k];q=+Math.max(0,q).toFixed(3);return[...(o||q>0?[['stock',x.k,{...(o||{name:x.name,unit:x.unit}),qty:q}]]:[]),imark(x.k)]};
const inext=(l)=>{for(let j=1;j<=DEP.length;j++){const k=(iD+j)%DEP.length;if(k!=iD&&l.some(x=>x.dep==k&&!x.ok))return k}return-1};
function vInv(){const on=ion(),l=iitems(),n=l.filter(x=>x.ok).length;if(!on)invOpen=false;$('inv').hidden=!invOpen;$('vnorm').hidden=invOpen;
 if(!invOpen){$('invgo').innerHTML=`<h3>Inventur</h3><p>${on?`Du hast ${n} von ${l.length} Artikeln gezählt.`:'Geh Abteilung für Abteilung durch und trag nur ein, was da ist. Den Rest setzt du mit einem Tipp auf leer.'}${inv().last?' <span class="mute">Letzte Inventur: '+E(df(inv().last,{day:'numeric',month:'long',year:'numeric'}))+'.</span>':''}</p><div class="row"><button class="b go" data-a="${on?'iopen':'istart'}" ${l.length&&ready?'':'disabled'}>${on?'Inventur fortsetzen':'Inventur starten'}</button>${on?'<button class="b" data-a="istart">Neu beginnen</button>':''}</div>`;return}
 if(!l.some(x=>x.dep==iD))iD=Math.max(0,DEP.findIndex((_,k)=>l.some(x=>x.dep==k&&!x.ok)));
 $('ihead').innerHTML=`<div class="bar" role="img" aria-label="${n} von ${l.length} gezählt"><i style="width:${l.length?n/l.length*100:0}%"></i></div><p class="mute">${n} von ${l.length} gezählt. Mit + und − änderst du um eine halbe Packung oder ein Stück. Der Haken bestätigt die Menge, die dort steht.</p>`;
 const q=$('iq').value.trim().toLowerCase(),sc=$('idep').scrollLeft;$('idep').hidden=!!q;
 $('idep').innerHTML=DEP.map((d,k)=>{const x=l.filter(i=>i.dep==k);return x.length?`<button class="chip" data-a="idep" data-id="${k}" aria-pressed="${k==iD}">${E(d)} ${x.filter(i=>i.ok).length}/${x.length}</button>`:''}).join('');$('idep').scrollLeft=sc;
 const sh=l.filter(x=>q?x.name.toLowerCase().includes(q):x.dep==iD),ae=document.activeElement,f=ae?.dataset?.iv?{k:ae.dataset.iv,v:ae.value,a:ae.selectionStart,b:ae.selectionEnd,d:ae.value!=ae.defaultValue}:null;
 $('ilist').innerHTML=sh.length?`<div class="cols" style="margin-top:8px">${sh.map(x=>{const id=E(x.k),nm=E(x.name),s=S.stock[x.k],sub=[x.spice?'':PR(x.k)?.pack>1?'Packung '+fm(PR(x.k).pack,x.unit):'',S.places[s?.place]?.name||'',s?.exp&&x.qty>0?'haltbar bis '+df(s.exp,{day:'numeric',month:'short',year:'numeric'}):''].filter(Boolean).join(' · ');
  return`<div class="iv${x.ok?' ok':''}"><input type="checkbox" data-a="iok" data-id="${id}" aria-label="${nm}: Menge stimmt" ${x.ok?'checked':''}><span><strong>${nm}</strong>${sub?`<small>${E(sub)}</small>`:''}</span><span class="step">${x.spice?`<button class="w" data-a="ino" data-id="${id}" aria-pressed="${x.ok&&!x.qty}" aria-label="${nm} leer">leer</button><button class="w" data-a="iyes" data-id="${id}" aria-pressed="${x.qty>0}" aria-label="${nm} da">da</button>`:`<button data-a="im" data-id="${id}" aria-label="${nm} weniger">−</button><input data-iv="${id}" aria-label="${nm}, Menge" value="${E(fm(x.qty,x.unit))}"><button data-a="ip" data-id="${id}" aria-label="${nm} mehr">+</button>`}</span></div>`}).join('')}</div>`:'<p class="mute">Keine Zutat passt dazu. Trag sie unten neu ein.</p>';
 if(f){const e=[...document.querySelectorAll('[data-iv]')].find(e=>e.dataset.iv==f.k);if(e){if(f.d)e.value=f.v;e.focus({preventScroll:true});try{e.setSelectionRange(f.a,f.b)}catch{}}}
 const left=sh.filter(x=>!x.ok).length,nx=inext(l);$('inext').innerHTML=q?'':`<div style="margin-top:14px"><button class="b go" style="width:100%;min-height:52px" data-a="inext">${left?(left==1?'1 übriger Artikel ist leer':left+' übrige Artikel sind leer')+', ':''}${nx<0?(left?'abschließen':'Inventur abschließen'):(left?'weiter zu ':'Weiter zu ')+E(DEP[nx])}</button></div>`}
function vStock(st,soon,low){vInv();if(invOpen)return;const F={alle:st,...(Object.keys(S.places).length?{'ohne Ort':st.filter(s=>!S.places[s.place])}:{}),'läuft bald ab':soon,knapp:low,leer:st.filter(s=>s.qty<=0)};if(!F[sF])sF='alle';const ps=places();
 $('places').innerHTML=ps.length?`<p class="mute">Scanne den QR-Code eines Bereichs oder tippe ihn an. Dann trägst du Lebensmittel per Barcode oder von Hand ein.</p><div class="row" style="margin:10px 0">${ps.map(p=>`<button class="chip" data-a="place" data-id="${E(p.id)}">${E(p.name)} (${st.filter(s=>s.place==p.id).length})</button>`).join('')}</div><div class="row"><button class="b" data-a="pnew">Bereiche anlegen</button><button class="b" data-a="pdf">Etiketten als PDF</button></div>`:`<p>Leg deine Schubladen, Schränke und Kühlfächer an. Jeder Bereich bekommt einen QR-Code zum Ausdrucken und Aufkleben.</p><button class="b" data-a="pnew" style="margin-top:10px">Bereiche anlegen</button>`;
 $('sf').innerHTML=Object.entries(F).map(([k,l])=>`<button class="chip" data-a="sf" data-id="${k}" aria-pressed="${k==sF}">${k[0].toUpperCase()+k.slice(1)} ${l.length}</button>`).join('');
 const q=$('sq').value.toLowerCase(),l=F[sF].filter(s=>s.name.toLowerCase().includes(q));
 $('stock').innerHTML=!st.length?`<div class="empty"><h2>${ready?'Der Vorrat ist noch leer':'Lädt …'}</h2><p>Schreib oben, was du zu Hause hast. Tippe danach auf einen Eintrag, um Haltbarkeit und Mindestbestand festzulegen: Was darunter fällt, landet automatisch auf der Einkaufsliste.</p></div>`:!l.length?'<p class="mute">Kein Eintrag passt dazu.</p>':`<div class="cols">${DEP.map((d,k)=>{const x=l.filter(s=>cat(s.name)==k).sort((a,b)=>a.name.localeCompare(b.name,'de'));return x.length?`<div class="dep"><h3>${E(d)}</h3>${x.map(s=>{const e=expd(s),w=e!=null&&s.qty>0&&e<=5;return`<div class="st"><button data-a="sedit" data-id="${E(s.id)}"><strong>${E(s.name)}</strong><small class="${w?'warn':''}">${[S.places[s.place]?.name||'',s.exp?(e<0?'abgelaufen seit ':'haltbar bis ')+df(s.exp,{day:'numeric',month:'short',year:'numeric'}):'',s.min?'mindestens '+fm(s.min,s.unit):''].filter(Boolean).map(E).join(' · ')||'Haltbarkeit, Mindestbestand …'}</small></button><span class="step"><button data-a="sm" data-id="${E(s.id)}" aria-label="${E(s.name)} weniger">−</button><b>${E(fm(s.qty,s.unit))}</b><button data-a="sp" data-id="${E(s.id)}" aria-label="${E(s.name)} mehr">+</button></span>${s.min?`<div class="bar"><i style="width:${Math.min(100,s.qty/s.min*50)}%;${s.qty<s.min?'background:var(--bad)':''}"></i></div>`:''}</div>`}).join('')}</div>`:''}).join('')}</div>`}
const okI=i=>i.qty==null?has(i.name):(S.stock[key(i.name,i.unit)]?.qty||0)>=i.qty-1e-6;
const rcost=ing=>ing.reduce((a,i)=>{const p=i.qty!=null&&PR(key(i.name,i.unit));return a+(p&&p.pack?i.qty/p.pack*p.price:0)},0);
function vRec(){const all=recs().map(r=>{const ing=need1({rid:r.id,portions:cfg().persons});return{...r,ing,ok:ing.filter(okI).length}});
 const F={alle:all,'jetzt kochbar':all.filter(r=>r.ing.length&&r.ok==r.ing.length)};
 $('rf').innerHTML=all.length?Object.entries(F).map(([k,l])=>`<button class="chip" data-a="rf" data-id="${k}" aria-pressed="${k==rF}">${k[0].toUpperCase()+k.slice(1)} ${l.length}</button>`).join(''):'';
 const q=$('rq').value.toLowerCase(),l=F[rF].filter(r=>(r.name+' '+r.text).toLowerCase().includes(q)),op=new Set([...document.querySelectorAll('.rec details[open]')].map(d=>d.dataset.id));
 $('recs').innerHTML=!all.length?(ready?none():''):!l.length?'<p class="mute">Kein Rezept passt dazu.</p>':`<div class="recs">${l.map(r=>`<article class="rec" style="--c:${colr(r.id)}"><h3>${E(r.name)}</h3><div><p>Für ${nf(cfg().persons)} ${cfg().persons==1?'Person':'Personen'} · ${r.ok} von ${r.ing.length} Zutaten vorrätig${rcost(r.ing)?' · ca. '+eur(rcost(r.ing)/cfg().persons)+' pro Portion':''}</p><details data-id="${E(r.id)}" ${op.has(r.id)?'open':''}><summary>Zutaten und Zubereitung</summary><ul>${r.ing.map(i=>`<li><span>${E(fm(i.qty,i.unit))} ${E(i.name)}</span><span class="${okI(i)?'mute':'warn'}">${okI(i)?'da':'fehlt'}</span></li>`).join('')}</ul>${r.notes?`<p class="pre">${E(r.notes)}</p>`:''}</details><div class="row"><button class="b go" data-a="plan" data-id="${E(r.id)}">Einplanen</button><button class="b" data-a="rec" data-id="${E(r.id)}">Bearbeiten</button></div></div></article>`).join('')}</div>`}

/* Monatsplaner: probiert viele Pläne durch und behält den besten je Ziel */
const VAR=[{k:'spar',n:'Günstig',t:'Preis zuerst, Ausgewogenheit bleibt Pflicht',C:1.6,B:2,V:.7},{k:'fit',n:'Ausgewogen',t:'Nah an den Empfehlungen der DGE',C:.5,B:5,V:1.2},{k:'bunt',n:'Abwechslungsreich',t:'Möglichst wenige Wiederholungen',C:.4,B:2.5,V:4}];
const KG=[[/spaghetti|nudel|lasagne|cannelloni/i,1],[/reis/i,2],[/kartoffel/i,3],[/brötchen|baguette|wrap|teig/i,4],[/couscous|frik/i,5]];
const cfg=()=>({persons:3,days:[1,2,3,4,5,6,0],...S.cfg.plan});
function model(pers,wd){const x=D(M),n=new Date(x.getFullYear(),x.getMonth()+1,0).getDate(),t=today(),ids=Object.keys(S.recipes),ix={},I=[];
 const ing=(nm,u)=>{const k=key(nm,u);if(ix[k]==null){ix[k]=I.length;const q=info(nm,u);if(q.pack&&butcher(nm,u)){const z=u=='g'?50:1;q.price*=z/q.pack;q.pack=z}I.push({k,name:nm,unit:u,...q})}return ix[k]};
 const vec=(rid,por)=>{const o={L:[],meat:0,fish:0,veg:0,pul:0,oil:0,carb:0,rid,por};let bk=0;for(const i of need1({rid,portions:por})){if(i.qty==null)continue;const j=ing(i.name,i.unit),q=I[j],g=i.qty*q.g/por;o.L.push(j,i.qty);if(q.cls=='M')o.meat+=g;if(q.cls=='F')o.fish+=g;if(q.cls=='V')o.veg+=g;if(q.cls=='P'){o.pul+=g;o.veg+=g}if(/öl$/i.test(i.name)&&u25(i.qty/por))o.oil=1;if(q.cls=='K'&&g>bk){bk=g;o.carb=KG.find(r=>r[0].test(i.name))?.[1]||6}}return o};
 const u25=v=>v>=25,R=ids.map(id=>vec(id,pers)),days=[],fix=[],free=[];
 const pr={};for(const m of meals()){if(m.cooked||m.date<t)continue;if(m.date<M+'-01')for(const i of need1(m))if(i.qty!=null){const j=ing(i.name,i.unit);pr[j]=(pr[j]||0)+i.qty}}
 for(let d=1;d<=n;d++){const s=M+'-'+p2(d);if(s<t)continue;const f=meals().filter(m=>m.date==s),w=D(s).getDay(),i=days.length;days.push({s,w});fix.push(f.filter(m=>!m.cooked&&m.rid!=OUT).map(m=>vec(m.rid,m.portions)));if(!f.length&&wd.includes(w))free.push(i)}
 let wn=0;days.forEach((d,i)=>{if(i&&d.w==1)wn++;d.wk=wn});const wl=Array(wn+1).fill(0);days.forEach(d=>wl[d.wk]++);
 const h0=I.map((q,j)=>Math.max(0,(S.stock[q.k]?.qty||0)-(pr[j]||0)));
 return{I,R,ids,days,fix,free,wl,h0,pers}}
function score(X,P,W,full){const{I,R,days,fix,wl,h0}=X,m=I.length,have=X.hv??=new Float64Array(m),ex=X.ex??=new Float64Array(m);let cost=0,waste=0,bal=0,va=0,meatT=0,fishT=0,vegD=0,pulD=0,vegG=0,md=0;
 for(let j=0;j<m;j++){have[j]=h0[j];ex[j]=I[j].life}const nw=wl.length,me=Array(nw).fill(0),fi=Array(nw).fill(0),pu=Array(nw).fill(0),fr=Array(nw).fill(0),last={};let pc=0,pm=0,cook=0;
 for(let d=0;d<days.length;d++){const l=P[d]>=0?[...fix[d],R[P[d]]]:fix[d],w=days[d].wk;if(!l.length){pc=pm=0;continue}
  for(const r of l){cook++;for(let i=0;i<r.L.length;i+=2){const j=r.L[i],q=r.L[i+1],c=I[j];if(have[j]>0&&d>ex[j]){if(c.pack)waste+=have[j]/c.pack*c.price;have[j]=0}if(have[j]<q-1e-6){const n=c.pack?Math.ceil((q-have[j])/c.pack-1e-6):1,b=c.pack?n*c.pack:q-have[j];if(c.pack)cost+=n*c.price;have[j]+=b;ex[j]=d+c.life}have[j]-=q}
   me[w]+=r.meat;fi[w]+=r.fish>30?1:0;pu[w]+=r.pul>40?1:0;fr[w]+=r.oil;meatT+=r.meat;vegG+=r.veg;md++;if(r.fish>30)fishT++;if(r.pul>40)pulD++;if(!r.meat&&!r.fish)vegD++;bal+=Math.max(0,150-r.veg)/75;
   if(last[r.rid]!=null){const g=d-last[r.rid];va+=.6+(g<14?(14-g)/2.5:0);if(g<5)va+=6}last[r.rid]=d;if(pc&&pc==r.carb)va+=1;if(pm&&r.meat)va+=.5;pc=r.carb;pm=r.meat>0}}
 for(let w=0;w<nw;w++){const f=wl[w]/7;bal+=Math.max(0,me[w]-300*f)/40+Math.max(0,fi[w]-2)*3+Math.max(0,fr[w]-1)*2;if(f>.7&&cook/days.length>.6){if(!fi[w])bal+=3;if(!pu[w])bal+=3}}
 let rest=0;for(let j=0;j<m;j++)if(have[j]>0&&I[j].pack){const v=have[j]/I[j].pack*I[j].price;if(I[j].life<=14)waste+=v;else rest+=v}
 const use=cost-rest*.8,sc=W?W.C*use/X.pers+W.B*bal+W.V*va:0;
 return full?{sc,cost,waste,rest,meat:meatT/(days.length/7),fish:fishT,veg:vegD,pul:pulD,vegG:md?vegG/md:0,cook}:sc}
let OR=null,run=0;
async function solve(pers,wd,tell){const X=model(pers,wd),n=X.R.length,F=X.free,my=++run,rnd=Math.random,blank=()=>X.days.map(()=>-1),rand=()=>{const p=blank();for(const d of F)p[d]=Math.floor(rnd()*n);return p};if(!F.length||!n)return null;
 let base=0;for(let i=0;i<60;i++)base+=score(X,rand(),null,1).cost;base/=60;const out=[],N=16000;let tm=performance.now();
 for(const[vi,W]of VAR.entries()){let P=rand(),s=score(X,P,W),B=[...P],bs=s;for(let i=0;i<N;i++){const T=6*Math.pow(.01,i/N),a=F[Math.floor(rnd()*F.length)],o=P[a];let b=-1,ob;if(rnd()<.35&&F.length>1){b=F[Math.floor(rnd()*F.length)];ob=P[b];P[a]=ob;P[b]=o}else P[a]=Math.floor(rnd()*n);
   const z=score(X,P,W);if(z<=s||rnd()<Math.exp((s-z)/T)){s=z;if(s<bs){bs=s;B=[...P]}}else{if(b>=0)P[b]=ob;P[a]=o}
   if(!(i&63)&&performance.now()-tm>30){tell((vi+i/N)/3);await new Promise(r=>setTimeout(r));tm=performance.now();if(my!=run)return null}}
  const q=score(X,B,W,1),us={};B.forEach((r,d)=>[...X.fix[d],...(r>=0?[X.R[r]]:[])].forEach(v=>{for(let i=0;i<v.L.length;i+=2){const u=us[v.L[i]]??={q:0,n:new Set};u.q+=v.L[i+1];u.n.add(d)}}));
  const sh=Object.entries(us).map(([j,u])=>({...X.I[j],q:u.q,n:u.n.size})).filter(u=>u.n>=3&&u.pack&&(u.cls=='V'||u.cls=='K'||u.cls=='M')).sort((a,b)=>b.n-a.n).slice(0,4);
  out.push({W,...q,sh,set:new Set(B.filter(v=>v>=0)).size,plan:B.map((r,d)=>r>=0?{date:X.days[d].s,rid:X.ids[r]}:null).filter(Boolean)})}
 return{out,base,pers,M,weeks:X.days.length/7}}
function vOpt(){const c=cfg(),h=`<form data-f="opt"><h2>Optimaler Plan für ${E(df(M,{month:'long'}))}</h2><p class="mute">Berechnet drei Pläne aus deinen Rezepten. Angebrochene Packungen werden an den nächsten Tagen aufgebraucht, dein Vorrat zählt mit. Bereits geplante Tage bleiben, wie sie sind.</p>
 <div class="row sp"><b>Personen</b><span class="step"><button type="button" data-a="om" aria-label="Eine Person weniger">−</button><b id="o_p">${c.persons}</b><button type="button" data-a="op" aria-label="Eine Person mehr">+</button></span></div>
 <div><b>Kochtage</b><div class="wd">${[[1,'Mo'],[2,'Di'],[3,'Mi'],[4,'Do'],[5,'Fr'],[6,'Sa'],[0,'So']].map(d=>`<button type="button" class="chip" data-a="od" data-id="${d[0]}" aria-pressed="${c.days.includes(d[0])}">${d[1]}</button>`).join('')}</div></div>
 <div class="row"><button class="b go" id="o_go">${OR?'Neu berechnen':'Pläne berechnen'}</button><button type="button" class="b" data-a="close">Schließen</button></div><div class="bar" id="o_b" hidden><i style="width:0"></i></div>
 ${OR?`<p>Ein zufällig gefüllter Monat würde im Schnitt etwa ${eu0(OR.base)} kosten.</p>`+OR.out.map((o,i)=>`<section class="opt"><div class="row sp"><h3>${o.W.n}</h3><b class="big">ca. ${eu0(o.cost)}</b></div><p class="mute">${o.W.t}. ${OR.base-o.cost>1?`Spart etwa ${eu0(OR.base-o.cost)}, `:''}${eur((o.cost-o.rest)/Math.max(1,o.cook*OR.pers))} pro Portion.</p>
 <ul><li><b>${Math.round(o.meat)} g</b> Fleisch pro Person und Woche</li><li><b>${o.fish} ×</b> Fisch, <b>${o.pul} ×</b> Hülsenfrüchte</li><li><b>${o.veg} ×</b> vegetarisch</li><li><b>${Math.round(o.vegG)} g</b> Gemüse pro Portion</li><li><b>${o.set}</b> verschiedene Gerichte</li><li><b>${eur(o.waste)}</b> Reste, die verderben könnten</li></ul>
 ${o.sh.length?`<p><b>Mehrfach genutzt:</b> ${o.sh.map(u=>E(fm(Math.ceil(u.q/u.pack-1e-6)*u.pack,u.unit)+' '+u.name+' für '+u.n+' Gerichte')).join(', ')}</p>`:''}
 <details><summary>Alle Tage ansehen</summary>${o.plan.map(p=>`<div class="od"><span>${E(df(p.date,{weekday:'short',day:'numeric'}))}</span><span>${E(S.recipes[p.rid]?.name)}</span></div>`).join('')}</details><button type="button" class="b go" data-a="take" data-id="${i}">Diesen Plan übernehmen</button></section>`).join('')+'<p class="mute">Preise sind Schätzwerte für Discounter und gelten für wöchentliche Frischeinkäufe. Gewürze ohne Menge sind nicht eingerechnet. Nährwerte wie Kalorien werden nicht geprüft.</p>':''}</form>`;return h}

/* Schubladen */
const PURL=location.origin+location.pathname+'#ort-';
const places=()=>Object.entries(S.places).map(([id,p])=>({id,...p})).sort((a,b)=>a.name.localeCompare(b.name,'de',{numeric:true}));
const LIB={qr:['qrcode','qrcode.js'],read:['jsQR','jsQR.js'],pdf:['jspdf','jspdf.js']};
const lib=k=>window[LIB[k][0]]?Promise.resolve(window[LIB[k][0]]):new Promise((ok,no)=>{const x=document.createElement('script');x.src='vendor/'+LIB[k][1];x.onload=()=>ok(window[LIB[k][0]]);x.onerror=no;document.head.append(x)});
const code=(Q,id)=>{const q=Q(0,'M');q.addData(PURL+id);q.make();return q};
const openPlace=id=>{tab='vorrat';render();if(S.places[id])dlg('place',id);else toast('Diesen Bereich gibt es nicht mehr. Leg ihn neu an und drucke ein neues Etikett.')};
const qv=(t,u)=>{const i=parse(t+' x');return i&&i.qty!=null&&i.unit==u?i.qty:num(t)};
const dvals=()=>Object.fromEntries([...$('dlg').querySelectorAll('input,select,textarea')].filter(e=>e.id).map(e=>[e.id,e.value]));
async function scan(f){try{toast('Code wird gelesen …');const J=await lib('read'),b=await createImageBitmap(f),c=document.createElement('canvas'),g=c.getContext('2d',{willReadFrequently:true});
 for(const w of[1000,1600,600,350]){const z=Math.min(1,w/Math.max(b.width,b.height));c.width=b.width*z;c.height=b.height*z;g.drawImage(b,0,0,c.width,c.height);const r=J(g.getImageData(0,0,c.width,c.height).data,c.width,c.height),m=r&&r.data.match(/#ort-([a-z0-9]+)$/);if(m){$('toast').hidden=true;return openPlace(m[1])}if(r)return toast('Dieser QR-Code gehört nicht zu deinen Bereichen.')}
 toast('Kein Code erkannt. Geh näher heran und halte das Handy ruhig.')}catch{toast('Das Foto ließ sich nicht lesen. Tippe stattdessen den Bereich an.')}}
let dl=null;

/* Barcodes: codes/{Nummer} merkt sich Zutat, Einheit und Inhalt je Packung */
let ask=null,bctx=null,lastC='';
const gtin=t=>{t=String(t).replace(/[\s-]/g,'');if(!/^(\d{8}|\d{12,13})$/.test(t))return'';const d=[...t].reverse().reduce((a,x,i)=>a+x*(i%2?3:1),0);return d%10?'':t.length==12?'0'+t:t};
const norm=i=>{const k=ings()[nk(i.name)],p=k&&PR(key(k.name,k.unit))?.pack,b=k&&{...i,name:k.name,unit:k.unit};
 if(i.qty==null)return k?{...b,qty:p||(k.unit=='g'?500:1)}:{...i,qty:1,unit:'Pck'};return p&&k.unit!=i.unit&&(i.unit=='Pck'||i.unit=='Stk')?{...b,qty:i.qty*p}:i};
const ilist=id=>`<datalist id="${id}">${Object.values(ings()).map(i=>i.name).sort((a,b)=>a.localeCompare(b,'de')).map(n=>`<option value="${E(n)}"></option>`).join('')}</datalist>`;
const shopCode=c=>c.length==13&&c[0]=='2';
const ings=()=>{const m={};for(const r of Object.values(S.recipes))for(const i of plist(r.text))if(i.unit)m[nk(i.name)]??=i;for(const s of Object.values(S.stock))m[nk(s.name)]??=s;return m};
/* EAN lesen: viele Messlinien in 12 Richtungen, Strichbreiten vergleichen. Eine Nummer gilt erst, wenn mehrere Linien sie gleich lesen */
const EL=['3211','2221','2122','1411','1132','1231','1114','1312','1213','3112'].map(p=>[...p].map(Number)),EG=EL.map(p=>[...p].reverse()),EP=['LLLLLL','LLGLGG','LLGGLG','LLGGGL','LGLLGG','LGGLLG','LGGGLL','LGLGLG','LGLGGL','LGGLGL'];
function eanLine(v,n){const e=[];let pd=0,best=0,bi=0,mx=0;const d=new Float32Array(n);for(let i=2;i<n-2;i++){d[i]=(v[i+1]-v[i-1])*2+v[i+2]-v[i-2];const a=Math.abs(d[i]);if(a>mx)mx=a}
 const th=Math.max(10,mx*.06);for(let i=3;i<n-3;i++){const a=d[i],s=Math.sign(a);if(Math.abs(a)>=th&&Math.abs(a)>=Math.abs(d[i-1])&&Math.abs(a)>Math.abs(d[i+1])&&s==Math.sign(d[i-1]||a)){const y0=Math.abs(d[i-1]),y1=Math.abs(a),y2=Math.abs(d[i+1]),q=y0-2*y1+y2,p=i+(q?(y0-y2)/(2*q):0),l=e[e.length-1];if(l&&l[1]==s){if(y1>l[2]){l[0]=p;l[2]=y1}}else e.push([p,s,y1])}}
 const out=[],m=e.length;for(const rev of[0,1]){const pos=rev?e.map(x=>[n-x[0],-x[1]]).reverse():e;for(const[N,D,M]of[[59,6,95],[43,4,67]])for(let i=0;i+N<m;i++){if(pos[i][1]>0)continue;const T=pos[i+N][0]-pos[i][0],u=T/M;if(u<.9)continue;if(i&&pos[i][0]-pos[i-1][0]<u*4)continue;if(i+N+1<m&&pos[i+N+1][0]-pos[i+N][0]<u*4)continue;
   const w=j=>pos[i+j+1][0]-pos[i+j][0],g=3+D*4,G=[0,1,2,g,g+1,g+2,g+3,g+4,N-3,N-2,N-1];let bar=0,nb=0,sp=0,ns=0,bad=0;for(const j of G){const x=w(j)/u;if(x<.25||x>2.1){bad=1;break}if(j%2)sp+=x,ns++;else bar+=x,nb++}if(bad)continue;const bias=(bar/nb-sp/ns)/2;
   let s='',par='',err=0;for(let k=0;k<D*2;k++){const o=k<D?3+k*4:g+5+(k-D)*4,W=[0,1,2,3].map(j=>w(o+j)),t=W[0]+W[1]+W[2]+W[3];if(Math.abs(t/u-7)>1.4){err=99;break}const q=W.map((x,j)=>x/t*7-((o+j)%2?-bias:bias));let b=9e9,bd=0,bp='';for(const[S,c]of k<D&&D==6?[[EL,'L'],[EG,'G']]:[[EL,'L']])for(let z=0;z<10;z++){let r=0;for(let j=0;j<4;j++)r+=(q[j]-S[z][j])**2;if(r<b){b=r;bd=z;bp=c}}if(b>1.3){err=99;break}err+=b;s+=bd;if(k<D)par+=bp}
   if(err/(D*2)>.45)continue;if(D==6){const f=EP.indexOf(par);if(f<0)continue;s=f+s}if(gtin(s))out.push(s)}}
 return out}
function eanFind(px,w,h,dirs=[0,90,15,165,75,105,30,150,60,120,45,135]){const L=new Float32Array(w*h);for(let i=0,j=0;i<L.length;i++,j+=4)L[i]=px[j]*.3+px[j+1]*.59+px[j+2]*.11;const R=Math.hypot(w,h),votes={},v=new Float32Array(Math.ceil(R)+2);
 for(const deg of dirs){const a=deg*Math.PI/180,cx=Math.cos(a),cy=Math.sin(a),st=Math.max(4,Math.min(w,h)/110);for(let o=-R/2;o<R/2;o+=st){let n=0;for(let t=-R/2;t<R/2;t++){const x=w/2+cx*t-cy*o,y=h/2+cy*t+cx*o;if(x<3||y<3||x>w-4||y>h-4){if(n)break;continue}let s=0;for(const q of[-1.5,0,1.5]){const X=x-cy*q,Y=y+cx*q,i=X|0,j=Y|0,fx=X-i,fy=Y-j,k=j*w+i;s+=(L[k]*(1-fx)+L[k+1]*fx)*(1-fy)+(L[k+w]*(1-fx)+L[k+w+1]*fx)*fy}v[n++]=s/3}
   if(n>95)for(const c of eanLine(v,n))votes[c]=(votes[c]||0)+1}
  const r=Object.entries(votes).sort((a,b)=>b[1]-a[1]);if(r.length&&r[0][1]>=(r[0][0].length==8?4:3)&&r[0][1]>=2*(r[1]?.[1]||0))return r[0][0]}
 return''}
async function readBar(f){const b=await createImageBitmap(f);
 if(window.BarcodeDetector)try{for(const r of await new BarcodeDetector({formats:['ean_13','ean_8','upc_a']}).detect(b)){const g=gtin(r.rawValue);if(g)return g}}catch{}
 const c=document.createElement('canvas'),g=c.getContext('2d',{willReadFrequently:true});for(const w of[1600,900,2600]){const z=Math.min(1,w/Math.max(b.width,b.height));c.width=b.width*z;c.height=b.height*z;g.drawImage(b,0,0,c.width,c.height);const r=eanFind(g.getImageData(0,0,c.width,c.height).data,c.width,c.height);if(r)return r;await new Promise(r=>setTimeout(r))}
 return''}
const barGo=(c,m)=>{if(!c)return dlg('bman',m||'Kein Barcode erkannt.');dlg('bar',c);if(bctx&&S.codes[c]&&!shopCode(c)){$('dlg').querySelector('form').requestSubmit();if(cur?.k=='bok')cur.code=c}};
const barCtx=()=>{if(cur?.k=='place')bctx={id:cur.id,v:dvals()};else if(!cur)bctx=null;return cur?.k},barEnd=(at,c,m)=>{if(cur?.k==at)barGo(c,m)};
async function scanBar(e){const f=e.files[0],l=e.previousElementSibling,t=l.textContent;e.value='';if(!ready)return toast('Einen Moment, die Daten laden noch.');
 const at=barCtx();l.textContent='Wird gelesen …';let c='',m='';
 try{c=await readBar(f)}catch{m='Das Foto ließ sich nicht lesen.'}l.textContent=t;barEnd(at,c,m)}
const bback=()=>{const b=bctx;bctx=null;if(b&&S.places[b.id])dlg('place',b.id,b.v);else $('dlg').close()};
const bunit=()=>{let u=$('b_u').value,x=1;if(u=='kg'){u='g';x=1000}if(u=='l'){u='ml';x=1000}return[u,x]};
/* Einheit aus den Rezepten übernehmen und zeigen, was schon da ist */
function bup(name){const n=$('b_n').value.trim(),i=ings()[nk(n)];if(name&&i&&!$('b_u').dataset.own)$('b_u').value=i.unit;const[u]=bunit(),k=key(n,u),o=n&&S.stock[k];$('b_q').placeholder=PR(k)?.pack?'z. B. '+de(PR(k).pack):'';
 $('b_have').hidden=!(o&&o.qty>0);if(o&&o.qty>0)$('b_h').options[0].textContent='Dazulegen zu '+fm(o.qty,o.unit);if(ion())$('b_h').value=inv().done?.[k]?'add':'set'}
async function lookup(){const c=cur.id,b=$('b_ask'),r=$('b_r');b.disabled=true;b.textContent='Wird gesucht …';r.hidden=true;let a=null,m='';
 try{a=ask.product?await ask.product(c,Object.values(ings()).map(i=>i.name)):await ask.json(`Welches Lebensmittel oder Haushaltsprodukt hat den Barcode (GTIN/EAN) ${c}? Suche im Web nach genau dieser Nummer, zum Beispiel bei Open Food Facts. Rate nicht: Nur wenn eine Quelle genau diese Nummer nennt, ist found true.
Antworte nur mit JSON: {"found":true oder false,"product":"Marke und Produktname","name":"allgemeine Zutat auf Deutsch ohne Marke","qty":Inhalt der Packung als Zahl,"unit":"g, ml oder Stk","url":"Adresse der Quelle"}
Gewicht in g, Flüssiges in ml, Eier und Ähnliches in Stk. Passt die Zutat zu einer aus dieser Liste, schreib name genau so: ${Object.values(ings()).map(i=>i.name).slice(0,250).join(', ')}`,{webSearch:true})}
 catch(e){m=e?.code=='rate_limited'?'Gerade sind zu viele Anfragen unterwegs. Versuch es später noch einmal.':'Die Suche hat nicht geklappt. Trag das Produkt selbst ein.'}
 if(cur?.k!='bar'||cur.id!=c||!$('b_ask'))return;b.disabled=false;b.textContent='Noch einmal suchen';r.hidden=false;
 if(!a?.found||typeof a.name!='string'||!a.name.trim()){r.textContent=m||'Zu dieser Nummer wurde nichts gefunden. Trag das Produkt selbst ein.';return}
 $('b_n').value=a.name.trim().slice(0,60);{const k=ings()[nk(a.name.trim())],g=k&&PR(key(k.name,k.unit))?.g;if(k&&k.unit!=a.unit&&!['g','ml'].includes(k.unit)){a.qty=['Dose','Glas','Pck','Becher','Flasche'].includes(k.unit)?1:['g','ml'].includes(a.unit)&&+a.qty>0&&g?Math.max(1,Math.round(a.qty/g)):0;a.unit=k.unit}}
 if(+a.qty>0&&UN.includes(a.unit)){$('b_q').value=de(+a.qty);$('b_u').value=a.unit;$('b_u').dataset.own=1}bup();
 r.textContent='Gefunden: '+String(a.product||a.name).slice(0,120)+'. Vergleiche Inhalt und Einheit mit der Packung. ';if(/^https:\/\//.test(a.url)){const l=document.createElement('a');l.href=a.url;l.textContent='Quelle';l.style.color='var(--link)';r.append(l)}}

/* Dialoge */
const opt=(l,v,f=x=>x)=>l.map((x,i)=>`<option value="${E(f(x,i))}" ${String(f(x,i))==String(v)?'selected':''}>${E(x)}</option>`).join('');
const foot=del=>`<div class="row sp"><div class="row"><button class="b go">Speichern</button><button type="button" class="b" data-a="close">Abbrechen</button></div>${del?`<button type="button" class="b bad" data-a="${del}">${del=='xreset'?'Zurücksetzen':'Löschen'}</button>`:''}</div>`;
const de=n=>String(+n.toFixed(2)).replace('.',',');
function dlg(k,id,vals){let h='';
 if(k=='rec'){const r=S.recipes[id]||{name:'',portions:cfg().persons,text:'',notes:''};h=`<form data-f="rec"><h2>${S.recipes[id]?'Rezept bearbeiten':'Neues Rezept'}</h2><div class="g2" style="grid-template-columns:minmax(0,1fr) 110px"><label>Name<input id="r_name" required value="${E(r.name)}" autocomplete="off"></label><label>Portionen<input id="r_p" inputmode="decimal" value="${E(de(r.portions))}"></label></div><label>Zutaten, eine pro Zeile<textarea id="r_text" rows="8" placeholder="400 g Spaghetti&#10;1 Dose Tomaten&#10;2 EL Olivenöl&#10;Salz">${E(r.text)}</textarea></label><div id="prev" aria-live="polite"></div><label>Zubereitung (freiwillig)<textarea id="r_notes" rows="4">${E(r.notes)}</textarea></label>${foot(S.recipes[id]?'rdel':'')}</form>`}
 if(k=='stock'){const s=S.stock[id];if(!s)return;h=`<form data-f="sedit"><h2>${E(s.name)}</h2><div class="g2"><label>Menge<input id="s_q" inputmode="decimal" value="${de(s.qty)}"></label><label>Einheit<select id="s_u">${opt(UN,s.unit)}</select></label><label>Mindestbestand<input id="s_min" inputmode="decimal" placeholder="keiner" value="${s.min?de(s.min):''}"></label><label>Haltbar bis<input id="s_exp" type="date" value="${E(s.exp||'')}"></label></div><label>Abteilung<select id="s_dep">${opt(DEP,cat(s.name),(x,i)=>i)}</select></label>${Object.keys(S.places).length?`<label>Bereich<select id="s_pl"><option value="">ohne festen Ort</option>${places().map(p=>`<option value="${E(p.id)}" ${p.id==s.place?'selected':''}>${E(p.name)}</option>`).join('')}</select></label>`:''}${foot('sdel')}</form>`}
 if(k=='amt'){const r=calc().find(r=>r.id==id);if(!r)return;h=`<form data-f="amt"><h2>${E(r.name)}</h2>${r.sm?'<p class="mute">Ohne feste Menge im Rezept, z. B. ein Gewürz.</p>':`<p>Berechnet: ${E(fm(r.calc,r.unit))}. Trag ein, wie viel du wirklich kaufst; der Rest geht in den Vorrat.</p><label>Kaufmenge in ${E(r.unit)}<input id="a_q" inputmode="decimal" value="${de(r.qty)}"></label><div class="g2"><label>${r.bu?'Preis gilt für, in':'Packungsgröße in'} ${E(r.unit)}<input id="a_pk" inputmode="decimal" value="${r.p?.pack?de(r.p.pack):''}"></label><label>${r.bu?'Preis in €':'Preis je Packung in €'}<input id="a_pr" inputmode="decimal" value="${r.p?.price?de(r.p.price):''}"></label></div>`}<label>Abteilung<select id="a_dep">${opt(DEP,r.dep,(x,i)=>i)}</select></label><label>Laden<select id="a_st"><option value="0">REWE</option><option value="1" ${r.bu?'selected':''}>Fleischer</option></select></label>${foot(r.ex.length||r.own?'xreset':'')}${r.ex.length?'<p class="mute">Zurücksetzen entfernt auch dein Extra von der Liste.</p>':''}</form>`}
 if(k=='opt')h=vOpt();
 if(k=='pnew')h=`<form data-f="pnew"><h2>Bereiche anlegen</h2><label>Namen, einer pro Zeile<textarea id="p_names" rows="6" placeholder="Schublade 1&#10;Gewürzschublade&#10;Kühlschrank&#10;Gefrierfach"></textarea></label>${foot('')}</form>`;
 if(k=='place'){const p=S.places[id];if(!p)return;const l=Object.entries(S.stock).filter(([,s])=>s.place==id).sort((a,b)=>a[1].name.localeCompare(b[1].name,'de')),o=Object.entries(S.stock).filter(([,s])=>s.place!=id).sort((a,b)=>a[1].name.localeCompare(b[1].name,'de'));
  h=`<form data-f="place"><h2>${E(p.name)}</h2><p class="mute">${p.counted?'Zuletzt gezählt am '+E(df(p.counted,{day:'numeric',month:'long',year:'numeric'}))+'. ':''}${l.length?'Trag ein, wie viel jetzt da ist.':'Hier liegt noch nichts. Scanne einen Barcode oder tippe den ersten Artikel ein.'}</p><div class="pin"><div class="add"><input id="p_new" list="p_l" aria-label="Neuer Artikel in diesem Bereich" placeholder="Von Hand, z. B. Reis oder 500 g Reis" autocomplete="off"><button type="button" class="b" data-a="padd">Dazu</button></div><div><label class="scan b go" style="display:flex;justify-content:center"><span style="font-weight:600">Barcode scannen</span><input id="d_scan" data-scan="bar" type="file" accept="image/*" capture="environment"></label></div>${ilist('p_l')}</div>${l.map(([k,s])=>`<div class="ct"><span><strong>${E(s.name)}</strong><small>in ${E(s.unit)}</small></span><span class="step"><button type="button" data-a="cm" data-id="${E(k)}" aria-label="${E(s.name)} weniger">−</button><input id="c_${E(k)}" inputmode="decimal" aria-label="${E(s.name)}, Menge in ${E(s.unit)}" value="${de(s.qty)}"><button type="button" data-a="cp" data-id="${E(k)}" aria-label="${E(s.name)} mehr">+</button></span></div>`).join('')}
  ${o.length?`<select id="p_mv" aria-label="Vorhandenen Artikel hierher legen"><option value="">Aus dem Vorrat hierher legen …</option>${o.map(([k,s])=>`<option value="${E(k)}">${E(s.name)}${S.places[s.place]?' (aus '+E(S.places[s.place].name)+')':''}</option>`).join('')}</select>`:''}
  <div class="row"><button class="b go">Bestand speichern</button><button type="button" class="b" data-a="close">Schließen</button><button type="button" class="b" data-a="pedit">Name und QR-Code</button></div></form>`}
 if(k=='pedit'){const p=S.places[id];if(!p)return;h=`<form data-f="pedit"><h2>Name und QR-Code</h2><label>Name<input id="p_name" value="${E(p.name)}" autocomplete="off"></label><div class="qr" id="qr"></div>${foot('pdel')}</form>`;lib('qr').then(Q=>{if($('qr'))$('qr').innerHTML=code(Q,id).createSvgTag({cellSize:4,margin:4,scalable:true})}).catch(()=>{if($('qr'))$('qr').textContent='Der QR-Code konnte nicht geladen werden.'})}
 const sc=(t,go)=>`<label class="scan b${go?' go':''}" style="display:inline-flex;font-weight:600"><span style="font-weight:600">${t}</span><input id="d_scan" data-scan="bar" type="file" accept="image/*" capture="environment"></label>`;
 if(k=='bar'){const c=S.codes[id],pl=(bctx&&S.places[bctx.id]?bctx.id:'')||c?.place||'';h=`<form data-f="bar"><h2>${c?E(c.name):'Neues Produkt'}</h2><p class="mute">Barcode ${E(id)}. ${shopCode(id)?'Diese Nummer vergibt der Laden selbst, zum Beispiel an der Waage. Sie wird nicht gemerkt.':c?'Prüf die Anzahl und lagere ein.':'Trag einmal ein, was in der Packung ist. Beim nächsten Scan ist alles schon ausgefüllt.'}</p>${!c&&ask&&!shopCode(id)?'<div><button type="button" class="b" id="b_ask" data-a="bask">Produkt im Web suchen</button></div>':''}<p id="b_r" role="status" hidden></p>
  <label>Zutat, am besten wie im Rezept<input id="b_n" list="b_l" autocomplete="off" value="${E(c?.name||'')}"></label>${ilist('b_l')}
  <div class="g2"><label>Inhalt je Packung<input id="b_q" inputmode="decimal" autocomplete="off" value="${c?de(c.qty):''}"></label><label>Einheit<select id="b_u" ${c?'data-own="1"':''}>${opt(UN,c?.unit||'g')}</select></label></div>
  <div class="ct"><strong>Packungen</strong><span class="step"><button type="button" data-a="bm" aria-label="Eine Packung weniger">−</button><input id="b_c" inputmode="numeric" aria-label="Anzahl Packungen" value="1"><button type="button" data-a="bp" aria-label="Eine Packung mehr">+</button></span></div>
  <label id="b_have" hidden>Schon im Vorrat<select id="b_h"><option value="add">Dazulegen</option><option value="set">Neu gezählt: alten Bestand ersetzen</option></select></label>
  <div class="g2"><label>Haltbar bis<input id="b_e" type="date"></label>${Object.keys(S.places).length?`<label>Bereich<select id="b_pl"><option value="">ohne festen Ort</option>${places().map(p=>`<option value="${E(p.id)}" ${p.id==pl?'selected':''}>${E(p.name)}</option>`).join('')}</select></label>`:''}</div>
  <div class="row"><button class="b go">Einlagern</button><button type="button" class="b" data-a="bx">Abbrechen</button></div></form>`}
 if(k=='bman')h=`<form data-f="bman"><h2>${E(id)}</h2><p>Halte den Barcode gerade, hell und so nah, dass er etwa das halbe Bild füllt. Oder tippe die Nummer unter den Strichen ab.</p><div>${sc('Noch einmal scannen',1)}</div><label>Barcode-Nummer<input id="m_c" inputmode="numeric" autocomplete="off"></label><div class="row"><button class="b">Weiter</button><button type="button" class="b" data-a="bx">Abbrechen</button></div></form>`;
 if(k=='bok')h=`<form data-f="bok"><h2>Eingelagert</h2><p role="status">${E(id)}</p><div class="row">${sc('Nächsten Barcode scannen',1)}<button class="b">Fertig</button><button type="button" class="b" data-a="bundo">Rückgängig</button>${bctx?'<button type="button" class="b" data-a="bedit">Menge oder Datum ändern</button>':''}</div></form>`;
 cur={k,id};$('dlg').innerHTML=h;if(vals)for(const i in vals)if($(i))$(i).value=vals[i];if(!$('dlg').open)$('dlg').showModal();if(k=='rec')prev();if(k=='bar')bup()}
const prev=()=>$('prev').innerHTML=plist($('r_text').value).map(i=>`<div><b>${E(fm(i.qty,i.unit))}</b><span>${E(i.name)}</span></div>`).join('');
$('dlg').addEventListener('close',()=>cur=null);

/* Aktionen */
const val=i=>num($(i).value),fail=(i,m)=>{$(i).setCustomValidity(m);$(i).reportValidity();$(i).addEventListener('input',()=>$(i)?.setCustomValidity(''),{once:true})};
const addStock=(i,q)=>{const k=key(i.name,i.unit),o=S.stock[k];return['stock',k,{...(o||{name:i.name,unit:i.unit,qty:0}),qty:+(((o?.qty)||0)+q).toFixed(3)}]};
const mk=(rid,date)=>['meals',uid(),{rid,date,portions:cfg().persons,name:mname({rid}),cooked:false}];
/* Auswärts und ein offenes Gericht schließen sich am selben Tag aus */
const slot=(rid,d)=>[...meals().filter(m=>m.date==d&&!m.cooked&&(rid==OUT||m.rid==OUT)).map(m=>['meals',m.id,null]),mk(rid,d)];
const put1=(rid,d)=>{const l=slot(rid,d),o=l.length>1?mname(S.meals[l[0][1]]):'';tx(l,o&&o+' ersetzt durch '+mname({rid})+'.')};
function cookList(ms){const left={},out=[];for(const m of ms){const used={};for(const i of need1(m)){if(i.qty==null)continue;const k=key(i.name,i.unit);if(!S.stock[k])continue;left[k]??=S.stock[k].qty;const u=Math.min(left[k],i.qty);if(u>0){left[k]-=u;used[k]=(used[k]||0)+u}}const{id,...d}=m;out.push(['meals',id,{...d,cooked:true,used}])}
 for(const k in left)out.push(['stock',k,{...S.stock[k],qty:+left[k].toFixed(3)}]);return out}
const go=t=>{tab=t;history.replaceState(null,'','#'+t);scrollTo(0,0);draw()};
const ocfg=f=>{const c=cfg();c.days=[...c.days];f(c);run++;OR=null;if(tx([['cfg','plan',c]])){const y=$('dlg').scrollTop;dlg('opt','');$('dlg').scrollTop=y}};
const fail2=()=>{const e=$('o_go');e.setCustomValidity('In diesem Monat sind an deinen Kochtagen keine freien Tage mehr.');e.reportValidity();setTimeout(()=>e.setCustomValidity(''),2500)};
const cstep=(id,d)=>{const s=S.stock[id],e=$('c_'+id),q=qv(e.value,s.unit)||0;e.value=de(Math.max(0,q+d*stp({...s,qty:q})))};
const ix=id=>iitems().find(x=>x.k==id);
const iend=(ops=[])=>{const d=Object.keys({...inv().done,...(ops.at(-1)?.[2].done||{})}).length,o=iitems().length-d;if(tx([...ops.slice(0,-1),['cfg','inv',{last:today()}]],'Inventur abgeschlossen. '+(o>0?o+' nicht gezählte Artikel bleiben unverändert.':'Alles gezählt.'))){invOpen=false;scrollTo(0,0);draw()}};
const A={
 istart(){if(tx([['cfg','inv',{...inv(),on:true,done:{}}]],ion()?'Inventur beginnt von vorn. Deine Mengen bleiben erhalten.':'')){invOpen=true;iD=-1;$('iq').value='';scrollTo(0,0);draw()}},iopen(){invOpen=true;scrollTo(0,0);draw()},ipause(){invOpen=false;scrollTo(0,0);draw()},iend(){iend()},
 idep(k){iD=+k;draw()},ip(id){const x=ix(id);tx(iset(x,x.qty+istep(x)))},im(id){const x=ix(id);tx(iset(x,x.qty-istep(x)))},iyes(id){const x=ix(id);tx(iset(x,x.qty||1))},ino(id){tx(iset(ix(id),0))},
 iok(id){const d={...inv().done};if(d[id])delete d[id];else d[id]=1;tx([['cfg','inv',{...inv(),done:d}]])},
 inext(){const l=iitems(),r=l.filter(x=>x.dep==iD&&!x.ok),nx=inext(l),ops=r.filter(x=>x.qty>0).map(x=>['stock',x.k,{...S.stock[x.k],qty:0}]);ops.push(imark(...r.map(x=>x.k)));if(nx<0)return iend(ops);const d=DEP[iD];if(!r.length||tx(ops,d+': '+(r.length==1?'1 Artikel':r.length+' Artikel')+' auf leer gesetzt.')){iD=nx;scrollTo(0,0);draw()}},
 rng(k){rng=k;draw()},store(k){store=k;draw()},stowold(){const l=stale(),o=[],add={};for(const[id,x]of l){const u=x.unit||'Pck',k=key(x.name,u),q=x.unit?x.qty||0:1;add[k]??={i:{name:x.name,unit:u},q:0};add[k].q+=q;o.push(['shop',id,null]);for(const[e,y]of Object.entries(S.extras))if(y.trip&&y.trip<=id.slice(0,10)&&key(y.name,y.unit||'')==id.slice(11))o.push(['extras',e,null])}for(const k in add)o.push(addStock(add[k].i,add[k].q));tx(o,l.length+' Artikel eingeräumt.')},opt(){if(OR&&(OR.M!=M))OR=null;dlg('opt','')},op(){ocfg(c=>c.persons=Math.min(12,c.persons+1))},om(){ocfg(c=>c.persons=Math.max(1,c.persons-1))},od(d){d=+d;ocfg(c=>{c.days=c.days.includes(d)?c.days.filter(x=>x!=d):[...c.days,d];if(!c.days.length)c.days=[d]})},
 take(i){const o=OR.out[i],b=new Set(meals().map(m=>m.date)),l=o.plan.filter(p=>S.recipes[p.rid]&&!b.has(p.date)).map(p=>{const m=mk(p.rid,p.date);m[2].portions=OR.pers;return m});if(!l.length)return;$('dlg').close();OR=null;tx(l,'Plan „'+o.W.n+'“ übernommen: '+l.length+' Tage.')},
 place(id){dlg('place',id)},pnew(){dlg('pnew','')},pedit(){dlg('pedit',cur.id)},cp(id){cstep(id,1)},cm(id){cstep(id,-1)},
 bask(){lookup()},bx(){bback()},bp(){$('b_c').value=de((val('b_c')||0)+1)},bm(){$('b_c').value=de(Math.max(1,(val('b_c')||1)-1))},bundo(){const b=bctx&&S.places[bctx.id]?{...bctx}:null;if(!b)$('dlg').close();A.undo();if(b){bctx=null;dlg('place',b.id)}},bedit(){const c=cur.code||lastC;A.undo();dlg('bar',c)},
 padd(){const g=gtin($('p_new').value);if(g){const v=dvals();v.p_new='';bctx={id:cur.id,v};return barGo(g)}let i=parse($('p_new').value),id=cur.id;if(!i)return $('p_new').focus();i=norm(i);const v=dvals(),k=key(i.name,i.unit),o=S.stock[k],e=addStock(i,i.qty);if(v['c_'+k]!=null){const q=qv(v['c_'+k],i.unit);if(q>=0)e[2].qty=q+i.qty}
  const away=o&&S.places[o.place]&&o.place!=id;if(!away)e[2].place=id;if(!tx([e]))return;delete v['c_'+k];v.p_new='';delete v.p_mv;dlg('place',id,v);if(away)fail('p_new',i.name+' liegt schon in „'+S.places[o.place].name+'“ und wurde dort dazugezählt.');else $('p_new').focus()},
 pdel(){const id=cur.id;$('dlg').close();tx([['places',id,null]],'Bereich gelöscht. Der Inhalt bleibt im Vorrat.')},
 async pdf(){const ps=places();if(!dl)return toast('Speichern geht hier nicht. Öffne einen Bereich und mach vom QR-Code einen Screenshot.');try{const[Q,P]=await Promise.all([lib('qr'),lib('pdf')]),d=new P.jsPDF({unit:'mm',format:'a4'});
  ps.forEach((p,n)=>{const j=n%8;if(n&&!j)d.addPage();const x=10+(j%2)*95,y=12+(j>>1)*68,q=code(Q,p.id),c=q.getModuleCount(),z=42/c;d.setDrawColor(170);d.setLineDashPattern([1.5,1.5],0);d.rect(x,y,95,68);d.setFillColor(0,0,0);for(let r=0;r<c;r++)for(let k=0;k<c;k++)if(q.isDark(r,k))d.rect(x+6+k*z,y+13+r*z,z+.02,z+.02,'F');
   d.setFont('helvetica','bold');let fs=17;d.setFontSize(fs);while(fs>8&&p.name.split(/\s+/).some(w=>d.getTextWidth(w)>36))d.setFontSize(--fs);const t=d.splitTextToSize(p.name,37).slice(0,4);d.text(t,x+54,y+22);d.setFont('helvetica','normal');d.setFontSize(9.5);d.text(['Scannen und','Bestand eintragen'],x+54,y+48)});
  await dl.save({filename:'QR-Etiketten.pdf',data:d.output('blob')});toast('Etiketten gespeichert.')}catch(e){if(e?.code!='declined')toast('Das PDF konnte nicht gespeichert werden. Versuch es am Computer.')}},
 undo(){$('toast').hidden=true;undo?.();undo=null},tab:go,close(){$('dlg').close()},
 mon(d){const x=D(M);M=iso(new Date(x.getFullYear(),x.getMonth()+ +d,1)).slice(0,7);draw()},
 stamp(id){stamp=stamp==id?'':id;const s=$('stc').scrollLeft,y=$('stc').scrollTop;render();$('stc').scrollLeft=s;$('stc').scrollTop=y},plan(id){stamp=id;go('plan')},
 day(d){sel=d;if(!stamp)return draw();const h=meals().find(m=>m.date==d&&m.rid==stamp&&!m.cooked);h?tx([['meals',h.id,null]]):put1(stamp,d)},
 pp(id){const m=S.meals[id];tx([['meals',id,{...m,portions:m.portions+1}]])},pm(id){const m=S.meals[id];if(m.portions>1)tx([['meals',id,{...m,portions:m.portions-1}]])},
 mdel(id){tx([['meals',id,null]],'Gericht entfernt.')},
 cook(id){tx(cookList([{id,...S.meals[id]}]),'Gekocht. Zutaten vom Vorrat abgebucht.')},
 uncook(id){const{used,...m}=S.meals[id];tx([['meals',id,{...m,cooked:false}],...Object.entries(used||{}).filter(([k])=>S.stock[k]).map(([k,q])=>['stock',k,{...S.stock[k],qty:+(S.stock[k].qty+q).toFixed(3)}])],'Zutaten zurückgebucht.')},
 late(){const l=meals().filter(m=>m.date.slice(0,7)==M&&m.date<today()&&!m.cooked&&m.rid!=OUT);tx(cookList(l),l.length+' Gerichte abgehakt.')},
 fill(){const x=D(M),n=new Date(x.getFullYear(),x.getMonth()+1,0).getDate(),bs=new Set(meals().map(m=>m.date)),out=[];let bag=[],last='';for(let i=1;i<=n;i++){const d=M+'-'+p2(i);if(d<today()||bs.has(d))continue;if(!bag.length)bag=Object.keys(S.recipes).map(v=>[Math.random(),v]).sort((a,b)=>a[0]-b[0]).map(a=>a[1]);if(bag[0]==last&&bag.length>1)bag.push(bag.shift());last=bag.shift();out.push(mk(last,d))}out.length?tx(out,out.length+' Tage aufgefüllt.'):toast('Es gibt keine freien Tage mehr in diesem Monat.')},
 clear(){const l=meals().filter(m=>m.date.slice(0,7)==M&&!m.cooked&&m.rid!=OUT);tx(l.map(m=>['meals',m.id,null]),l.length+' Gerichte entfernt.')},
 tick(id){const r=calc().find(r=>r.id==id);if(!r)return;const k=skey()+id;if(r.done){tx([['shop',k,S.shop[k].own?{own:true,qty:r.qty,name:r.name,unit:r.unit}:null]])}else tx([['shop',k,{done:true,name:r.name,unit:r.unit,own:r.own,...(r.sm?{}:{qty:r.qty})}]])},
 amt(id){dlg('amt',id)},
 stow(){const l=calc().filter(r=>r.done&&r.bu==(store=='fleisch')),o=[];for(const r of l){o.push(r.sm?addStock({name:r.name,unit:'Pck'},1):addStock(r,r.qty),['shop',skey()+r.id,null],...r.ex.map(x=>['extras',x,null]))}
  tx(o,l.length+' Artikel eingeräumt.')},
 async copy(){const l=calc().filter(r=>r.show&&!r.done&&r.bu==(store=='fleisch'));if(!l.length)return toast('Die Liste ist leer.');const t=ORD.map(k=>{const d=DEP[k],x=l.filter(r=>r.dep==k);return x.length?d+'\n'+x.map(r=>'- '+(r.sm?'':fm(r.qty,r.unit)+' ')+r.name).join('\n'):''}).filter(Boolean).join('\n\n');try{await navigator.clipboard.writeText(t);toast('Einkaufsliste kopiert.')}catch{toast('Kopieren wurde vom Browser abgelehnt.')}},
 sf(k){sF=k;draw()},rf(k){rF=k;draw()},sedit(id){dlg('stock',id)},
 sp(id){const s=S.stock[id];tx([['stock',id,{...s,qty:s.qty+stp(s)}]])},sm(id){const s=S.stock[id];tx([['stock',id,{...s,qty:Math.max(0,+(s.qty-stp(s)).toFixed(3))}]])},
 sdel(){const id=cur.id;$('dlg').close();tx([['stock',id,null]],'Eintrag gelöscht.')},
 rec(id){dlg('rec',id||uid())},
 rdel(){const id=cur.id;$('dlg').close();tx([['recipes',id,null],...meals().filter(m=>m.rid==id&&!m.cooked).map(m=>['meals',m.id,null])],'Rezept und offene Termine gelöscht.')},
 xreset(){const id=cur.id,r=calc().find(r=>r.id==id);$('dlg').close();tx([['shop',skey()+id,null],...(r?.ex||[]).map(x=>['extras',x,null])],'Zurückgesetzt.')}
};
const stp=s=>['g','ml'].includes(s.unit)?(s.qty>=2000?500:s.qty>=200?100:50):1;
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b&&b.dataset.a!='tick'&&b.dataset.a!='iok')A[b.dataset.a](b.dataset.id)});
document.addEventListener('change',e=>{if(e.target.dataset.a=='tick')A.tick(e.target.dataset.id);if(e.target.dataset.a=='iok')A.iok(e.target.dataset.id);if(e.target.dataset.iv){const x=ix(e.target.dataset.iv),q=x?qv(e.target.value,x.unit):NaN;if(q>=0){e.target.defaultValue=e.target.value;tx(iset(x,q))}else{toast('Bitte eine Menge eingeben, zum Beispiel 500 g.');e.target.value=e.target.defaultValue}}if(e.target.id=='scan'&&e.target.files[0]){scan(e.target.files[0]);e.target.value=''}if(e.target.dataset.scan&&e.target.files[0])scanBar(e.target);if(e.target.id=='b_u'){e.target.dataset.own=1;bup()}if(e.target.id=='p_mv'&&e.target.value){const k=e.target.value,id=cur.id,v=dvals();delete v.p_mv;if(tx([['stock',k,{...S.stock[k],place:id}]]))dlg('place',id,v)}if(e.target.id=='addsel'&&e.target.value)put1(e.target.value,sel)});
document.addEventListener('input',e=>{if(e.target.id=='r_text')prev();if(e.target.id=='b_n')bup(1);if(e.target.id=='pq'||e.target.id=='iq'||e.target.id=='sq'||e.target.id=='rq')draw()});
document.addEventListener('keydown',e=>{if(e.key=='Enter'&&e.target.dataset?.iv)e.target.blur();if(e.key=='Enter'&&e.target.id=='p_new'){e.preventDefault();A.padd()}});
document.addEventListener('submit',e=>{e.preventDefault();const f=e.target.dataset.f;
 if(f=='opt'){const c=cfg(),mm=M,b=$('o_b');b.hidden=false;$('o_go').disabled=true;$('o_go').textContent='Rechnet …';solve(c.persons,c.days,p=>{if($('o_b'))$('o_b').firstElementChild.style.width=p*100+'%'}).then(r=>{if(M!=mm||cur?.k!='opt')return;if(!r){if($('o_go')?.disabled){dlg('opt','');fail2()}return}OR=r;const y=$('dlg').scrollTop;dlg('opt','');$('dlg').scrollTop=y})}
 if(f=='pnew'){const l=[...new Set($('p_names').value.split('\n').map(x=>x.trim()).filter(Boolean))];if(!l.length)return fail('p_names','Trag mindestens einen Namen ein.');if(tx(l.map(n=>['places',uid(),{name:n.slice(0,60)}]),l.length==1?'Bereich angelegt.':l.length+' Bereiche angelegt.'))$('dlg').close()}
 if(f=='pedit'){const n=$('p_name').value.trim(),id=cur.id;if(!n)return fail('p_name','Gib dem Bereich einen Namen.');if(tx([['places',id,{...S.places[id],name:n.slice(0,60)}]],'Gespeichert.'))$('dlg').close()}
 if(f=='place'){if($('p_new').value.trim())return A.padd();const id=cur.id,o=[];for(const[k,s]of Object.entries(S.stock)){const x=$('c_'+k);if(!x)continue;const q=qv(x.value,s.unit);if(!(q>=0))return fail('c_'+k,'Bitte eine Zahl eingeben.');if(q!=s.qty)o.push(['stock',k,{...s,qty:q}])}if(tx([...o,...(ion()?[imark(...Object.keys(S.stock).filter(k=>$('c_'+k)))]:[]),['places',id,{...S.places[id],counted:today()}]],'Bestand in „'+S.places[id].name+'“ gespeichert.'))$('dlg').close()}
 if(f=='bok')return bback();
 if(f=='bman'){const g=gtin($('m_c').value);if(!g)return fail('m_c','Diese Nummer stimmt nicht. Ein Barcode hat 8, 12 oder 13 Ziffern.');barGo(g)}
 if(f=='bar'){const id=lastC=cur.id,i=$('b_n').value.trim(),q=val('b_q'),c=val('b_c');if(!i)return fail('b_n','Trag ein, was in der Packung ist.');if(!(q>0))return fail('b_q','Bitte eine Zahl über 0 eingeben.');if(!(c>0))return fail('b_c','Bitte eine Zahl über 0 eingeben.');
  const[u,x]=bunit(),name=(ings()[nk(i)]?.name||i[0].toUpperCase()+i.slice(1)).slice(0,60),k=key(name,u),o=S.stock[k],set=o&&o.qty>0&&$('b_h').value=='set',v=bctx?.v,cv=v?.['c_'+k]!=null?qv(v['c_'+k],u):NaN,n=+(q*x*c).toFixed(3),b=set?0:cv>=0?cv:o?.qty||0,ex=$('b_e').value,pl=$('b_pl')?.value||'',away=o&&S.places[o.place]&&pl&&o.place!=pl;
  const e={...(o||{name,unit:u}),qty:+(b+n).toFixed(3)};if(ex)e.exp=b>0&&o?.exp&&o.exp<ex?o.exp:ex;if(pl&&!away)e.place=pl;
  const msg=fm(n,u)+' '+name+(set?' als neuer Bestand':'')+(away?' (liegt in „'+S.places[o.place].name+'“)':'')+'. Jetzt im Vorrat: '+fm(e.qty,u)+'.';
  if(!tx([['stock',k,e],...(ion()?[imark(k)]:[]),...(shopCode(id)?[]:[['codes',id,{name,unit:u,qty:+(q*x).toFixed(3),place:pl}]])],msg))return;if(v){delete v['c_'+k];delete v.p_mv;delete v.d_scan}dlg('bok',msg)}
 if(f=='iadd'){let i=parse($('iin').value);if(!i)return;i=norm(i);const k=key(i.name,i.unit),b=inv().done?.[k]?S.stock[k]?.qty||0:0;if(tx(iset({k,...i},b+i.qty),'Gezählt: '+fm(b+i.qty,i.unit)+' '+i.name+'.')){$('iin').value='';iD=cat(i.name);draw()}return}
 if(f=='extra'){const i=parse($('xin').value);if(i&&tx([['extras',uid(),(()=>{const T=trips(),k=trip(T);return k<0?{...i,month:M}:{...i,month:T[k].from.slice(0,7),trip:T[k].d}})()]],i.name+' steht auf der Liste.')){$('xin').value='';store=butcher(i.name,i.unit)?'fleisch':'rewe';draw()}}
 if(f=='stock'){const g=gtin($('sin').value);if(g&&ready){$('sin').value='';bctx=null;return dlg('bar',g)}let i=parse($('sin').value);if(!i)return;i=norm(i);if(tx([addStock(i,i.qty)],fm(i.qty,i.unit)+' '+i.name+' eingelagert.'))$('sin').value=''}
 if(f=='rec'){const p=val('r_p'),n=$('r_name').value.trim();if(!n)return fail('r_name','Gib dem Gericht einen Namen.');if(!(p>0))return fail('r_p','Portionen als Zahl über 0.');if(!plist($('r_text').value).length)return fail('r_text','Trag mindestens eine Zutat ein.');if(tx([['recipes',cur.id,{name:n,portions:p,text:$('r_text').value.trim(),notes:$('r_notes').value.trim()}]],'Rezept gespeichert.'))$('dlg').close()}
 if(f=='sedit'){const id=cur.id,s=S.stock[id],q=val('s_q'),mt=$('s_min').value.trim(),mn=mt?num(mt):0;if(!(q>=0))return fail('s_q','Bitte eine Zahl eingeben.');if(!(mn>=0))return fail('s_min','Bitte eine Zahl eingeben.');let u=$('s_u').value,x=1;if(u=='kg'){u='g';x=1000}if(u=='l'){u='ml';x=1000}const k=key(s.name,u),o=k!=id&&S.stock[k];
  if(tx([...(k!=id?[['stock',id,null]]:[]),['stock',k,{name:s.name,unit:u,qty:q*x+(o?o.qty:0),min:mn*x,exp:$('s_exp').value||'',place:$('s_pl')?.value||''}],['cats',slug(nk(s.name)),{...S.cats[slug(nk(s.name))],dep:+$('s_dep').value}]],'Gespeichert.'))$('dlg').close()}
 if(f=='amt'){const r=calc().find(r=>r.id==cur.id);if(!r)return $('dlg').close();const o=[];const bs=$('a_st').value=='1';if(+$('a_dep').value!=r.dep||bs!=r.bu)o.push(['cats',slug(nk(r.name)),{...S.cats[slug(nk(r.name))],dep:+$('a_dep').value,...(bs!=r.bu?{bu:bs}:{})}]);if(!r.sm){const q=val('a_q');if(!(q>0))return fail('a_q','Bitte eine Zahl über 0 eingeben.');const pt=$('a_pk').value.trim(),et=$('a_pr').value.trim();if(pt||et){const pk=num(pt),pr=num(et.replace('€',''));if(!(pk>0))return fail('a_pk','Bitte eine Zahl über 0 eingeben.');if(!(pr>=0))return fail('a_pr','Bitte einen Preis eingeben.');if(pk!=r.p?.pack||pr!=r.p?.price)o.push(['prices',r.id,{pack:pk,price:pr}])}if(q!=r.qty)o.push(['shop',skey()+r.id,{name:r.name,unit:r.unit,qty:q,own:true,done:r.done}])}if(!o.length||tx(o,'Angepasst.'))$('dlg').close()}});
addEventListener('hashchange',()=>{const h=location.hash.slice(1);if(h.startsWith('ort-')){if(ready)openPlace(h.slice(4));else goal=h.slice(4);return}if(TABS.includes(h)){tab=h;draw()}});

/* Start */
let back=null,goal='';
function useLocal(){local=true;ready=true;try{Object.assign(S,JSON.parse(localStorage.mk||'{}'))}catch{}note('Kein gemeinsamer Speicher verfügbar. Einträge bleiben nur in diesem Browser.');begin()}
function begin(){draw();if(goal){const g=goal;goal=back='';return setTimeout(()=>openPlace(g),50)}if(back){const b=back;back=null;setTimeout(()=>dlg(b.k,b.id,b.v),50)}}
async function start(d){if(d?.M){({tab,M,stamp}=d);sel=d.sel||'';for(const i of['xin','sin','sq','rq'])$(i).value=d.f?.[i]||'';back=d.dlg}
 else{const h=location.hash.slice(1);if(TABS.includes(h))tab=h;if(h.startsWith('ort-')){tab='vorrat';goal=h.slice(4)}}
 draw();if(!window.claude?.use)return useLocal();
 window.claude.use('downloads').then(x=>dl=x,()=>{});
 window.claude.use('sample').then(async x=>{if(x&&(await x.limits()).webSearch)ask=x}).catch(()=>{});
 const slow=setTimeout(()=>note('Die Daten sind gerade nicht erreichbar. Die Seite versucht es weiter.'),10000);
 db=await window.claude.use('db').catch(()=>null);if(!db){clearTimeout(slow);return note('Der Speicher ist nicht verfügbar. Melde dich bei Claude an und öffne die Seite erneut.')}
 for(const c of COLS)db.collection(c).onSnapshot(s=>{cloud[c]=Object.fromEntries(s.docs.map(x=>[x.id,x.data()]));over(c);if(!s.metadata.fromCache){loaded.add(c);if(loaded.size==COLS.length&&!ready){ready=true;clearTimeout(slow);note('');begin()}}draw()},()=>{clearTimeout(slow);ready=false;note('Die Verbindung zum Speicher ist beendet. Lade die Seite neu.');draw()})}
const hot=window.claude?.hot;hot?.snapshot?.(()=>({tab,M,sel,stamp,f:Object.fromEntries(['xin','sin','sq','rq'].map(i=>[i,$(i).value])),dlg:cur&&{...cur,v:dvals()}}));
hot?.ready?hot.ready(start):start(hot?.data);
window.__t={barCtx,barEnd,eanFind,openPlace,lib,toast,isReady:()=>ready,readBar,gtin,parse,calc,S,PR,solve,key,info};
}
