// Outils des semaines, sans rien installer d'autre que Node. Utilisés par la commande /semaine (.claude/skills/semaine/SKILL.md).
//   node outils/semaine.mjs etat                      semaines prêtes, avance, prochaine à préparer
//   node outils/semaine.mjs banque                    questions déjà dans le jeu et jamais sorties
//   node outils/semaine.mjs sources <semaine> [c12]   vérifie chaque réponse sur Wikipédia et note sa source
//   node outils/semaine.mjs teste <semaine>           teste les 7 jours dans les 4 langues, questions risquées en premier
//   node outils/semaine.mjs liste                     refait liste.js et historique.md
// <semaine> : la date du lundi (2027-01-04) ou « secours ».
import fs from 'node:fs';import path from 'node:path';import vm from 'node:vm';import os from 'node:os';import {createHash} from 'node:crypto';import {fileURLToPath} from 'node:url';
const R=path.join(path.dirname(fileURLToPath(import.meta.url)),'..'),LG=['fr','en','es','pt'],MIN=50,JOURS=['Lundi','Mardi','Mercredi','Jeudi','Vendredi','Samedi','Dimanche'];
const f=x=>path.join(R,x),lis=x=>fs.readFileSync(f(x),'utf8'),json=(x,d)=>fs.existsSync(f(x))?JSON.parse(lis(x)):d,ecris=(x,t)=>{fs.mkdirSync(path.dirname(f(x)),{recursive:true});fs.writeFileSync(f(x),t)};
const DATE=/^\d{4}-\d\d-\d\d$/,jourDe=k=>Math.round((Date.parse(k)-Date.UTC(2026,11,28))/864e5),dateDe=d=>new Date(Date.UTC(2026,11,28+d)).toISOString().slice(0,10);
const fichiers=()=>fs.readdirSync(f('semaines')).filter(x=>/^(\d{4}-\d\d-\d\d|secours)\.js$/.test(x)).map(x=>x.slice(0,-3)).sort();

// Le vrai moteur du jeu, sans écran : mêmes règles pour lire, comparer et accepter une réponse
// La fausse page donne trois faux éléments quand le jeu parcourt une liste : assez pour les paliers, et jamais sans fin
// Elle demande l'ancien design : le nouveau (bureau.js) a besoin d'un vrai écran, et les questions sont les mêmes
function moteur(){const P=()=>new Proxy(function(){},{get:(t,k)=>k===Symbol.toPrimitive?()=>'':k===Symbol.iterator?function*(){yield P();yield P();yield P()}:k==='length'?0:k==='then'?undefined:P(),apply:()=>P(),construct:()=>P(),set:()=>true});
 const w={document:P(),localStorage:{getItem:()=>null,setItem(){},removeItem(){}},sessionStorage:{getItem:()=>null},location:{protocol:'file:',hostname:'',search:'?design=ancien'},navigator:{languages:['fr']},addEventListener(){},requestAnimationFrame(){},setTimeout(){},setInterval(){},clearInterval(){},
  matchMedia:()=>({matches:false,addEventListener(){}}),performance,ResizeObserver:class{observe(){}},devicePixelRatio:1,innerWidth:400,innerHeight:800,console,fetch:()=>new Promise(()=>{}),AbortSignal,URLSearchParams,URL};
 w.window=w;vm.createContext(w);
 for(const[,x]of lis('index.html').matchAll(/<script src="([^"?]+)/g))if(!/liste\.js$/.test(x))vm.runInContext(lis(x),w,{filename:x});
 const lance=k=>vm.runInContext(lis(`semaines/${k}.js`),w,{filename:`semaines/${k}.js`});w.SEMAINES={};const S={},vraie=w.semaine;w.semaine=(k,jours,questions)=>{S[k]={jours,questions};vraie(k,jours,questions)};
 return{w,A:w.AURA,S,lance,banque:vm.runInContext('CULT.map((x,i)=>["c"+i,x[0]]).concat(GAMES.map((x,i)=>["g"+i,x[0]]),MEMES.map((x,i)=>["m"+i,x[0]]))',w)}}
