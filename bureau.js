// Nouveau design sur ordinateur : choix du design, menu, textes et paliers de taille. Les styles sont dans bureau.css.
// Les règles, les scores et la sauvegarde restent dans game.js. Ici, on lit l'état du jeu et on l'affiche : rien n'est calculé ni enregistré.
const BUREAU=(()=>{
const voulu=new URLSearchParams(location.search).get('design');
const NOUVEAU=(['nouveau','ancien'].includes(voulu)?voulu:DESIGN)==='nouveau';
// Même limite que le lien vers bureau.css, dans index.html
const grand=matchMedia('(min-width:1024px) and (min-height:600px)');
// Écrans déjà faits dans le nouveau design. Les autres gardent l'ancien en attendant l'étape 2.
const FAITS=['home','play'];
let ecran='home';
const actif=()=>NOUVEAU&&grand.matches&&FAITS.includes(ecran),racine=document.documentElement;
const classe=()=>{const a=actif(),avant=racine.classList.contains('bureau');if(a!==avant)racine.classList.toggle('bureau',a);
 // Graisse 700 de la maquette : chargée seulement ici, pour ne rien changer dans l'ancien design
 if(a&&!document.getElementById('b700'))document.head.append(Object.assign(document.createElement('link'),{id:'b700',rel:'stylesheet',href:'https://fonts.googleapis.com/css2?family=Baloo+2:wght@700&display=swap'}));
 const p=document.getElementById('b700');if(p)p.media=a?'all':'not all';return a!==avant};
classe();
// 1 = un pixel de la maquette (1440 x 810). Même calcul que --u dans bureau.css.
const unite=()=>Math.min(innerWidth/1440,innerHeight/810);

const T={
fr:{jouer:'Jouer',revoir:'Revoir ma partie',phrase:'6 questions, 40 secondes chacune. Plus c\'est rare, plus ça paie.',aura:'aura totale',jours:n=>n+(n>1?' jours':' jour'),suite:'de suite',q:(i,n)=>`Question ${i} sur ${n}`,reste:['secondes','restantes'],rep:'Tes réponses',compte:'Compte'},
en:{jouer:'Play',revoir:'See my game',phrase:'6 questions, 40 seconds each. Rarer answers pay more.',aura:'total aura',jours:n=>n+(n===1?' day':' days'),suite:'in a row',q:(i,n)=>`Question ${i} of ${n}`,reste:['seconds','left'],rep:'Your answers',compte:'Account'},
es:{jouer:'Jugar',revoir:'Ver mi partida',phrase:'6 preguntas, 40 segundos cada una. Mientras más rara, más vale.',aura:'aura total',jours:n=>n+(n===1?' día':' días'),suite:'de racha',q:(i,n)=>`Pregunta ${i} de ${n}`,reste:['segundos','restantes'],rep:'Tus respuestas',compte:'Cuenta'},
pt:{jouer:'Jogar',revoir:'Ver minha partida',phrase:'6 perguntas, 40 segundos cada. Quanto mais rara, mais vale.',aura:'aura total',jours:n=>n+(n===1?' dia':' dias'),suite:'de sequência',q:(i,n)=>`Pergunta ${i} de ${n}`,reste:['segundos','restantes'],rep:'Suas respostas',compte:'Conta'}};
const $=i=>document.getElementById(i),el=(t,x,...e)=>{const n=document.createElement(t);if(x!=null)n.textContent=x;n.append(...e);return n};

// --- Paliers de taille : un texte trop long prend la taille suivante, d'un seul coup et avant l'affichage. Les tailles sont dans bureau.css (data-p).
const palier=(e,max,tient)=>{for(let i=0;i<=max;i++){e.dataset.p=i;if(tient())return}};
const large=e=>e.scrollWidth<=e.clientWidth+1,bas=e=>e.offsetTop+e.offsetHeight;
function ajuste(){if(!actif())return;const u=unite();
 if(ecran==='home'){
  const b=$('bday');palier(b,3,()=>large(b)&&b.scrollHeight<=b.clientHeight+1);
  // Le thème tient si la phrase, dessous, ne touche pas le bouton
  const t=$('bct');palier(t,4,()=>large(t)&&bas($('bcp'))+10*u<=b.offsetTop)}
 if(ecran==='play'){
  const q=$('q'),f=$('f'),fin=()=>['con','vibe'].map($).find(e=>!e.hidden&&e.textContent)||q;
  palier(q,6,()=>large(q)&&bas(fin())+18*u<=f.offsetTop&&bas(f)+73*u<=$('pg').clientHeight);message();liste()}}
// Message sous la réponse : la bulle, la réponse et parfois une précision (« Presque ! »), toujours au-dessus de la foule
function message(){const s=$('say'),[b,...x]=s.children;if(!b)return;const u=unite();
 palier(s,4,()=>{const h=(s.dataset.p<2?55:66)*u+1;return b.offsetHeight<=h&&b.offsetWidth<=s.clientWidth*.62&&x.reduce((t,e)=>t+e.offsetHeight,0)<=h})}
// La liste des réponses défile dans sa carte. Au clavier, on peut alors s'y arrêter.
function liste(){const g=$('got');palier(g,1,()=>g.scrollHeight<=g.clientHeight+1);if(g.scrollHeight>g.clientHeight+1){g.tabIndex=0;g.setAttribute('role','region');g.setAttribute('aria-labelledby','bgt')}else for(const a of['tabindex','role','aria-labelledby'])g.removeAttribute(a)}

// --- Fenêtre « Comment jouer » : elle emprunte les règles et les paliers de l'accueil, puis les remet à leur place
let emprunts=[];
const rends=()=>{for(const[e,p,s]of emprunts.reverse())p.insertBefore(e,s);emprunts=[]};
function regles(){for(const i of['rules','tiers','ai','aid']){const e=$(i);emprunts.push([e,e.parentNode,e.nextSibling]);$('bdr').append(e)}$('bd').showModal()}

// --- Branchements, une seule fois
let pret=false;
const cache=()=>{try{$('bl').hidePopover()}catch{}};
function branche(){if(pret)return;pret=true;
 // Le menu utilise les boutons de l'accueil : même action, même code
 for(const b of $('bm').querySelectorAll('[data-b]'))b.onclick=()=>$(b.dataset.b).click();
 $('bmc').onclick=()=>$('cpb').click();$('bmr').onclick=regles;
 const d=$('bd');$('bdx').onclick=()=>d.close();d.onclick=e=>{if(e.target===d)d.close()};d.addEventListener('close',rends);
 $('bl').append(...Object.entries(LANGS).map(([k,v])=>{const b=el('button',v.name);b.lang=k;b.onclick=()=>{cache();const s=$('lang');s.value=k;s.dispatchEvent(new Event('change'))};return b}));
 // Navigateur sans petit menu (Safari 16 et avant) : le bouton passe à la langue suivante
 if(!$('bl').showPopover)$('bml').onclick=()=>{const b=[...$('bl').children],i=b.findIndex(x=>x.getAttribute('aria-current')==='true');b[(i+1)%b.length].click()};
 new MutationObserver(()=>{if(actif()&&ecran==='play')message()}).observe($('say'),{childList:true});
 addEventListener('resize',ajuste);document.fonts.ready.then(ajuste);document.fonts.addEventListener('loadingdone',ajuste)}

// Appelés par show(), dans game.js, à chaque changement d'écran ou de texte. va : avant de remplir l'écran, vrai si on passe d'un design à l'autre. vue : après.
const va=v=>{ecran=v;return classe()};
function vue({S,sv,L,u,x,fmt,quand,maj,jour,fini,theme,attend,panne}){
 if(!actif()){if(pret){$('bd').close();cache()}return}
 branche();const t=T[L];
 $('bm').hidden=ecran!=='home';
 if(ecran==='home'){
  [...$('bm').children].forEach((b,i)=>b.textContent=[x.lb,x.av,x.cal,u.how,t.compte,L.toUpperCase()][i]);
  $('bmc').hidden=!$('cpb');$('bml').setAttribute('aria-label',L.toUpperCase()+', '+u.lang+' : '+u.name);
  for(const b of $('bl').children)b.setAttribute('aria-current',b.lang===L);
  $('bdt').textContent=u.how;$('bdx').textContent=x.close;
  // Série : 0 quand elle est perdue, comme dans l'ancien accueil qui la cache
  const serie=sv.sd>=jour-1&&sv.streak||0;
  $('bs').replaceChildren(...[[fmt(sv.tot),t.aura],[t.jours(serie),t.suite],[fmt(sv.pc),x.coins]].map(([n,m])=>el('div',null,el('dt',m),el('dd',n))));
  const date=maj(quand(jour,{weekday:'long'}));$('bcd').textContent=L==='fr'?date.replace(/ 1 /,' 1er '):date;
  $('bct').textContent=fini&&fini.l===L&&fini.th||theme(jour);$('bcp').textContent=t.phrase;
  if(!attend&&!panne)$('bday').textContent=fini?t.revoir:t.jouer}
 if(ecran==='play'){$('qn').textContent=t.q(S.i+1,S.qs.length);$('bsx').replaceChildren(t.reste[0],el('br'),t.reste[1]);$('bgt').textContent=t.rep}
 ajuste()}

return{va,vue,
 // f : redessine l'écran quand la fenêtre passe d'un design à l'autre. Rien n'est remis à zéro : ni le temps, ni le texte tapé, ni les réponses.
 change:f=>grand.addEventListener('change',()=>{if(NOUVEAU)f()}),
 // Ces valeurs ne changent rien dans l'ancien design
 echelle:()=>actif()?unite():1,jauge:()=>actif()?102:78,pied:()=>actif()?3*unite():-6,
 // Hauteur des sauts de la foule : pareille jusqu'à 40, puis freinée, pour ne jamais monter jusqu'au contenu
 saut:a=>actif()&&a>40?40+(a-40)*.17:a,
 // Hauteur d'où tombent les lunettes : dans le nouveau design, juste sous le contenu
 chute:()=>actif()?136:12,
 // Points d'une étiquette : en plus gras dans le nouveau design. Dans l'ancien, un seul texte, comme avant.
 points:(nom,p)=>actif()?[nom,el('bdi',p)]:[nom+p],
 // La police du jeu n'a pas l'espace fine des milliers : on prend l'espace insécable, comme dans la maquette
 nombre:x=>actif()?x.replace(/\u202f/g,'\u00a0'):x}})();
