// Nouveau design sur téléphone, tablette et petite fenêtre : menu du bas, réglages, place du clavier, noms des objets et détails de chaque écran. Les styles sont dans telephone.css.
// bureau.js choisit le design et appelle ce fichier. Comme lui, il lit l'état du jeu et l'affiche : aucun point, aucune règle et aucune sauvegarde ici.
const TELEPHONE=(()=>{
const T={
fr:{phrase:'6 questions, 40 secondes chacune. Vise les réponses rares.',q:(i,n)=>`${i} sur ${n}`,reg:'Réglages',son:'Son',oui:'Activé',non:'Coupé',prov:'Provisoire',du:(a,b)=>`${a} au ${b}`},
en:{phrase:'6 questions, 40 seconds each. Go for rare answers.',q:(i,n)=>`${i} of ${n}`,reg:'Settings',son:'Sound',oui:'On',non:'Off',prov:'Provisional',du:(a,b)=>`${a} to ${b}`},
es:{phrase:'6 preguntas, 40 segundos cada una. Busca las respuestas raras.',q:(i,n)=>`${i} de ${n}`,reg:'Ajustes',son:'Sonido',oui:'Activado',non:'Apagado',prov:'Provisional',du:(a,b)=>`${a} al ${b}`},
pt:{phrase:'6 perguntas, 40 segundos cada. Busque as respostas raras.',q:(i,n)=>`${i} de ${n}`,reg:'Ajustes',son:'Som',oui:'Ligado',non:'Desligado',prov:'Provisório',du:(a,b)=>`${a} a ${b}`}};
// Noms des objets de l'avatar, dans l'ordre de LOCK (avatar.js) : couleurs (tête et corps), chapeaux, yeux, bouches, tenues. 18 lettres au plus.
const NOMS={
fr:['Jaune|Bleu|Orange|Blanc|Rose|Vert|Violet|Rouge|Pêche|Brun','Aucun|Casquette|Tuque|Oreilles|Fleur|Écouteurs|Couronne verte|Cowboy|Cornes|Auréole|Cône|Couronne|Casquette à hélice|Haut-de-forme|Pirate|Diamant|Tuque OG','Petits yeux|Grands yeux|Lunettes noires|Cœurs|Cache-œil|Étoiles|Visière|Yeux laser|Lunettes 3D|Monocle','Sourire|Dents blanches|Langue tirée|Air sérieux|Surprise|Moustache|Bulle de gomme|Dents en or','Aucune|Rayures|Cravate|Nœud papillon|Chaîne en or|Cape|Médaille|Liasse de billets'],
en:['Yellow|Blue|Orange|White|Pink|Green|Purple|Red|Peach|Brown','None|Cap|Beanie|Ears|Flower|Headphones|Green crown|Cowboy|Horns|Halo|Cone|Crown|Propeller cap|Top hat|Pirate|Diamond|OG Beanie','Small eyes|Big eyes|Shades|Hearts|Eye patch|Stars|Visor|Laser eyes|3D glasses|Monocle','Smile|White teeth|Tongue out|Straight face|Surprise|Mustache|Bubble gum|Gold teeth','None|Stripes|Tie|Bow tie|Gold chain|Cape|Medal|Stack of cash'],
es:['Amarillo|Azul|Naranja|Blanco|Rosa|Verde|Morado|Rojo|Durazno|Café','Ninguno|Gorra|Gorro|Orejas|Flor|Audífonos|Corona verde|Vaquero|Cuernos|Aureola|Cono|Corona|Gorra con hélice|Sombrero de copa|Pirata|Diamante|Gorro OG','Ojos pequeños|Ojos grandes|Lentes oscuros|Corazones|Parche|Estrellas|Visera|Ojos láser|Lentes 3D|Monóculo','Sonrisa|Dientes blancos|Lengua afuera|Cara seria|Sorpresa|Bigote|Chicle|Dientes de oro','Ninguna|Rayas|Corbata|Moño|Cadena de oro|Capa|Medalla|Fajo de billetes'],
pt:['Amarelo|Azul|Laranja|Branco|Rosa|Verde|Roxo|Vermelho|Pêssego|Marrom','Nenhum|Boné|Gorro|Orelhas|Flor|Fones|Coroa verde|Caubói|Chifres|Auréola|Cone|Coroa|Boné com hélice|Cartola|Pirata|Diamante|Gorro OG','Olhos pequenos|Olhos grandes|Óculos escuros|Corações|Tapa-olho|Estrelas|Viseira|Olhos de laser|Óculos 3D|Monóculo','Sorriso|Dentes brancos|Língua de fora|Cara séria|Surpresa|Bigode|Chiclete|Dentes de ouro','Nenhuma|Listras|Gravata|Gravata-borboleta|Corrente de ouro|Capa|Medalha|Maço de dinheiro']};
const nomDe=(l,c,i)=>NOMS[l][c<2?0:c-1].split('|')[i];
const $=i=>document.getElementById(i),el=(t,x,...e)=>{const n=document.createElement(t);if(x!=null)n.textContent=x;n.append(...e);return n},racine=document.documentElement,actif=()=>BUREAU.tel(),joue=()=>actif()&&racine.dataset.e==='play';

// --- Place du clavier. visualViewport donne la hauteur visible au-dessus de lui.
// L'écran de question garde cette hauteur même quand le clavier est fermé : la case est déjà au bon endroit, et rien ne saute quand il s'ouvre.
const vv=window.visualViewport,doigt=matchMedia('(pointer:coarse)'),vues={};
// Avant la première ouverture, on suppose un grand clavier (iPhone 18 Pro : 411 px visibles sur 714). Ensuite, on retient la vraie hauteur, pour chaque sens du téléphone.
// Téléphone couché : les barres et le clavier ne laissent presque rien (54 px dans Safari).
const suppose=(l,h)=>Math.round(l>h?h*(h>560?.42:.2):h*(h>620?.575:.5)),hauts={};
function zone(){const l=racine.clientWidth,h=racine.clientHeight,u=BUREAU.unite();
 // Ordinateur avec une petite fenêtre : pas de clavier à l'écran, la foule reste visible en bas
 if(!doigt.matches||!vv)return{zh:Math.max(Math.min(h,300),Math.min(h-120*u,520*u)),zt:0};
 // H : hauteur sans clavier. Certains Android rétrécissent toute la page quand il s'ouvre, les autres changent seulement visualViewport.
 const H=hauts[l]=Math.max(hauts[l]||0,h),zoom=vv.scale>1.05,v=Math.round(Math.min(h,vv.height*vv.scale)),sens=l+(l>H?'c':'d'),ouvert=v<H-90;
 vues[sens]||=suppose(l,H);
 // Plus petit : tout de suite, pour ne rien cacher. Plus grand : à la question suivante, pour que la case ne saute pas sous le doigt.
 // En tournant le téléphone, Safari annonce d'abord des hauteurs fausses : on attend que la mesure ne bouge plus, et on ignore l'impossible.
 if(l!==large0){large0=l;tourne=Date.now()}
 if(ouvert&&!zoom&&v!==vues[sens]&&(l>H||v>H*.3)){if(v!==mesure){mesure=v;clearTimeout(attente);attente=setTimeout(place,160)}
  else if(v<vues[sens]||v>vues[sens]+40&&Date.now()-tourne<2000)vues[sens]=v;else if(v>vues[sens]+10)plus[sens]=v}else mesure=0;
 return{zh:Math.min(h,vues[sens]),zt:ouvert&&!zoom?Math.max(0,Math.round(vv.offsetTop)):0}}
const plus={};let pose='',tour='',mesure=0,attente=0,large0=0,tourne=0;
function place(){if(!joue())return;const{zh,zt}=zone(),l=racine.clientWidth,h=racine.clientHeight,m=document.querySelector('main'),k=zh+'|'+zt+'|'+l;
 if(scrollY)scrollTo(0,0);if(k===pose)return;pose=k;m.style.setProperty('--zh',Math.round(zh)+'px');m.style.setProperty('--zt',zt+'px');
 if(l>h&&zh<96){racine.dataset.z='mini';m.style.setProperty('--zh',h+'px')}else if(l>560&&zh<Math.min(340,l*.4))racine.dataset.z=zh<230?'bas court':'bas';else delete racine.dataset.z;
 question();message();indice()}

// --- Question : la taille est choisie une fois, puis elle ne change plus tant que la question, la langue et l'écran restent les mêmes.
// Ordre quand la place manque : la petite blague disparaît, les réponses passent sur une ligne, puis la question rapetisse.
// Très petit écran : le message et les réponses se mettent côte à côte. En tout dernier, la question défile. La case, OK, Passer et le chrono restent toujours visibles.
let prise='';
function question(force){const q=$('q'),p=$('play'),k=[q.textContent,$('con').textContent,$('vibe').textContent,pose,document.fonts.status].join('|');if(!q.getClientRects().length||k===prise&&!force)return;prise=k;
 const z=racine.dataset.z,bas=!!z,f=$('f'),v=$('vibe'),g=$('got'),u=BUREAU.unite(),fin=p.clientHeight-parseFloat(getComputedStyle(p).paddingBottom)+1;
 const taille=n=>{q.style.setProperty('--q',n);q.classList.toggle('petit',n<32)};
 const tient=()=>BUREAU.large(q)&&(bas?q.offsetHeight<=$('say').offsetTop-7:f.offsetTop+f.offsetHeight<=fin&&$('say').offsetTop-Math.max(...[q,$('con'),v].map(e=>e.offsetTop+e.offsetHeight))>=3);
 p.classList.remove('serre');q.style.maxHeight='';
 if(z==='mini'){v.hidden=true;g.classList.add('ligne');return}
 v.hidden=!v.textContent;g.classList.toggle('ligne',bas&&g.clientHeight<50);taille(bas?42/u:42);
 if(!tient())v.hidden=true;if(!tient()&&!bas)g.classList.add('ligne');
 const reduit=()=>{for(let n=42;taille(bas?n/u:n),!tient()&&n*(bas?1:u)>16;n--);};reduit();
 if(!tient()&&!bas){p.classList.add('serre');reduit()}
 if(!tient()){const trop=bas?q.offsetHeight-$('say').offsetTop+7:f.offsetTop+f.offsetHeight-fin;q.style.maxHeight=Math.max(20,q.offsetHeight-trop)+'px'}}
// Téléphone couché : le clavier cache la question. Elle est donc aussi écrite dans la case vide.
function indice(){const a=$('a');a.placeholder=racine.dataset.z==='mini'?$('q').textContent+($('con').hidden?'':' ('+$('con').textContent+')'):a.getAttribute('aria-label')}
// Message : une ligne, puis plus petit, puis deux lignes. Le dernier palier donne toute la place à la précision.
function message(){const s=$('say'),[b,...x]=s.children;if(!b||!s.getClientRects().length)return;
 BUREAU.palier(s,3,()=>{const p=s.dataset.p;if(p>2)return true;if(p<2)return b.offsetWidth+9<=s.clientWidth&&x.every(e=>e.scrollWidth<=e.clientWidth+1)&&x.reduce((t,e)=>t+e.offsetHeight,0)<=s.clientHeight+1;return x.every(e=>e.scrollHeight<=e.clientHeight+2)})}
// Réponses trouvées : la dernière d'abord. La liste défile, au doigt ou au clavier.
function reponses(){const g=$('got');g.scrollTop=g.scrollLeft=0;if(g.scrollWidth>g.clientWidth+1||g.scrollHeight>g.clientHeight+1){g.tabIndex=0;g.setAttribute('role','region');g.setAttribute('aria-labelledby','bgt')}else for(const a of['tabindex','role','aria-labelledby'])g.removeAttribute(a)}

// --- Réglages : langue et son
function reglages(){const son=$('snd').getAttribute('aria-pressed')==='true',t=T[document.documentElement.lang];$('trb').setAttribute('aria-checked',son);$('trb').firstChild.textContent=son?t.oui:t.non;
 for(const b of $('trg').children)b.setAttribute('aria-pressed',b.lang===racine.lang)}

// --- Classement : la date et « Provisoire » en haut de la carte. L'explication complète est plus bas, avec les règles.
// Un nom long est écrit plus petit : au plus 15 lettres
function rang(prov){for(const n of $('lbl').querySelectorAll('li>span:nth-child(3)')){const k=n.firstChild.data.length;if(k>9)n.dataset.p=k>12?2:1}
 const d=$('lbd');if(d.hidden)return;d.textContent=BUREAU.un(d.textContent.replace(/\s+•\s+/,', '),racine.lang);if(prov)d.append(el('small',T[racine.lang].prov))}

// --- Calendrier : une ligne par jour. En français, le premier du mois s'écrit « 1er ».
const FLECHE=d=>`<svg viewBox="0 0 20 20" aria-hidden="true"><path d="${d}"/></svg>`;
function jours({D0,d,L,x,quand,maj,fmt,score,peut,theme,av},t,revoir){const t2=T[L],un=s=>BUREAU.un(s+' .',L).slice(0,-2),num=D=>un(quand(D,{month:undefined})),mois=D=>quand(D,{day:undefined}),meme=mois(D0)===mois(D0+6);
 // « 28 déc. au 3 janvier », ou « 4 au 10 janvier » dans un même mois
 $('bcat').textContent=!meme?t2.du(un(quand(D0,{month:'short'})),un(quand(D0+6,L==='en'?{month:'short'}:{}))):L==='en'?t2.du(quand(D0),num(D0+6)):t2.du(num(D0),quand(D0+6));
 {const b=$('bca1');b.innerHTML=FLECHE('M13 3L6 10l7 7');b.setAttribute('aria-label',x.avant);b.disabled=$('calp').disabled}
 $('bcaj').replaceChildren(...[0,1,2,3,4,5,6].map(i=>{const D=D0+i,now=D===d,s=score(D),r=peut(D),li=el('li'),th=el('b',theme(D)),n=el('b',s!=null?fmt(s):r?'':now?t.ajouer:D<d?t.pas:t.avenir);th.className='th';n.className=s!=null?'sc':'etat';if(s!=null)n.append(el('small',' aura'));
  li.className=now?'now':D>d?'plus':'';if(now)li.setAttribute('aria-current','date');
  li.append(el('div',null,el('span',now?x.today+', '+num(D):maj(quand(D,{weekday:'long',day:undefined,month:undefined})).replace('-feira','')+' '+num(D)),th),r?Object.assign(el('span',null,n,revoir(D)),{className:'fin'}):n);if(now)li.append(BUREAU.dessin(av,.86*BUREAU.unite()));return li}))}

// --- Avatar. Ordre des objets : à acheter, porté, à toi, puis à débloquer. Il est choisi en ouvrant l'écran ou la catégorie : rien ne bouge sous le doigt ensuite.
let choisi=null,ordre={};
const range=(f,c)=>{const l=[...f.querySelectorAll('button')],o=ordre[c]||=l.map((e,i)=>[e.classList.contains('pay')?0:e.classList.contains('sel')?1:e.classList.contains('no')?3:2,i]).sort((a,b)=>a[0]-b[0]||a[1]-b[1]).map(x=>x[1]),d=l.sort((a,b)=>a.dataset.i-b.dataset.i);f.append(...o.map(i=>d[i]).filter(Boolean))};
function boutique({L,x},onglets){$('bk').append(...[2,3,4,5,0,1].map(c=>onglets[c]));
 [...$('skc').children].forEach((f,c)=>{for(const e of f.querySelectorAll('button')){e.dataset.c=c;e.setAttribute('aria-label',e.getAttribute('aria-label').replace(/^\D+\d+/,()=>nomDe(L,c,e.dataset.i)))}range(f,c)})}
function onglet(b){const c=+b.dataset.c;delete ordre[c];range($('skc').children[c],c);$('skc').scrollTop=0;b.scrollIntoView({block:'nearest',inline:'center'})}
// Nom affiché : l'objet touché tant qu'il y a un prix ou un message, sinon l'objet porté dans cette catégorie
function objet(c,{L,porte}){const[a,i]=choisi&&($('skn').textContent||!$('skbuy').hidden)?choisi:[c,porte[c]];$('skh').textContent=nomDe(L,a,i);BUREAU.ligne($('skh'))}

// --- Textes trop longs : chaque ligne prend la plus grande taille qui tient. Une liste qui défile peut être atteinte au clavier.
function ajuste(e){const u=BUREAU.unite(),l=(...i)=>BUREAU.ligne(...i.map($));
 if(e==='play'){place();question();message();reponses();indice()}
 if(e==='home'){const s=$('bs');BUREAU.palier(s,3,()=>[...s.children].reduce((t,d)=>t+d.offsetWidth,0)+24*u<=s.clientWidth)}
 if(e==='res'){l('rt','next');BUREAU.defile($('rdt'),'rdq');BUREAU.defile($('rd'),'rdq')}
 if(e==='end'){l('ea','em','part','ebs');BUREAU.defile($('edl'),'edt')}
 if(e==='rank'){BUREAU.ligne(...$('bp').querySelectorAll('.nom'));
  // Nom trop long pour une ligne : les jetons passent sous le score pour lui laisser la place
  const li=[...$('lbl').querySelectorAll('li:not(.gap):nth-child(n+4)')];for(const x of li)x.classList.remove('deux');const long=li.filter(x=>{const n=x.children[2];return n&&n.offsetHeight>1.6*parseFloat(getComputedStyle(n).fontSize)});for(const x of long)x.classList.add('deux');
  BUREAU.defile($('rks'),'lbt')}
 if(e==='skin')l('skh','skbuy');
 if(e==='cal'){l('bcat');BUREAU.ligne(...$('bcaj').querySelectorAll('.th'))}}

// --- Branchements, une seule fois
let pret=false;
function branche(){if(pret)return;pret=true;
 // Le menu utilise les boutons de l'ancien accueil : même action, même code
 for(const b of $('tn').children)b.onclick=()=>{if(b.dataset.b)$(b.dataset.b).click();else BUREAU.maison();scrollTo(0,0)};
 // Objet touché : noté avant que le jeu refasse la grille
 $('skc').addEventListener('click',e=>{const b=e.target.closest('button');if(b)choisi=[+b.dataset.c,+b.dataset.i]},true);
 $('thr').onclick=BUREAU.regles;$('thc').onclick=()=>$('cpb').click();
 const d=$('tr');$('tho').onclick=()=>{reglages();d.showModal()};$('trx').onclick=()=>d.close();d.onclick=e=>{if(e.target===d)d.close()};
 $('trb').onclick=()=>{$('snd').click();reglages()};
 $('trg').append(...Object.entries(LANGS).map(([k,v])=>{const b=document.createElement('button');b.textContent=v.name;b.lang=k;b.onclick=()=>{const s=$('lang');s.value=k;s.dispatchEvent(new Event('change'));reglages()};return b}));
 // comptes.js arrive après l'affichage : le bouton Compte apparaît alors
 window.AURACOMPTES?.charge?.then(()=>$('thc').hidden=!$('cpb'));
 // Toucher OK, une réponse ou le fond ne ferme pas le clavier : la case reste choisie
 $('play').addEventListener('mousedown',e=>{if(joue()&&e.target!==$('a'))e.preventDefault()});
 // iPhone, clavier fermé : en touchant la case, Safari décale la page avant d'ouvrir le clavier. On choisit la case nous-mêmes, sans décalage.
 if(CSS.supports('-webkit-touch-callout','none'))$('a').addEventListener('touchend',e=>{if(!joue()||vv.height<racine.clientHeight-90)return;e.preventDefault();$('a').blur();$('a').focus({preventScroll:true})});
 // Pendant une question, la page elle-même ne défile pas
 document.addEventListener('touchmove',e=>{if(joue()&&e.touches.length<2&&!e.target.closest?.('#got,#q[style*=max-height],#a,#devp'))e.preventDefault()},{passive:false});
 vv?.addEventListener('resize',place);vv?.addEventListener('scroll',place);addEventListener('resize',place);
 document.fonts.addEventListener('loadingdone',()=>{if(joue()){question();message()}})}

// Appelé par bureau.js à chaque changement d'écran ou de texte
// Le résultat fait partie de « Jouer » dans le menu
function menu(){const e=racine.dataset.e;for(const b of $('tn').children)if(b.dataset.v===(e!=='end'?e:BUREAU.revue()?'cal':'home'))b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')}
function vue({S,L,u,x,fmt,moy},t0){branche();const t=T[L],e=racine.dataset.e;menu();$('bdt').textContent=u.how;$('bdx').textContent=x.close;
 [t0.jouer,x.lb,'Avatar',x.cal].forEach((n,i)=>$('tn').children[i].lastChild.textContent=n);
 if(e!=='skin'){choisi=null;ordre={}}
 if(e==='res'){$('rq').firstChild.textContent=t.q(S.i+1,S.qs.length);if(moy)$('avg').textContent=(moy[0]?u.avg:u.mine)+moy[1]+'.'+(moy[2]?' '+t0.plus.replace('#',()=>moy[2]):'')}
 if(e==='home'){pose=prise=tour='';$('thr').textContent=u.how;$('thc').textContent=t0.compte;$('thc').hidden=!$('cpb');$('tho').setAttribute('aria-label',t.reg);
  const g=$('gn'),p=$('bcp');p.classList.toggle('gain',!g.hidden);p.textContent=g.hidden?t.phrase:g.textContent;
  $('trt').textContent=t.reg;$('trl').textContent=u.lang;$('trs').textContent=t.son;$('trx').textContent=x.close;reglages()}
 if(e==='play'){$('tr').close();const n=S.day+'|'+S.i;if(n!==tour){tour=n;for(const k in plus){vues[k]=plus[k];delete plus[k]}}$('qn').textContent=t.q(S.i+1,S.qs.length);$('sc').textContent=fmt(S.score);$('bgt').textContent=t0.rep}}
// En quittant ce design : rien ne reste ouvert, et la petite blague retrouve sa place
function quitte(){if(!pret)return;$('tr').close();pose=prise=tour='';delete racine.dataset.z;$('vibe').hidden=false;$('play').classList.remove('serre');$('got').classList.remove('ligne');$('bcp').classList.remove('gain')}
return{vue,quitte,message,ajuste,rang,jours,boutique,onglet,objet,menu}})();