// Réponses brutes d'une question : une par entrée, avec ses variantes dans chaque langue (ordre du fichier : anglais;français;espagnol;portugais)
const brut=r=>r.split('|').flatMap((t,niveau)=>t.split(',').map(x=>x.trim()).filter(Boolean).map(x=>{const v=x.split(';').map(y=>y.trim().split('/').map(z=>z.trim()).filter(Boolean));return{niveau,x,champs:v.length,en:v[0],fr:v[1]?.length?v[1]:v[0],es:v[2]?.length?v[2]:v[0],pt:v[3]?.length?v[3]:v[0],toutes:[...new Set(v.flat())]}}));

// --- Historique : semaines/avant.json (avant le système) et toutes les semaines passées, prêtes ou de secours
function utilisees(M,sauf){const a=json('semaines/avant.json',{themes:[],questions:{}}),T=a.themes.map(n=>({n,ou:'28 décembre 2026'})),Q=Object.entries(a.questions).map(([id,ou])=>({id,ou,q:Object.fromEntries(LG.map(l=>[l,M.A.cats(l).by[id]?.q]))}));
 for(const k of fichiers())if(k!==sauf){if(!M.S[k])M.lance(k);const s=M.S[k];s.jours.forEach(j=>{T.push({n:j.nom,ou:k});j.q.forEach(id=>Q.push({id,ou:k,q:s.questions[id].q}))})}
 return{T,Q}}
async function complete(){// Les questions sorties du 30 décembre au 3 janvier sont dans la base, lisible par tous comme sur le site
 const a=json('semaines/avant.json');if(!a||a.complet||Date.now()<Date.parse('2027-01-04T12:00Z'))return;
 const S=vm.runInNewContext(lis('config.js').replace(/\bconst\b/g,'var')+';SUIVI');
 try{for(const l of LG){const r=await fetch(S.url.replace(/\/$/,'')+'/rest/v1/rpc/day',{method:'POST',headers:{'content-type':'application/json',apikey:S.key},body:JSON.stringify({l,d:7,q:null}),signal:AbortSignal.timeout(8e3)});if(!r.ok)throw r.status;for(const x of(await r.json()).used)a.questions[x.split('|')[0]]??='semaine du 28 décembre 2026'}
  a.complet=true;ecris('semaines/avant.json',JSON.stringify(a,null,1)+'\n');console.log('Historique complété avec les questions sorties jusqu\'au 3 janvier.')}catch(e){console.log('Historique : questions du 1er au 3 janvier pas encore lues ('+e+').')}}
