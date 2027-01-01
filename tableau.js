// Page « Stats », en français, pour les comptes de la table developpeurs. Chargée par comptes.js au clic sur « Stats » dans le menu Compte.
// Ce fichier est public, comme tout le site : il ne contient aucun chiffre. C'est la base qui vérifie le compte avant de les donner (stats_lire, dans stats.sql).
window.TABLEAU=(()=>{
const MIN=20,RIEN='Pas encore assez de données',LG=['fr','en','es','pt'],{cats,duJour,charge,RANK}=window.AURA;
const fmt=n=>n.toLocaleString('fr-FR'),pl=(n,un,des=un+'s')=>fmt(n)+' '+(n>1?des:un);
// Un pourcentage seulement à partir de 20 joueurs ou parties, sinon null
const pct=(a,b)=>b>=MIN?Math.min(100,Math.round(a/b*100)):null,enPct=v=>v==null?RIEN:v+' %';
const quand=(d,o={day:'numeric',month:'long'})=>new Date(Date.UTC(2026,11,28+d)).toLocaleDateString('fr-FR',{...o,timeZone:'UTC'}).replace(/(^|\s)1(?=\s)/,'$11er');

// --- Calculs, sans affichage. rows : [jour,langue,clé,total], auj : le jour du développeur, N : 7 ou 30 jours, aujourd'hui compris.
function calcule({n:rows,mots,max},auj,N){
 const T={},add=(k,j,n)=>{const t=T[k]||={};t[j]=(t[j]||0)+n};
 for(const[j,l,k,n]of rows){add(k,j,n);add(l+k,j,n)}
 const un=(k,j)=>T[k]?.[j]||0,jours=Array.from({length:N},(_,i)=>auj-N+1+i),som=(k,js=jours)=>js.reduce((s,j)=>s+un(k,j),0);
 const parJour=jours.map(j=>({j,avec:un('joueur_c',j),sans:un('joueur_s',j),nouveaux:un('nouveau',j),debut:un('debut',j),fin:un('fin',j),partages:un('partage',j)}));
 // Retours : seulement les jours terminés. Ceux qui reviennent le jour j sont comparés aux nouveaux du jour j-1 (ou j-7).
 const finis=jours.filter(j=>j<auj),retour=k=>{const a=som('retour'+k,finis),b=som('nouveau',finis.map(j=>j-k));return{a,b,v:pct(a,b)}};
 const debut=som('debut'),fin=som('fin');
 // Abandon à la question i : elle a été atteinte, mais pas terminée. Pour la sixième, la partie doit aller jusqu'au résultat final.
 const etapes=[debut,...[1,2,3,4,5].map(i=>som('q'+i)),fin],abandons=etapes.slice(1).map((x,i)=>{const n=Math.max(0,etapes[i]-x);return{n,v:pct(n,debut)}});
 // Scores, par tranches de 500 points. Chaque seuil de RANK tombe juste au début d'une tranche.
 const tr=Array.from({length:271},(_,i)=>som('s'+i)),parties=tr.reduce((s,x)=>s+x,0),rang=r=>{let c=0;return tr.findIndex(x=>(c+=x)>=r)};
 const mediane=parties>=MIN?Math.round((rang(Math.ceil(parties/2))+rang(Math.floor(parties/2)+1))/2)*500:null;
 const resultats=RANK.map((r,i)=>tr.slice(r/500,i+1<RANK.length?RANK[i+1]/500:271).reduce((s,x)=>s+x,0));
 // Moyenne : les jours terminés, depuis le premier jour compté
 const t=p=>p.avec+p.sans,debutStats=Math.min(...rows.map(r=>r[0])),pleins=parJour.filter(p=>p.j<auj&&p.j>=debutStats);
 const passees=Object.fromEntries(LG.map(l=>[l,jours.flatMap(j=>[1,2,3,4,5,6].map(i=>({j,i,a:un(l+'p'+i,j),b:un(l+'q'+i,j)}))).filter(x=>x.b>=MIN).map(x=>({...x,v:pct(x.a,x.b)})).sort((x,y)=>y.a/y.b-x.a/x.b||y.b-x.b)]));
 // Chiffres qui se contredisent : de petits écarts sont normaux (envoi perdu), pas les grands
 const trop=(a,b)=>a>b+Math.max(3,b*.1),alertes=[];
 for(const p of parJour){const q=i=>un('q'+i,p.j),s=tr.reduce((x,_,i)=>x+un('s'+i,p.j),0);
  const quoi=trop(t(p),p.debut)?'plus de joueurs que de parties commencées':trop(p.nouveaux,t(p))?'plus de nouveaux joueurs que de joueurs':trop(un('retour1',p.j),un('nouveau',p.j-1))||trop(un('retour7',p.j),un('nouveau',p.j-7))?'plus de retours que de nouveaux joueurs':
   [1,2,3,4,5,6].some(i=>trop(q(i),i>1?q(i-1):p.debut)||trop(un('p'+i,p.j),q(i)))||trop(p.fin,p.debut)?'plus de questions ou de parties terminées que commencées':trop(s,p.fin)?'plus de scores que de parties terminées':trop(p.partages,p.fin)?'plus de partages que de parties terminées':'';
  if(quoi)alertes.push(quand(p.j)+' : '+quoi)}
 for(const j of new Set(rows.filter(r=>r[3]>=max&&r[0]>jours[0]-1&&r[0]<=auj).map(r=>r[0])))alertes.push(quand(j)+' : un total a atteint la limite de '+fmt(max));
 return{N,parJour,auj:parJour.at(-1),moyenne:pleins.length?pleins.reduce((s,p)=>s+t(p),0)/pleins.length:null,nouveaux:som('nouveau'),r1:retour(1),r7:retour(7),debut,fin,termine:pct(fin,debut),partages:som('partage'),partage:pct(som('partage'),fin),abandons,parties,mediane,resultats,passees,
  mots:Object.fromEntries(LG.map(l=>[l,mots.filter(m=>m[0]===N&&m[1]===l).map(([,,c,mot,n])=>({c,mot,n}))])),alertes}}

// --- Page
document.head.insertAdjacentHTML('beforeend',`<style>
#std{border:0;margin:0;padding:0;width:100%;max-width:none;height:100%;max-height:none;background:var(--lv);color:var(--ink);overflow:auto;overscroll-behavior:contain;--c1:#0086b3;--c2:#ff2f5f;--gris:#5c4a42;--trait:#eadfd9}
#std>div{max-width:960px;margin:auto;padding:0 12px 24px;display:grid;gap:12px}
#std h2{font-size:22px;line-height:1.15}#std .card{padding:16px;gap:12px;align-content:start}#std .gris{color:var(--gris);font-size:15px;line-height:1.3}
#sth{position:sticky;top:0;z-index:2;background:var(--lv);margin:0 -12px;padding:10px 12px;display:flex;align-items:center;gap:8px}#sth h1{flex:1;font-size:30px;line-height:1;color:#fff}#sth button{background:#fff}#sth [aria-pressed=true],#stl [aria-pressed=true]{background:var(--ink);color:#fff}#stx{width:48px;padding:0;font-size:26px;line-height:1}
@media(max-width:360px){#sth{gap:6px}#sth h1{font-size:24px}#sth [data-n]{padding:6px 10px}}
#stk{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}#stk .card{gap:2px;padding:14px}#stk h2{font-size:16px}#stk b{font-size:42px;line-height:1.05}#stk b.rien{font-size:19px;line-height:1.2;padding:8px 0}
#stg{display:grid;gap:12px}
@media(min-width:760px){#stk{grid-template-columns:repeat(4,minmax(0,1fr))}#stg{grid-template-columns:repeat(2,minmax(0,1fr))}#stg .tout{grid-column:1/-1}#std .card{padding:20px}}
.leg{display:flex;flex-wrap:wrap;gap:4px 16px;font-size:15px}.leg span{display:flex;align-items:center;gap:6px}.leg i{width:12px;height:12px;border-radius:4px}
#stj{display:grid;grid-template-columns:auto minmax(0,1fr);gap:4px 8px;font-size:14px;color:var(--gris);font-variant-numeric:tabular-nums}
#sty{display:flex;flex-direction:column;justify-content:space-between;text-align:right;height:160px;margin:-.7em 0;height:calc(160px + 1.4em);line-height:1.4}
#stb{height:160px;display:flex;align-items:stretch;border-bottom:1px solid var(--gris);background:linear-gradient(var(--trait),var(--trait)) 0 0/100% 1px no-repeat,linear-gradient(var(--trait),var(--trait)) 0 50%/100% 1px no-repeat;touch-action:pan-y;cursor:pointer;border-radius:2px}
#stb>div{flex:1;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;gap:2px;padding:0 1px;border-radius:4px}#stb>.vu{background:#11111114}#stb i{display:block;width:100%;max-width:24px;flex:none}#stb i:first-child{border-radius:4px 4px 0 0}
#stn{display:flex;justify-content:space-between;grid-column:2}#stn span{flex:1;text-align:center}#stn.bords span{flex:none}
#sto{min-height:2.7em;line-height:1.35}
.lig{list-style:none;margin:0;padding:0;display:grid;gap:8px}.lig li{display:grid;gap:2px 10px;align-items:center;line-height:1.2}
.bar{height:12px;border-radius:0 4px 4px 0;background:var(--c1);min-width:0}.lig li>b{text-align:right;font-variant-numeric:tabular-nums}
#sta li{grid-template-columns:5.6em minmax(0,1fr) 2.6em 3.2em}#sta li>span:last-child{text-align:right}
#str li{grid-template-columns:minmax(0,1fr) minmax(0,1fr) 2.6em;font-size:15px}
#stv{display:grid;gap:10px}#stv>div{display:flex;justify-content:space-between;align-items:baseline;gap:12px;border-top:1px solid var(--trait);padding-top:10px}#stv>div:first-child{border:0;padding:0}#stv b{font-size:26px;line-height:1.1;text-align:right;flex:none;max-width:55%}#stv b.rien{font-size:16px}#stv small{display:block;font-size:15px;color:var(--gris);line-height:1.3}
#stl{display:flex;flex-wrap:wrap;gap:6px}#stl button{flex:1 1 40%;padding:6px 10px}#stq{display:grid;gap:18px}@media(min-width:760px){#stl button{flex-basis:0}#stq{grid-template-columns:repeat(2,minmax(0,1fr));gap:28px}}#stq>div{display:grid;gap:10px;align-content:start}#stq h3{margin:0;font-size:18px;line-height:1.2}#stq li{grid-template-columns:minmax(0,1fr) auto;border-top:1px solid var(--trait);padding-top:8px;overflow-wrap:anywhere}#stq small{grid-column:1;font-size:14px;color:var(--gris)}
#std .tab{overflow-x:auto;overscroll-behavior-x:contain}#std table{border-collapse:collapse;font-size:15px;font-variant-numeric:tabular-nums;width:100%}#std th,#std td{padding:6px 8px;text-align:right;white-space:nowrap;border-bottom:1px solid var(--trait)}#std th:first-child,#std td:first-child{text-align:left;position:sticky;left:0;background:#fff}
#ste{border:3px solid var(--ink)}#ste ul{padding-left:20px}
</style>`);
document.body.insertAdjacentHTML('beforeend',`<dialog id="std" lang="fr" dir="ltr" aria-labelledby="stt"><div><div id="sth"><h1 id="stt">Stats</h1><button data-n="7">7 jours</button><button data-n="30">30 jours</button><button id="stx" aria-label="Fermer les stats">×</button></div><div id="stc" style="display:grid;gap:12px"></div></div></dialog>`);
const $=i=>document.getElementById(i),d=$('std'),c=$('stc');
const el=(t,x,o={},...e)=>{const n=Object.assign(document.createElement(t),o);if(x!=null)n.textContent=x;n.append(...e);return n};
const carte=(t,o={},...e)=>el('section',null,{className:'card',...o},el('h2',t),...e),gris=x=>el('p',x,{className:'gris'}),rien=()=>el('p',RIEN);
const grand=v=>el('b',v,{className:v===RIEN?'rien':''});
let A=null,D=null,N=7,lg='fr',lu=null,tour=0;

// Joueurs par jour : deux parties empilées, avec et sans compte. Le détail du jour touché s'affiche dessous. Au clavier : flèches gauche et droite.
function graphe(r){
 const P=r.parJour,haut=Math.max(...P.map(p=>p.avec+p.sans)),pas=[1,2,5].flatMap(x=>[0,1,2,3,4,5].map(e=>x*10**e)).sort((a,b)=>a-b).find(x=>x*2>=haut)||1e5,max=pas*2;
 const b=el('div',null,{id:'stb',tabIndex:0,role:'group',ariaLabel:'Joueurs par jour. Flèches gauche et droite pour lire chaque jour.'}),o=el('p',null,{id:'sto'});o.setAttribute('role','status');
 const seg=(n,coul)=>{const i=el('i');i.style.cssText=`height:max(2px,calc(${n/max*100}% - 1px));background:${coul}`;return i};
 b.append(...P.map(p=>el('div',null,{},...(p.sans?[seg(p.sans,'var(--c2)')]:[]),...(p.avec?[seg(p.avec,'var(--c1)')]:[]))));
 let vu=-1;const montre=i=>{i=Math.max(0,Math.min(P.length-1,i));if(i===vu)return;b.children[vu]?.classList.remove('vu');vu=i;b.children[i].classList.add('vu');const p=P[i];
  o.replaceChildren(el('b',(p.j===A.auj?'Aujourd’hui':quand(p.j,{weekday:'long',day:'numeric',month:'long'}).replace(/^./,x=>x.toUpperCase()))+' : '+pl(p.avec+p.sans,'joueur')),el('br'),`${fmt(p.avec)} avec compte, ${fmt(p.sans)} sans compte`)};
 const sous=e=>{const z=b.getBoundingClientRect();montre(Math.floor((e.clientX-z.left)/z.width*P.length))};
 b.onpointermove=e=>{if(e.pointerType==='mouse')sous(e)};b.onclick=sous;b.onkeydown=e=>{const s={ArrowLeft:-1,ArrowRight:1}[e.key];if(s){e.preventDefault();montre(vu+s)}};montre(P.length-1);
 const noms=el('div',null,{id:'stn',className:N>7?'bords':''},...(N>7?[P[0],P[14],P[29]]:P).map(p=>el('span',N>7?quand(p.j,{day:'numeric',month:'short'}):quand(p.j,{weekday:'short'}).replace('.',''))));
 return carte('Joueurs par jour',{className:'card tout'},
  el('div',null,{className:'leg'},...[['var(--c1)','Avec compte'],['var(--c2)','Sans compte']].map(([x,t])=>{const i=el('i');i.style.background=x;return el('span',null,{},i,t)})),
  el('div',null,{id:'stj'},el('div',null,{id:'sty',ariaHidden:'true'},...[max,pas,0].map(x=>el('span',fmt(x)))),b,noms),o,
  gris((r.moyenne==null?'Moyenne : '+RIEN.toLowerCase():'Moyenne : '+pl(Math.round(r.moyenne),'joueur')+' par jour terminé')+'. Une personne qui joue trois jours compte trois fois.'),
  el('details',null,{},el('summary','Voir les chiffres par jour'),el('div',null,{className:'tab',tabIndex:0},el('table',null,{},
   el('thead',null,{},el('tr',null,{},...['Jour','Joueurs','Avec compte','Sans compte','Nouveaux','Commencées','Terminées','Partages'].map(x=>el('th',x,{scope:'col'})))),
   el('tbody',null,{},...[...P].reverse().map(p=>el('tr',null,{},...[quand(p.j,{weekday:'short',day:'numeric',month:'short'}),...[p.avec+p.sans,p.avec,p.sans,p.nouveaux,p.debut,p.fin,p.partages].map(fmt)].map(x=>el('td',x)))))))))}

const barre=(n,max)=>{const i=el('div',null,{className:'bar'});i.style.width=n/Math.max(1,max)*100+'%';return i};
// Texte d'une question, en français quand elle existe dans cette langue
const texte=(cid,l)=>{const k=String(cid||'').split('|')[0],x=(k[0]!=='l'&&cats('fr').by[k]||cats(l).by[k]);return x?.q||''};
// Question i du jour j : dans la semaine (semaines/), ou dans la base pour les jours d'avant le 4 janvier 2027
const anciens={},cidDe=(l,j,i)=>(j<7?anciens[l+j]:duJour(j))?.[i-1];

function parLangue(r){
 const q=r.passees[lg].filter(x=>x.a).slice(0,5),m=r.mots[lg];
 return carte('Questions et mots',{className:'card tout',id:'stm'},
  el('div',null,{id:'stl'},...LG.map(l=>{const b=el('button',LANGS[l].name.split(' (')[0],{onclick:()=>{lg=l;$('stm').replaceWith(parLangue(r));$('stl').children[LG.indexOf(l)].focus()}});b.setAttribute('aria-pressed',l===lg);return b})),
  el('div',null,{id:'stq'},
   el('div',null,{},el('h3','Questions les plus passées'),gris('« Passer » sans aucune bonne réponse.'),
    q.length?el('ol',null,{className:'lig'},...q.map(x=>el('li',null,{},el('span',texte(cidDe(lg,x.j,x.i),lg)||'Question '+x.i),el('b',x.v+' %'),el('small',`${quand(x.j)}, question ${x.i} : ${fmt(x.a)} sur ${fmt(x.b)}`)))):el('p',r.passees[lg].length?'Aucune question passée.':RIEN)),
   el('div',null,{},el('h3','Mots les plus refusés'),gris('Joueurs avec compte seulement. Un mot refusé une seule fois n’est pas montré.'),
    m.length?el('ol',null,{className:'lig'},...m.map(x=>el('li',null,{},el('span',x.mot),el('b',fmt(x.n)),el('small',texte(x.c,lg)||x.c)))):rien())))}

function dessine(){
 for(const b of $('sth').querySelectorAll('[data-n]'))b.setAttribute('aria-pressed',+b.dataset.n===N);
 if(!D)return;
 const r=calcule(D,A.auj,N),per=`en ${N} jours`,tuile=(t,v,x)=>el('section',null,{className:'card'},el('h2',t),grand(v),gris(x));
 const ligne=(t,v,x)=>el('div',null,{},el('div',null,{},el('span',t),el('small',x)),grand(v)),mx=Math.max(...r.abandons.map(x=>x.n)),mr=Math.max(...r.resultats),dernier=r.resultats.findLastIndex(x=>x);
 c.replaceChildren(
  ...(r.alertes.length?[carte('Chiffres à vérifier',{id:'ste'},el('p','Ces chiffres se contredisent. Il y a peut-être eu de faux envois.'),el('ul',null,{},...r.alertes.slice(0,8).map(x=>el('li',x))))]:[]),
  el('div',null,{id:'stk'},
   tuile('Joueurs aujourd’hui',fmt(r.auj.avec+r.auj.sans),`${fmt(r.auj.avec)} avec compte, ${fmt(r.auj.sans)} sans`),
   tuile('Retour le lendemain',enPct(r.r1.v),`${fmt(r.r1.a)} sur ${pl(r.r1.b,'nouveau joueur','nouveaux joueurs')} ${per}`),
   tuile('Parties terminées',fmt(r.fin),`sur ${pl(r.debut,'commencée')} ${per}`),
   tuile('Partages',fmt(r.partages),per+(r.partage==null?'':`, ${r.partage} % des parties terminées`))),
  el('div',null,{id:'stg'},graphe(r),
   carte('Nouveaux joueurs',{},el('div',null,{id:'stv'},ligne('Nouveaux joueurs',fmt(r.nouveaux),per),
     ligne('Reviennent après 1 jour',enPct(r.r1.v),`${fmt(r.r1.a)} sur ${fmt(r.r1.b)}`),ligne('Reviennent après 7 jours',enPct(r.r7.v),`${fmt(r.r7.a)} sur ${fmt(r.r7.b)}`)),
    gris('Un retour est une partie commencée exactement 1 ou 7 jours après la première. Aujourd’hui n’est pas encore compté.')),
   carte('Où les joueurs abandonnent',{},el('p',`${pl(r.debut,'partie commencée','parties commencées')}, ${pl(r.fin,'terminée')}`+(r.termine==null?'':` (${r.termine} %)`)),
    r.debut?el('ol',null,{id:'sta',className:'lig'},...r.abandons.map((x,i)=>el('li',null,{},el('span','Question '+(i+1)),el('div',null,{},barre(x.n,mx)),el('b',fmt(x.n)),el('span',x.v==null?'':x.v+' %',{className:'gris'})))):rien(),
    gris(r.termine==null?'Pourcentages : '+RIEN.toLowerCase()+'.':'Joueurs partis pendant ou juste après cette question, et leur part des parties commencées.')),
   carte('Scores',{className:'card tout'},el('div',null,{id:'stv'},ligne('Score médian',r.mediane==null?RIEN:r.mediane>=135000?'135 000 et plus':'≈ '+fmt(r.mediane),r.mediane==null?pl(r.parties,'partie')+' sur '+MIN:'La moitié des parties font mieux, l’autre moitié moins bien.')),
    r.parties?el('ol',null,{id:'str',className:'lig'},...r.resultats.slice(0,dernier+1).map((n,i)=>el('li',null,{},el('span',LANGS.fr.rank[i]),el('div',null,{},barre(n,mr)),el('b',fmt(n))))):rien(),
    ...(r.parties&&dernier<RANK.length-1?[gris('Personne n’a encore fait mieux sur cette période.')]:[])),
   parLangue(r)),
  el('section',null,{className:'card'},gris('Chiffres lus à '+lu.toLocaleTimeString('fr-FR',{hour:'numeric',minute:'2-digit'}).replace(':',' h ')+'. Ce sont des totaux anonymes : une personne sur deux appareils compte deux fois.'),el('button','Actualiser',{id:'stu',onclick:()=>lit()})))}

const message=(x,encore)=>c.replaceChildren(el('section',null,{className:'card'},el('p',x,{role:'status'}),...(encore?[el('button','Réessayer',{className:'main',onclick:()=>lit()})]:[])));
async function lit(){const t=++tour;if(!D)message('Chargement...');else if($('stu')){$('stu').disabled=true;$('stu').textContent='...'}
 let x;try{x=await A.lis()}catch(e){if(t!==tour)return;D=null;const k=e?.code;message(k==='42501'?'Ce compte n’a pas accès aux stats.':k==='PGRST202'?'Les stats ne sont pas encore installées dans la base : il faut lancer stats.sql dans Supabase.':'Impossible de lire les chiffres. Vérifie ta connexion.',k!=='42501');return}
 if(t!==tour)return;D=x;lu=new Date();dessine();
 // Textes des questions : ils arrivent après les chiffres. Sans eux, la page affiche « Question 3 ».
 const js=new Set(D.n.filter(r=>r[0]>A.auj-30&&r[0]<=A.auj&&/^q/.test(r[2])).map(r=>r[0])),avant=[...js].filter(j=>j<7),lundis=new Set([...js].filter(j=>j>6).map(j=>j-j%7));
 await Promise.allSettled([...[...lundis].map(j=>charge(j)),...avant.flatMap(j=>LG.map(async l=>{anciens[l+j]||=await A.jour(l,j)}))]);
 if(t===tour&&$('stm'))$('stm').replaceWith(parLangue(calcule(D,A.auj,N)))}
// Rien ne reste à l'écran ni en mémoire après la fermeture
const vide=()=>{tour++;D=A=null;c.replaceChildren()},ferme=()=>{if(d.open){d.close();vide()}};
for(const b of $('sth').querySelectorAll('[data-n]'))b.onclick=()=>{N=+b.dataset.n;dessine()};
$('stx').onclick=ferme;
d.addEventListener('close',()=>{if(d.open)return;vide();document.getElementById('cpb')?.focus({preventScroll:true})});
return{calcule,ferme,ouvre(a){if(d.open)return;A=a;D=null;dessine();d.showModal();d.scrollTop=0;lit()}}})();