async function liste(){await complete();const M=moteur(),o={},ks=fichiers();ks.forEach(k=>M.lance(k));
 for(const k of ks)o[k]={v:createHash('sha1').update(lis(`semaines/${k}.js`)).digest('hex').slice(0,8),noms:M.S[k].jours.map(j=>j.nom)};
 ecris('semaines/liste.js','// Fait par « node outils/semaine.mjs liste » : ne pas modifier à la main. Semaines prêtes, version de leur fichier et thèmes de lundi à samedi.\nwindow.SEMAINES={\n'+ks.map(k=>`'${k}':{v:'${o[k].v}',noms:[\n${o[k].noms.map(n=>' '+JSON.stringify(n)).join(',\n')}]}`).join(',\n')+'};\n');
 const a=json('semaines/avant.json',{themes:[],questions:{}}),nom=id=>M.A.cats('fr').by[id]?.q||id;
 ecris('semaines/historique.md',`# Thèmes et questions déjà utilisés

Fait par \`node outils/semaine.mjs liste\` : ne pas modifier à la main. Rien de cette liste ne peut revenir, sauf dans le récap du dimanche de la même semaine.

## Semaine du 28 décembre 2026 et avant

Thèmes : ${a.themes.map(n=>n.fr).join(', ')}.

${Object.entries(a.questions).map(([id,ou])=>`- ${nom(id)} (${id}, ${ou})`).join('\n')}
${ks.map(k=>`\n## ${k==='secours'?'Semaine de secours (réservée)':'Semaine du '+k}\n\n${M.S[k].jours.map((j,i)=>`- **${JOURS[i]} : ${j.nom.fr}.** ${j.q.map(id=>M.S[k].questions[id].q.fr+' ('+id+')').join(' ; ')}`).join('\n')}\n`).join('')}`);
 console.log('liste.js et historique.md refaits :',ks.join(', ')||'aucune semaine')}

function etat(){const M=moteur(),ks=fichiers(),dates=ks.filter(k=>DATE.test(k)),D=Math.floor((Date.now()+14*36e5-Date.UTC(2026,11,28))/864e5),L=D-D%7;// Le jour commence à UTC+14
 const pretes=dates.filter(k=>jourDe(k)>L);let p=Math.max(7,L+7);while(ks.includes(dateDe(p)))p+=7;
 console.log(`Nous sommes dans la semaine du ${dateDe(L)}.`);
 for(let d=7;d<=L;d+=7)if(!ks.includes(dateDe(d)))console.log(`ATTENTION : la semaine du ${dateDe(d)} n'a pas de fichier. Le jeu a utilisé le secours : renomme secours.js en ${dateDe(d)}.js (et sa clé dans le fichier, et ses sources), puis prépare un nouveau secours.`);
 let av=0;while(ks.includes(dateDe(L+7*(av+1))))av++;
 console.log(`Semaines d'avance qui se suivent : ${av} (il en faut 2). Prêtes : ${pretes.join(', ')||'aucune'}. Secours : ${ks.includes('secours')?'oui':'NON'}.`);
 console.log(`À préparer ensuite : ${av<1?dateDe(p):!ks.includes('secours')?'secours':dateDe(p)}. Une semaine doit être en ligne avant le dimanche qui la précède, 10 h UTC (5 h au Québec l'hiver).`);
 const ids=[...M.banque.map(x=>x[0]),...ks.flatMap(k=>{M.lance(k);return Object.keys(M.S[k].questions)})];console.log(`Prochain numéro de question libre : c${Math.max(...ids.filter(x=>x[0]==='c').map(x=>+x.slice(1)))+1}.`)}
function banque(){const M=moteur(),{Q}=utilisees(M),vu=new Set(Q.map(x=>x.id)),c=M.A.cats('fr').by;for(const[id,q]of M.banque)if(!vu.has(id))console.log(`${id}  ${q.fr}  (${c[id].items.length} réponses)`)}

// --- Sources : semaines/sources/<semaine>.json. Pour chaque question : pages (listes Wikipédia anglaises), cat (catégories acceptées),
// titres (page précise d'une réponse) et liens (source trouvée à la main). L'outil remplit preuves, puis dit ce qui reste sans source.
// Une page s'écrit « Titre » (Wikipédia anglais) ou « wiki|Titre » pour un autre wiki, comme « aesthetics.fandom.com|List of Aesthetics ».
// Wikipédia accepte 10 demandes par minute d'un programme sans coordonnées : l'outil groupe ses demandes, attend son tour et garde les réponses un mois hors du projet.
const pause=ms=>new Promise(r=>setTimeout(r,ms)),paquets=(a,n)=>Array.from({length:Math.ceil(a.length/n)},(_,i)=>a.slice(i*n,i*n+n)),nu=t=>t.replace(/ \([^)]*\)$/,''),MAJ=t=>t[0].toUpperCase()+t.slice(1);
const CACHE=path.join(os.tmpdir(),'bouncy-sources.json');let memo={textes:{},cats:{},langues:{}},envois=[],demandes=0;
const garde=()=>fs.writeFileSync(CACHE,JSON.stringify(memo));
async function lisWeb(url,o={},lent){for(let i=0;;i++){if(lent){envois=envois.filter(t=>Date.now()-t<61e3);if(envois.length>=9)await pause(61e3-(Date.now()-envois[0]));envois.push(Date.now())}let attente=5*2**i;
  try{demandes++;const r=await fetch(url,{...o,headers:{'user-agent':'quiz-sources/1.0',...o.headers},signal:AbortSignal.timeout(4e4)}),x=await r.text();if(r.ok&&x[0]==='{')return JSON.parse(x);attente=+r.headers.get('retry-after')||attente;if(i>5)throw Error('réponse '+r.status)}catch(e){if(i>5)throw Error('Pas de réponse de '+url.slice(0,60)+' ('+e.message+')')}await pause(attente*1e3)}}
const wiki=(p,hote='en.wikipedia.org')=>lisWeb(`https://${hote}${/fandom/.test(hote)?'':'/w'}/api.php`,{method:'POST',headers:{'content-type':'application/x-www-form-urlencoded'},body:new URLSearchParams({action:'query',format:'json',formatversion:'2',redirects:'1',...p})},!/fandom/.test(hote));
// Demande des pages par paquets et range chaque réponse sous le titre demandé, redirections suivies
async function parPages(titres,p,hote,n,range){for(const lot of paquets(titres,n)){const pages=new Map(),alias=new Map();let c={};do{const r=await wiki({...p,...c,titles:lot.join('|')},hote);for(const x of[...(r.query?.normalized||[]),...(r.query?.redirects||[])])alias.set(x.from,x.to);
   for(const x of r.query?.pages||[]){const y=pages.get(x.title)||{};pages.set(x.title,{...y,...x,categories:[...(y.categories||[]),...(x.categories||[])],revisions:x.revisions||y.revisions})}c=r.continue}while(c);
  for(const t of lot){let v=t;for(let i=0;i<4&&alias.has(v);i++)v=alias.get(v);const x=pages.get(v);range(t,x&&!x.missing&&!x.invalid?x:null)}garde()}}
// Le texte d'une page : ses liens (nom affiché ou titre), et tous ses mots sans les notes de bas de page
const plat=s=>' '+s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim()+' ';
function page(z,N){const x=memo.textes[z];if(!x)return null;const s=x.replace(/<!--[\s\S]*?-->/g,'').replace(/<ref[^>]*\/>/g,'').replace(/<ref[\s\S]*?<\/ref>/g,'').replace(/\[https?:\S+/g,''),l=new Map();
 for(const[,a,b]of s.matchAll(/\[\[([^\]|#:]+)(?:#[^\]|]*)?(?:\|([^\]]*))?\]\]/g)){const v=MAJ(a.trim().replace(/_/g,' '));for(const k of[N(nu(v)),N(v)])l.set(k,v);if(b&&!l.has(N(b)))l.set(N(b),v)}return{l,x:plat(s)}}
async function sources(k,choix){const M=moteur();M.lance(k);const S=M.S[k],F=`semaines/sources/${k}.json`,J=json(F,{}),N=M.A.norm,ids=Object.keys(S.questions).filter(id=>!choix.length||choix.includes(id));
 try{if(Date.now()-fs.statSync(CACHE).mtimeMs<30*864e5)memo=JSON.parse(fs.readFileSync(CACHE,'utf8'))}catch{}
 // 1. Les listes
 for(const id of ids)(J[id]||={}).pages||=[];const voulues={};for(const z of new Set(ids.flatMap(id=>J[id].pages)))if(memo.textes[z]===undefined){const[t,h='en.wikipedia.org']=z.split('|').reverse();(voulues[h]||=[]).push([t,z])}
 for(const[h,v]of Object.entries(voulues)){const nom=new Map(v);await parPages(v.map(x=>x[0]),{prop:'revisions',rvprop:'content',rvslots:'main'},h,20,(t,x)=>{memo.textes[nom.get(t)]=x?.revisions?.[0].slots.main.content||''})}
 // 2. La page de chaque réponse : catégories, homonymes et noms dans les autres langues
 const Q=ids.map(id=>{const c=J[id],rep=brut(S.questions[id].r),listes=c.pages.map(z=>({z,hote:z.includes('|'),...page(z,N)}));
  return{id,c,rep,listes,T:rep.map(r=>c.titres?.[r.en[0]]||listes.filter(z=>z.l&&!z.hote).map(z=>r.en.map(v=>z.l.get(N(v))).find(Boolean)).find(Boolean)||MAJ(r.en[0]))}}),tous=[...new Set(Q.flatMap(q=>q.T))];
 await parPages(tous.filter(t=>memo.cats[t]===undefined),{prop:'categories|pageprops',cllimit:'max',clshow:'!hidden',ppprop:'disambiguation'},undefined,50,(t,x)=>{memo.cats[t]=x&&{t:x.title,c:x.categories.map(y=>y.title.slice(9)),h:x.pageprops?.disambiguation!==undefined}});
 for(const lot of paquets([...new Set(tous.map(t=>memo.cats[t]?.t).filter(t=>t&&!memo.langues[t]))],250)){lot.forEach(t=>memo.langues[t]={});
  const q=`SELECT ?t ?l ?n WHERE {VALUES ?t {${lot.map(t=>JSON.stringify(t)+'@en').join(' ')}} ?a schema:name ?t; schema:isPartOf <https://en.wikipedia.org/>; schema:about ?i. VALUES (?w ?l) {(<https://fr.wikipedia.org/> "fr") (<https://es.wikipedia.org/> "es") (<https://pt.wikipedia.org/> "pt")} ?b schema:about ?i; schema:isPartOf ?w; schema:name ?n}`;
  const r=await lisWeb('https://query.wikidata.org/sparql',{method:'POST',headers:{accept:'application/sparql-results+json','content-type':'application/x-www-form-urlencoded'},body:new URLSearchParams({query:q})});for(const x of r.results.bindings)memo.langues[x.t.value][x.l.value]=x.n.value;garde()}
 // 3. La source de chaque réponse
 // Les noms que le jeu reconnaît déjà et les noms scientifiques ne sont pas signalés
 const jeu=Object.fromEntries(LG.map(l=>[l,M.A.cats(l).by])),LATIN=/×|^[A-Z][a-z]+ [a-z]+(us|a|um|is|i|ae|es|ii|ens|or|ax|ix|os|on)( [a-z]+)?$/;
 let manque=0;const lignes=Q.map(({id,c,rep,listes,T})=>{const re=c.cat?new RegExp(c.cat,'i'):null,sans=[],trad=[],pr={};let direct=0;
  rep.forEach((r,i)=>{const e=r.en[0],p=memo.cats[T[i]],cat=p&&!p.h&&re&&p.c.find(y=>re.test(y));if(cat)direct++;
   const li=listes.find(z=>z.l&&r.en.some(v=>z.l.has(N(v))||v.length>2&&z.x.includes(plat(v))));
   if(c.liens?.[e])pr[e]=c.liens[e];else if(li&&r.en.some(v=>li.l.has(N(v))))pr[e]='liste '+li.z;else if(cat)pr[e]=p.t+' > '+cat;else if(li)pr[e]='texte '+li.z;else sans.push(e+(p?.h?' (homonymes)':p?` (${p.t} : ${p.c.slice(0,3).join(', ')})`:' (pas de page)'));
   if(p&&!p.h&&(cat||li))for(const l of['en','fr','es','pt']){const y=l==='en'?p.t:memo.langues[p.t]?.[l];if(y&&!(l!=='en'&&LATIN.test(nu(y)))&&!M.A.find(jeu[l][id],nu(y)))trad.push(`${r[l][0]} (${l} : ${nu(y)})`)}});
  c.preuves=pr;c.direct=Math.round(direct/rep.length*100);manque+=sans.length;const n=x=>Object.values(pr).filter(y=>y.startsWith(x)).length;
  return`\n${id} ${S.questions[id].q.fr} : ${rep.length-sans.length}/${rep.length} avec source (${n('texte ')} seulement dans le texte d'une page), ${c.direct} % reconnues par la recherche en direct${listes.filter(z=>!z.l).map(z=>`\n  page absente : ${z.z}`).join('')}${sans.length?'\n  SANS SOURCE : '+sans.join(' ; '):''}${trad.length?`\n  autre nom sur Wikipédia (${trad.length}) : `+trad.join(', '):''}`});
 ecris(F,JSON.stringify(Object.fromEntries(Object.keys(S.questions).filter(id=>J[id]).map(id=>[id,J[id]])),null,1)+'\n');console.log(lignes.join('\n'));console.log(`\n${manque} réponse(s) sans source : trouve une page (liens, titres, pages ou cat dans ${F}) ou retire la réponse. ${demandes} demandes.`)}

// --- Test : les 7 jours dans les 4 langues, avec le vrai moteur du jeu
function teste(k){const M=moteur(),E=[],risques={},risque=(id,p,t)=>{(risques[id]||={p:0,t:[]}).p+=p;risques[id].t.push(t)};
 if(!fs.existsSync(f(`semaines/${k}.js`))){console.log(`semaines/${k}.js n'existe pas.`);process.exitCode=1;return}
 M.lance(k);const S=M.S[k],{A,w}=M,src=json(`semaines/sources/${k}.json`,{});if(!S){console.log(`La clé dans semaines/${k}.js doit être '${k}'.`);process.exitCode=1;return}
 if(k!=='secours'&&(!DATE.test(k)||jourDe(k)%7||jourDe(k)<7))E.push(`${k} n'est pas un lundi à partir du 4 janvier 2027`);
 // Règles : 6 thèmes et 36 questions, jamais utilisés
 const ids=S.jours.flatMap(j=>j.q),{T,Q}=utilisees(M,k),N=A.norm;
 if(S.jours.length!==6)E.push(`${S.jours.length} jours au lieu de 6`);S.jours.forEach((j,i)=>{const n=JOURS[i];if(j.q.length!==6)E.push(`${n} : ${j.q.length} questions au lieu de 6`);if(!j.q.includes(j.recap))E.push(`${n} : la question du récap n'est pas une question du jour`);
  for(const l of LG){if(!j.nom[l])E.push(`${n} : thème sans nom en ${l}`);const deja=T.find(t=>t.n[l]&&j.nom[l]&&N(t.n[l])===N(j.nom[l]));if(deja&&l==='fr')E.push(`${n} : thème « ${j.nom.fr} » déjà utilisé (${deja.ou})`)}});
 for(const id of new Set(ids)){if(ids.filter(x=>x===id).length>1)E.push(`${id} est posée deux fois`);const q=S.questions[id];if(!q){E.push(`${id} n'est pas décrite`);continue}const d=Q.find(x=>x.id===id||['fr','en'].some(l=>x.q[l]&&N(x.q[l])===N(q.q[l]||'')));if(d)E.push(`${id} « ${q.q.fr} » déjà utilisée (${d.ou})`)}
 for(const id in S.questions)if(!ids.includes(id))E.push(`${id} est décrite mais jamais posée`);
 // Réponses
 const lots={};for(const id of new Set(ids)){const q=S.questions[id];if(!q)continue;const rep=brut(q.r),pr=src[id]?.preuves||{},nom=`${id} « ${q.q.fr} »`;
  for(const l of LG){if(!q.q[l])E.push(`${nom} : pas de texte en ${l}`);if(!q.v?.[l])E.push(`${nom} : pas de phrase drôle en ${l}`)}
  const sans=rep.filter(r=>!pr[r.en[0]]);if(sans.length)E.push(`${nom} : ${sans.length} réponse(s) sans source (${sans.slice(0,5).map(r=>r.en[0]).join(', ')})`);
  const bancal=rep.filter(r=>r.champs!==1&&r.champs!==4);if(bancal.length)E.push(`${nom} : il faut 1 ou 4 langues pour ${bancal.slice(0,5).map(r=>r.x).join(', ')}`);
  let n=1e9;for(const l of LG){A.setL(l);const c=A.cats(l).by[id];n=Math.min(n,c.items.length);lots[id]=new Set(c.items.map(i=>N(i.k0)));
   if(l==='fr'&&c.items.length!==rep.length){const vus=new Map();for(const r of rep){const a=N(r.en[0]);if(vus.has(a))E.push(`${nom} : « ${r.en[0]} » est en double`);vus.set(a,1)}}
   // Chaque réponse, écrite comme un joueur, doit être acceptée pour elle-même
   for(const r of rep)for(const v of new Set([...r[l],...r[l].map(x=>x.toLowerCase().normalize('NFD').replace(/\p{M}/gu,''))])){const t=A.find(c,v);if(!t)E.push(`${nom} : « ${v} » refusée en ${l}`);else if(N(t.it.k0)!==N(r.en[0])&&r[l].includes(v))risque(id,1,`« ${v} » compte comme « ${t.it.n} » (${l})`)}}
  if(n<MIN)E.push(`${nom} : ${n} réponses, il en faut ${MIN}`);else if(n<65)risque(id,3,`seulement ${n} réponses`);
  if(!q.src)risque(id,4,'aucune recherche en direct pour les réponses absentes');else if((src[id]?.direct??0)<50)risque(id,3,`la recherche en direct ne reconnaît que ${src[id]?.direct??0} % des réponses`);
  const liens=Object.keys(src[id]?.liens||{}).length;if(liens>rep.length/4)risque(id,2,`${liens} sources trouvées à la main`);if(q.risque)risque(id,5,q.risque);
  const niv=[0,1,2,3,4].map(i=>rep.filter(r=>r.niveau===i).length);if(niv[0]<4||niv.some(x=>!x))risque(id,2,`paliers mal remplis (${niv.join('/')})`)}
 // Ressemblances : même jour, ou une ancienne question
 const pareil=(a,b)=>[...a].filter(x=>b.has(x)).length/Math.min(a.size,b.size);for(const j of S.jours)j.q.forEach((a,i)=>j.q.slice(i+1).forEach(b=>{if(lots[a]&&lots[b]&&pareil(lots[a],lots[b])>.4)risque(a,2,`${Math.round(pareil(lots[a],lots[b])*100)} % des réponses sont aussi dans ${b}, le même jour`)}));
 const C=A.cats('fr').by;for(const id in lots)for(const x of Q)if(C[x.id]&&x.id!==id&&!ids.includes(x.id)&&C[x.id].items.length>20){const p=pareil(lots[id],new Set(C[x.id].items.map(i=>N(i.k0))));if(p>.5)risque(id,3,`${Math.round(p*100)} % des réponses sont aussi dans ${x.id}, déjà utilisée`)}
 // Le jeu, jour par jour
 const d0=k==='secours'?70007:jourDe(k);w.SEMAINES={[k]:{v:'',noms:S.jours.map(j=>j.nom)}};let parties=0;
 for(const l of LG){A.setL(l);for(let i=0;i<7;i++){const q=A.duJour(d0+i),c=A.cats(l).by;if(q?.length!==6||new Set(q).size!==6||q.some(x=>!c[x]?.sem))E.push(`${JOURS[i]} (${l}) : la partie n'a pas 6 questions`);else if(i===6&&!q.every((x,n)=>S.jours[n].q.includes(x)))E.push(`Récap (${l}) : il faut une question de chaque jour`);else parties++}}
 console.log(`# Semaine ${k} : ${E.length?'À CORRIGER':'prête'}\n\n${parties}/28 parties correctes (7 jours, 4 langues). ${new Set(ids).size} questions, ${Object.values(S.questions).reduce((s,q)=>s+brut(q.r).length,0)} réponses.`);
 if(E.length)console.log(`\n## À corriger (${E.length})\n\n`+E.slice(0,60).map(x=>'- '+x).join('\n'));
 const R=Object.entries(risques).sort((a,b)=>b[1].p-a[1].p);console.log(`\n## Questions risquées\n\n`+(R.map(([id,r])=>`- **${S.questions[id].q.fr}** (${id}) : ${r.t.slice(0,4).join(' ; ')}${r.t.length>4?` ; et ${r.t.length-4} autres`:''}`).join('\n')||'Aucune.'));
 console.log('\n## Les 7 jours\n\n'+S.jours.map((j,i)=>`- **${JOURS[i]} : ${j.nom.fr}** : ${j.q.map(id=>`${S.questions[id]?.q.fr.replace(/^Nomme /,'')} (${brut(S.questions[id]?.r||'').length})`).join(', ')}`).join('\n')+`\n- **Dimanche : récap** : ${S.jours.map(j=>S.questions[j.recap]?.q.fr.replace(/^Nomme /,'')).join(', ')}`);
 if(E.length)process.exitCode=1}

const[cmd,k,...reste]=process.argv.slice(2),faire={etat,banque,liste,sources:()=>sources(k,reste),teste:()=>teste(k)}[cmd];
if(!faire||/sources|teste/.test(cmd)&&!k){console.log(lis('outils/semaine.mjs').split('\n').slice(1,7).join('\n').replace(/^\/\/ ?/gm,''));process.exitCode=1}else await faire();
