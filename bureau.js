// Nouveau design : choix du design, menu, textes et paliers de taille. Les styles sont dans bureau.css (ordinateur) et telephone.css (téléphone, tablette et petite fenêtre).
// Ce qui ne sert qu'au téléphone est dans telephone.js : menu du bas, réglages, clavier, noms des objets et petites différences des autres écrans.
// Les règles, les scores et la sauvegarde restent dans game.js. Ici, on lit l'état du jeu et on l'affiche : rien n'est calculé ni enregistré.
const BUREAU=(()=>{
// ?design=nouveau ou ?design=ancien vaut pour tout l'onglet : au retour de Google, l'adresse n'a plus ce paramètre. Fermer l'onglet l'oublie.
const voulu=()=>{const ok=x=>['nouveau','ancien'].includes(x)?x:'',v=ok(new URLSearchParams(location.search).get('design'));
 try{if(v)sessionStorage.setItem('maxaura-design',v);return v||ok(sessionStorage.getItem('maxaura-design'))}catch{return v}};
const NOUVEAU=(voulu()||DESIGN)==='nouveau';
// Même limite que le lien vers bureau.css, dans index.html. Une tablette couchée est assez large, mais elle se commande au doigt et son clavier cacherait la case : elle prend le design téléphone.
const grand=matchMedia('(min-width:1024px) and (min-height:600px)'),doigt=matchMedia('(pointer:coarse)'),ordi=()=>grand.matches&&!doigt.matches;
// Un objet à part pour être prévenu : Chrome peut oublier de prévenir celui dont le code lit souvent « matches »
const previent=f=>{for(const q of[grand,doigt])matchMedia(q.media).addEventListener('change',f)};
let ecran='home';
const racine=document.documentElement,PAGE=racine.classList.contains('page');
// actif : nouveau design sur ordinateur. tel : nouveau design sur téléphone et tablette. neuf : l'un des deux.
const actif=()=>NOUVEAU&&ordi(),tel=()=>NOUVEAU&&!ordi(),neuf=()=>NOUVEAU;
const vue0=document.querySelector('meta[name=viewport]'),vueA=vue0?.content;
const classe=()=>{const a=neuf(),nom=actif()?'bureau':tel()?'telephone':'',avant=['bureau','telephone'].find(x=>racine.classList.contains(x))||'';if(nom!==avant){if(avant)racine.classList.remove(avant);if(nom)racine.classList.add(nom);
  // Bas des iPhone : la page va jusqu'au bord, et telephone.css laisse la place de la barre (safe-area)
  if(vue0)vue0.content=vueA+(nom==='telephone'?',viewport-fit=cover,interactive-widget=resizes-visual':'')}
 // Graisse 700 de la maquette : chargée seulement ici, pour ne rien changer dans l'ancien design
 if(a&&!document.getElementById('b700'))document.head.append(Object.assign(document.createElement('link'),{id:'b700',rel:'stylesheet',href:'https://fonts.googleapis.com/css2?family=Baloo+2:wght@700&display=swap'}));
 const p=document.getElementById('b700');if(p)p.media=a?'all':'not all';return nom!==avant};
classe();
if(PAGE)previent(classe);
// 1 = un pixel de la maquette : 1440 x 810 sur ordinateur, 390 x 720 sur téléphone. Même calcul que --u dans bureau.css et telephone.css.
const unite=()=>tel()?innerWidth<=480?innerWidth/390:Math.min(innerWidth/390,Math.max(1,racine.clientHeight/720)):Math.min(innerWidth/1440,innerHeight/810);
const vif=()=>Math.min(1,.17+.83*Math.max(0,(unite()-.72)/.28));

const T={
fr:{jouer:'Jouer',revoir:'Revoir ma partie',phrase:'6 questions, 40 secondes chacune. Plus c\'est rare, plus ça paie.',aura:'aura totale',jours:n=>n+(n>1?' jours':' jour'),suite:'de suite',q:(i,n)=>`Question ${i} sur ${n}`,reste:['secondes','restantes'],rep:'Tes réponses',compte:'Compte',
 trouve:n=>n+(n>1?' réponses trouvées':' réponse trouvée'),moy:['Tu en trouves # en moyenne sur ce thème.','Les joueurs en trouvent # en moyenne.'],plus:'La plus donnée : #.',tes:n=>`Tes ${n} questions`,neuf:'Nouveau record.',record:'Record : #.',serie:n=>`Série de ${n} jour${n>1?'s':''}.`,sauve:'Sauvegarder ma série',acheter:'Acheter, # jetons',atoi:'À toi',porte:'Porté',pas:'Pas joué',avenir:'À venir',ajouer:'À jouer',rev:'Revoir',cette:'Cette semaine',retour:'Retour au calendrier',rate:'Impossible de charger cette partie. Vérifie ta connexion.',encore:'Réessayer',perdue:'Cette partie n\'est plus disponible.'},
en:{jouer:'Play',revoir:'See my game',phrase:'6 questions, 40 seconds each. Rarer answers pay more.',aura:'total aura',jours:n=>n+(n===1?' day':' days'),suite:'in a row',q:(i,n)=>`Question ${i} of ${n}`,reste:['seconds','left'],rep:'Your answers',compte:'Account',
 trouve:n=>n+(n===1?' answer found':' answers found'),moy:['You find # on average for this topic.','Players find # on average.'],plus:'Most given: #.',tes:n=>`Your ${n} questions`,neuf:'New record.',record:'Best: #.',serie:n=>`${n}-day streak.`,sauve:'Save my streak',acheter:'Buy, # tokens',atoi:'Yours',porte:'Wearing',pas:'Not played',avenir:'Coming up',ajouer:'Ready to play',rev:'Review',cette:'This week',retour:'Back to calendar',rate:'Couldn\'t load this game. Check your connection.',encore:'Try again',perdue:'This game is no longer available.'},
es:{jouer:'Jugar',revoir:'Ver mi partida',phrase:'6 preguntas, 40 segundos cada una. Mientras más rara, más vale.',aura:'aura total',jours:n=>n+(n===1?' día':' días'),suite:'de racha',q:(i,n)=>`Pregunta ${i} de ${n}`,reste:['segundos','restantes'],rep:'Tus respuestas',compte:'Cuenta',
 trouve:n=>n+(n===1?' respuesta encontrada':' respuestas encontradas'),moy:['Encuentras # en promedio en este tema.','Los jugadores encuentran # en promedio.'],plus:'La más dada: #.',tes:n=>`Tus ${n} preguntas`,neuf:'Nuevo récord.',record:'Récord: #.',serie:n=>`Racha de ${n} día${n===1?'':'s'}.`,sauve:'Guardar mi racha',acheter:'Comprar, # fichas',atoi:'Tuyo',porte:'Puesto',pas:'No jugada',avenir:'Pronto',ajouer:'Por jugar',rev:'Ver',cette:'Esta semana',retour:'Volver al calendario',rate:'No se pudo cargar esta partida. Revisa tu conexión.',encore:'Reintentar',perdue:'Esta partida ya no está disponible.'},
pt:{jouer:'Jogar',revoir:'Ver minha partida',phrase:'6 perguntas, 40 segundos cada. Quanto mais rara, mais vale.',aura:'aura total',jours:n=>n+(n===1?' dia':' dias'),suite:'de sequência',q:(i,n)=>`Pergunta ${i} de ${n}`,reste:['segundos','restantes'],rep:'Suas respostas',compte:'Conta',
 trouve:n=>n+(n===1?' resposta encontrada':' respostas encontradas'),moy:['Você encontra # em média neste tema.','Os jogadores encontram # em média.'],plus:'A mais dada: #.',tes:n=>`Suas ${n} perguntas`,neuf:'Novo recorde.',record:'Recorde: #.',serie:n=>`Sequência de ${n} dia${n===1?'':'s'}.`,sauve:'Salvar minha sequência',acheter:'Comprar, # fichas',atoi:'Seu',porte:'Em uso',pas:'Não jogada',avenir:'Em breve',ajouer:'Para jogar',rev:'Ver',cette:'Esta semana',retour:'Voltar ao calendário',rate:'Não deu para carregar esta partida. Confira sua conexão.',encore:'Tentar de novo',perdue:'Esta partida não está mais disponível.'}};
// En français, le premier jour du mois s'écrit « 1er »
const un=(s,L)=>L==='fr'?s.replace(/(^|\D)1 (?=\D)/g,'$11er '):s;
const $=i=>document.getElementById(i),el=(t,x,...e)=>{const n=document.createElement(t);if(x!=null)n.textContent=x;n.append(...e);return n};

// --- Paliers de taille : un texte trop long prend la taille suivante, d'un seul coup et avant l'affichage. Les tailles sont dans bureau.css (data-p).
const palier=(e,max,tient)=>{for(let i=0;i<=max;i++){e.dataset.p=i;if(tient())return}};
const large=e=>e.scrollWidth<=e.clientWidth+1,bas=e=>e.offsetTop+e.offsetHeight;
function ajuste(){if(!neuf())return;const u=unite();
 if(ecran==='home'){
  const b=$('bday');palier(b,tel()?4:3,()=>large(b)&&b.scrollHeight<=b.clientHeight+1);
  // Le thème tient si la phrase, dessous, ne touche pas le bouton
  const t=$('bct'),c=$('bc');if(tel())c.style.flexBasis='0px';
  palier(t,4,()=>large(t)&&(tel()?bas($('pvt'))-3*u<=c.clientHeight:bas($('bcp'))+10*u<=b.offsetTop));c.style.flexBasis=''}
 if(tel()){TELEPHONE.ajuste(calS?'cal':ecran);return}
 if(ecran==='play'){
  const q=$('q'),f=$('f'),fin=()=>['con','vibe'].map($).find(e=>!e.hidden&&e.textContent)||q;
  palier(q,6,()=>large(q)&&bas(fin())+18*u<=f.offsetTop&&bas(f)+73*u<=$('pg').clientHeight);message();liste()}
 ligne(...(calS?['bcat','bca1','bca2']:{res:['rt','next'],end:['ea','em','el1','el2','part','ebs'],skin:['skbuy']}[ecran]||[]).map($));
 if(calS)ligne(...$('bcaj').querySelectorAll('.th,.sc'));
 else if(ecran==='res'){const c=$('rd'),l=$('rdt');palier(c,2,()=>l.scrollHeight<=l.clientHeight+1);defile(l,'rdq')}
 else if(ecran==='end'){const l=$('edl');if(!l.querySelector('details[open]'))palier($('ed'),1,()=>l.scrollHeight<=l.clientHeight+1);defile(l,'edt')}
 else if(ecran==='rank'){defile($('rks'),'lbt');ligne(...$('bp').querySelectorAll('.nom'))}}
// Une ligne : la plus grande taille qui tient en largeur
const ligne=(...l)=>{for(const e of l)if(e&&e.getClientRects().length)palier(e,3,()=>large(e))};
// Une zone qui défile peut être atteinte au clavier
const defile=(g,titre)=>{if(g.scrollHeight>g.clientHeight+1){g.tabIndex=0;g.setAttribute('role','region');g.setAttribute('aria-labelledby',titre)}else for(const a of['tabindex','role','aria-labelledby'])g.removeAttribute(a)};
// Message sous la réponse : la bulle, la réponse et parfois une précision (« Presque ! »), toujours au-dessus de la foule
function message(){const s=$('say'),[b,...x]=s.children;if(!b)return;const u=unite();
 palier(s,4,()=>{const h=(s.dataset.p<2?55:66)*u+1;return b.offsetHeight<=h&&b.offsetWidth<=s.clientWidth*.62&&x.reduce((t,e)=>t+e.offsetHeight,0)<=h})}
// La liste des réponses défile dans sa carte. Au clavier, on peut alors s'y arrêter.
function liste(){const g=$('got');palier(g,1,()=>g.scrollHeight<=g.clientHeight+1);defile(g,'bgt')}

// --- Fenêtre « Comment jouer » : elle emprunte les règles et les paliers de l'accueil, puis les remet à leur place
let emprunts=[];
const rends=()=>{for(const[e,p,s]of emprunts.reverse())p.insertBefore(e,s);emprunts=[]};
function regles(){for(const i of['rules','tiers','ai','aid']){const e=$(i);emprunts.push([e,e.parentNode,e.nextSibling]);$('bdr').append(e)}$('bd').showModal();if(tel())$('bd').scrollTop=0}

// --- Après la question, et résultat. Les réponses les plus rares d'abord.
const court=q=>{const s=q.replace(/^(Nomme|Name|Nombra a|Nombra|Diga) /,'');return s[0].toUpperCase()+s.slice(1)};
// Question et lettre imposée. Un guillemet reste collé à sa lettre.
const lis=(c,k,l)=>c.lis(k,l).map(s=>s.replace(/« /g,'«\u00a0').replace(/ »/g,'\u00a0»'));
const etiqs=(h,c,u)=>[...h.got].sort((a,b)=>b.p-a.p).map(g=>c.etiq('span',g,u));
function apres(c,t){const{S,u,fmt}=c,h=S.hist[S.i],[q,con]=lis(c,S.qs[S.i]),[a,b]=$('rq').children;
 a.textContent=t.q(S.i+1,S.qs.length);b.textContent=$('sc').textContent=fmt(S.score)+' aura';
 $('rt').textContent='+'+fmt(h.gain);if(h.got.length)$('rp').textContent=t.trouve(h.got.length);
 if(c.moy){const[tous,n,top]=c.moy;$('avg').textContent=t.moy[+tous].replace('#',()=>n)+(top?' '+t.plus.replace('#',()=>top):'')}
 $('rdq').textContent=q+(con?' · '+con:'');$('rdt').replaceChildren(...etiqs(h,c,u));
 $('rdx').hidden=!h.ex.length;$('rdx').children[0].textContent=u.also.replace(/\s*:\s*$/,'');$('rdx').children[1].textContent=h.ex.join(', ')}
let vuFin='';
function fin(c,t){const{S,sv,L,u,x,fmt}=c,aura2=()=>{if(tel()&&!c.ancienne)$('edo').textContent=x.tot+fmt(sv.tot)},pl=S.l||L,lu=LANGS[pl],rec=sv.b[pl]||0;
 // Partie revue depuis le calendrier : sa date et son thème. Un jour passé ne montre ni record, ni série, ni place, ni aura totale : ce sont les chiffres d'aujourd'hui.
 const vieille=c.ancienne;
 $('et').textContent=S.revue!=null?un(c.maj(c.quand(S.day,{weekday:'long'})),L)+(S.th?' · '+S.th:''):S.day!=null?u.day+(S.th?', '+S.th:''):u.free;$('ea').textContent=fmt(S.score);
 $('el1').textContent=vieille?'':['rb'in S&&rec===S.score?t.neuf:rec?t.record.replace('#',fmt(rec)):'',S.day!=null&&sv.streak?t.serie(sv.streak):''].filter(Boolean).join(' ');
 if(S.day==null||vieille)$('el2').textContent='';
 sauve();$('edt').textContent=t.tes(S.hist.length);$('eda').textContent=vieille?'':x.tot+fmt(sv.tot);
 // La liste n'est refaite que si elle change : une question ouverte reste ouverte
 const k=JSON.stringify([L,pl,S.day,S.hist,S.no,$('dbl').hidden,tel(),vieille]);if(k===vuFin&&$('edl').children.length){aura2();return}vuFin=k;
 const ol=el('ol');ol.lang=pl;ol.append(...S.hist.map((h,i)=>{const[q,con]=lis(c,S.qs[i],pl),d=el('details'),s=el('summary'),g=el('span'),n=el('span'),r=el('div');
  n.className='car';n.setAttribute('role','img');n.setAttribute('aria-label',T[pl].trouve(h.got.length));n.append(...[...h.got].sort((a,b)=>a.t-b.t).map(y=>{const e=el('i');e.className='c'+y.t;return e}));
  g.append(el('span',court(q)+(con?' · '+con:'')),n);s.append(g,el('b','+'+fmt(h.gain)));r.className='edr';r.append(...etiqs(h,c,lu));d.append(s,r);if(h.ex?.length)d.append(el('p',lu.also+h.ex.join(', ')+'.'));
  d.addEventListener('toggle',()=>defile($('edl'),'edt'));return el('li',null,d)}));
 const note=(i,c)=>{if($(i).hidden)return'';const p=el('p',$(i).textContent);p.className=c;return p};
 // Téléphone : ta place, la prochaine partie et l'aura totale sont en bas de la liste
 $('edl').replaceChildren(...tel()?[ol,...(vieille?[]:['edp','edo']).map(i=>Object.assign(el('p'),{id:i})),note('dbl','avis'),note('miss','miss')]:[note('dbl','avis'),ol,note('miss','miss')]);aura2()}
// Sans compte, le deuxième bouton du résultat propose de sauvegarder la série. cpe : l'invitation de comptes.js, cachée quand un compte est connecté.
const sansCompte=()=>!!$('cpe')&&!$('cpe').hidden;
// Téléphone : ce bouton est là seulement sans compte. Le classement est déjà dans le menu du bas.
// Partie revue depuis le calendrier : ce bouton y ramène.
const revue=()=>C?.S.revue!=null;
function sauve(){if(neuf()&&C&&ecran==='end'){const b=$('ebs');if(revue()){b.textContent=T[C.L].retour;b.hidden=false;ligne(b);return}b.textContent=sansCompte()?T[C.L].sauve:C.x.lb;b.hidden=tel()&&!sansCompte();ligne(b)}}

// Un avatar dessiné. bras : 0 = baissés, 1 = levés.
function dessin(look,k,bras){const c=avCanvas(look,100*k,125*k,k),g=c.getContext('2d');if(bras){g.clearRect(0,0,100*k,125*k);drawAv(g,50*k,125*k,k,look,{arm:bras})}return c}

// --- Classement : les trois premières lignes de la liste montent sur le podium. À égalité, même marche.
function rang(top,x,prov){if(!neuf())return;const l=[...$('lbl').children];
 for(const c of $('lbl').querySelectorAll('.coin'))c.textContent+=' '+x.coins;
 $('brd').textContent=$('lbd').hidden?'':un($('lbd').textContent,C.L);$('brh').hidden=$('lbh').hidden;$('brh').textContent=$('lbh').textContent;
 $('brm').replaceChildren(...[...$('lbm').childNodes].map(n=>n.cloneNode(true)));
 $('bp').style.setProperty('--dv',$('lbl').style.getPropertyValue('--dv'));
 $('bp').replaceChildren(...[0,1,2].map(i=>{const t=top[i],s=t&&l[i],r=Math.min(3,t?.[3]??i+1),li=el('li'),d=el('div');li.dataset.r=r;li.className=s?.classList.contains('me')?'moi':'';
  d.append(el('b',s?s.children[0].textContent:i+1));if(s){const n=s.children[2].cloneNode(true),c=s.querySelector('.coin');n.className='nom';const p=el('b',s.children[3].textContent);p.className='pts';d.append(n,p);if(c)d.append(el('span',c.textContent));
   const k=(tel()?[.8,.68,.62]:[1.66,1.32,1.2])[r-1]*unite();li.append(dessin(t[1],k,(tel()?[1.1,.7,.6]:[1.25,.95,.8])[r-1]))}else li.setAttribute('aria-hidden',true);
  li.append(d);return li}));if(tel())TELEPHONE.rang(prov)}

// --- Avatar : une catégorie à la fois. Jaune : ce que montre le grand avatar.
let choix=2,B=null;
const onglets=()=>[...$('bk').children].sort((a,b)=>a.dataset.c-b.dataset.c);
function boutique(b){B=b;if(!neuf())return;const t=T[b.L],k=[...b.x.cat,b.x.out];$('skj').textContent=b.fmt(b.pc);
 if($('bk').children.length!==6)$('bk').replaceChildren(...k.map((_,i)=>{const e=el('button');e.dataset.c=i;e.onclick=()=>{choix=i;marque();if(tel())TELEPHONE.onglet(e)};return e}));
 onglets().forEach((e,i)=>e.textContent=k[i]);
 [...$('skc').children].forEach((f,c)=>[...f.querySelectorAll('button')].forEach((e,i)=>{e.dataset.i=i;const s=e.querySelector('small');if(s){if(actif())s.textContent+=' aura'}else if(!e.querySelector('.coin'))e.append(el('small',b.porte[c]===i?t.porte:t.atoi))}));
 if(tel())TELEPHONE.boutique(b,onglets());else $('bk').append(...onglets());
 marque()}
function marque(){if(!B||!neuf())return;const v=B.essai();$('skc').dataset.c=choix;
 onglets().forEach((e,i)=>e.setAttribute('aria-pressed',i===choix));
 [...$('skc').children].forEach((f,c)=>{for(const e of f.querySelectorAll('button'))e.classList.toggle('vu',v[c]===+e.dataset.i)});if(tel())TELEPHONE.objet(choix,B);ligne($('skbuy'))}

// --- Calendrier : un écran entier, posé par-dessus l'écran en cours. calS : la partie ou l'écran ouvert dessous. Il se ferme quand on va ailleurs.
let calS=null,J=null;
// Semaine en cours et semaines passées, jamais les suivantes. « Cette semaine » est là seulement dans une semaine passée.
const cal=j=>{J=j;if(calS){jours();ajuste()}};
function jours(){const t=T[J.L],{echec:k}=J,f=document.activeElement,j=f?.closest('#bcaj')&&f.dataset.j,sur=f?.parentNode===$('bcah')||f===$('bcar');
 $('bca2').textContent=t.cette;$('bca2').hidden=!J.recul;
 $('bcae').hidden=!k;$('bcam').textContent=!k?'':k.perdue?t.perdue:t.rate;$('bcar').textContent=t.encore;$('bcar').hidden=!k||k.perdue;
 if(tel())TELEPHONE.jours(J,t,boutonRevoir);else joursOrdi(t);
 // Au clavier, on reste au même endroit quand la liste est refaite, et on ne reste jamais sur un bouton devenu inactif ou caché
 if(j)vise(j);else if(sur&&(f.hidden||f.disabled||f===$('bcar')&&!k))[$('bca1'),$('bca2')].find(b=>!b.hidden&&!b.disabled)?.focus({preventScroll:true})}
const vise=(j,o={preventScroll:true})=>$('bcaj').querySelector(`[data-j="${j}"]`)?.focus(o);
// Un jour fini : le petit bouton « Revoir » couvre toute la carte (bureau.css et telephone.css)
function boutonRevoir(D){const{L,maj,quand,fmt,score,theme,charge}=J,t=T[L],s=score(D),b=el('button',charge===D?'...':t.rev);b.className='rev';b.dataset.j=D;if(charge===D)b.setAttribute('aria-busy',true);
 b.setAttribute('aria-label',[t.rev,un(maj(quand(D,{weekday:'long'})),L),theme(D),s!=null?fmt(s)+' aura':''].filter(Boolean).join(', '));b.onclick=()=>J.ouvre(D);return b}
function joursOrdi(t){const{D0,d,L,x,quand,maj,fmt,score,peut,theme}=J;$('bca1').removeAttribute('aria-label');
 $('bcat').textContent=un($('cals').textContent,L);$('bca1').textContent=x.avant;$('bca1').disabled=$('calp').disabled;
 $('bcaj').replaceChildren(...[0,1,2,3,4,5,6].map(i=>{const D=D0+i,li=el('li'),now=D===d,s=score(D),r=peut(D),b=el('b',quand(D,{month:undefined})),h=el('span',theme(D)),p=el('p');h.className='th';b.className='num';
  li.className=now?'now':D>d?'plus':'';if(now)li.setAttribute('aria-current','date');
  if(s!=null){const n=el('b',fmt(s));n.className='sc';p.append(n,el('span','aura'))}else if(!r)p.textContent=now?t.ajouer:D<d?t.pas:t.avenir;
  li.append(el('span',now?x.today:maj(quand(D,{weekday:'long',day:undefined,month:undefined})).replace('-feira','')),b,h,p);if(now)li.append(dessin(J.av,(r?1.05:1.3)*unite()));if(r)li.append(boutonRevoir(D));return li}))}
// j : le jour qu'on vient de revoir, pour y revenir au clavier
function calendrier(j){if(!neuf()||!C)return false;calS=C.S;jours();pose();if(tel())TELEPHONE.menu();ajuste();if(j!=null)vise(j,{});return true}
// Revenir à l'accueil : le calendrier se ferme, et les autres écrans ont déjà un bouton pour ça
function maison(){if(calS){calS=null;if(ecran==='home'){pose();ajuste();return}}$({end:'again',rank:'lbb',skin:'skb'}[ecran])?.click()}

// --- Menu : sur tous les écrans, sauf pendant et juste après une question
function pose(){const e=calS?'cal':ecran,ou=e==='end'&&revue()?'cal':e;racine.dataset.e=e;$('bcal').hidden=!calS;$('bm').hidden=e==='play'||e==='res';$('bmo').hidden=e==='home';
 for(const b of $('bm').querySelectorAll('[data-v]'))if(b.dataset.v===ou)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')}
function menu({L,u,x}){const t=T[L];[...$('bm').children].slice(1).forEach((b,i)=>b.textContent=[x.lb,x.av,x.cal,u.how,t.compte,L.toUpperCase()][i]);$('bmo').setAttribute('aria-label','Bouncy Buddy, '+x.back);
 $('bmc').hidden=!$('cpb');$('bml').setAttribute('aria-label',L.toUpperCase()+', '+u.lang+' : '+u.name);
 for(const b of $('bl').children)b.setAttribute('aria-current',b.lang===L);
 $('bdt').textContent=u.how;$('bdx').textContent=x.close}

// --- Branchements, une seule fois
let pret=false,C=null,taille=0;
const cache=()=>{try{$('bl').hidePopover()}catch{}};
function branche(){if(pret)return;pret=true;
 // Le menu utilise les boutons de l'accueil : même action, même code
 for(const b of $('bm').querySelectorAll('[data-b]'))b.onclick=()=>$(b.dataset.b).click();
 $('bmc').onclick=()=>$('cpb').click();$('bmr').onclick=regles;
 $('bmo').onclick=()=>{maison();$('bday').focus()};
 $('ebs').onclick=()=>revue()?C.retour():sansCompte()?window.AURACOMPTES.ouvre():$('elb').click();$('brh').onclick=()=>$('lbh').click();
 $('bca1').onclick=()=>$('calp').click();$('bca2').onclick=()=>J.cette();$('bcar').onclick=()=>J.ouvre(J.echec.d);$('skc').addEventListener('click',marque);
 addEventListener('keydown',e=>{if(e.key==='Escape'&&neuf()&&ecran==='end'&&!$('parm').hidden&&!document.querySelector('dialog[open]')){$('part').click();$('part').focus()}});
 // comptes.js arrive après l'affichage : le bouton Compte et l'invitation à sauvegarder apparaissent alors
 window.AURACOMPTES?.charge?.then(()=>{$('bmc').hidden=!$('cpb');sauve();if($('cpe'))new MutationObserver(sauve).observe($('cpe'),{attributes:true,attributeFilter:['hidden']})});
 const d=$('bd');$('bdx').onclick=()=>d.close();d.onclick=e=>{if(e.target===d)d.close()};d.addEventListener('close',rends);
 $('bl').append(...Object.entries(LANGS).map(([k,v])=>{const b=el('button',v.name);b.lang=k;b.onclick=()=>{cache();const s=$('lang');s.value=k;s.dispatchEvent(new Event('change'))};return b}));
 // Navigateur sans petit menu (Safari 16 et avant) : le bouton passe à la langue suivante
 if(!$('bl').showPopover)$('bml').onclick=()=>{const b=[...$('bl').children],i=b.findIndex(x=>x.getAttribute('aria-current')==='true');b[(i+1)%b.length].click()};
 new MutationObserver(()=>{if(ecran!=='play')return;if(actif())message();else if(tel())TELEPHONE.message()}).observe($('say'),{childList:true});
 addEventListener('resize',ajuste);document.fonts.ready.then(ajuste);document.fonts.addEventListener('loadingdone',ajuste)}

// Appelés par show(), dans game.js, à chaque changement d'écran ou de texte. va : avant de remplir l'écran, vrai si on passe d'un design à l'autre. vue : après.
const va=v=>{ecran=v;return classe()};
// L'accueil, le même sur ordinateur et sur téléphone
function accueil({sv,L,x,fmt,quand,maj,jour,fini,theme,attend,panne},t){
 // Série : 0 quand elle est perdue, comme dans l'ancien accueil qui la cache
 const serie=sv.sd>=jour-1&&sv.streak||0;
 $('bs').replaceChildren(...[[fmt(sv.tot),t.aura],[t.jours(serie),t.suite],[fmt(sv.pc),x.coins]].map(([n,m])=>el('div',null,el('dt',m),el('dd',n))));
 $('bcd').textContent=un(maj(quand(jour,{weekday:'long'})),L);
 $('bct').textContent=fini&&fini.l===L&&fini.th||theme(jour);$('bcp').textContent=t.phrase;
 if(!attend&&!panne)$('bday').textContent=fini?t.revoir:t.jouer}
function vue(c){const{S,L}=C=c;
 if(!neuf()){calS=null;delete racine.dataset.e;if(pret){$('bd').close();cache()}TELEPHONE.quitte();return}
 branche();const t=T[L];taille=unite();
 if(tel())cache();else TELEPHONE.quitte();
 if($('cald').open){$('cald').close();calS=S}else if(calS&&calS!==S)calS=null;
 if(calS)c.showCal();menu(c);pose();
 if(ecran==='res')apres(c,t);if(ecran==='end')fin(c,t);
 if(ecran==='home')accueil(c,t);
 if(tel()){TELEPHONE.vue(c,t);ajuste();return}
 if(ecran==='play'){$('qn').textContent=t.q(S.i+1,S.qs.length);$('bsx').replaceChildren(t.reste[0],el('br'),t.reste[1]);$('bgt').textContent=t.rep}
 ajuste()}

return{va,vue,actif,tel,neuf,unite,palier,large,regles,defile,ligne,maison,un,dessin,
 // Téléphone : un joueur qui a déjà joué garde le message des jetons gagnés hier pendant toute sa visite
 garde:deja=>tel()&&!!deja,
 // La jauge montre l'article essayé, seulement sur l'écran « Mon avatar »
 essai:()=>actif()&&ecran==='skin'&&!calS,
 cal,calendrier,ouvert:()=>!!calS,revue,rang,boutique,
 // Temps avant la prochaine partie, en millisecondes
 reste:k=>{if(!neuf()||!C||ecran!=='end'||C.ancienne)return;const s=[C.place&&C.place+'.',C.u.nx+Math.floor(k/36e5)+':'+String(Math.floor(k/6e4)%60).padStart(2,'0')+'.'].filter(Boolean).join(' '),e=$(tel()?'edp':'el2');if(e&&e.textContent!==s){e.textContent=s;if(actif())ligne(e)}},
 achat:(t,L)=>actif()?T[L].acheter:tel()?T[L].acheter.replace(', ','\n'):t,
 // Avatar d'une liste, et grand avatar : tailles de l'ancien design, puis échelle du dessin dans le nouveau
 av:(l,w,h,k,n)=>{const e=(tel()?n>.5?.6:.32:n)*unite();return neuf()?avCanvas(l,100*e,125*e,e):avCanvas(l,w,h,k)},
 grand:()=>{const e=(tel()?1.86:3.06)*unite();return neuf()?[100*e,125*e,e]:[170,200,1.45]},
 // f : redessine l'écran quand la fenêtre passe d'un design à l'autre. Rien n'est remis à zéro : ni le temps, ni le texte tapé, ni les réponses.
 // Les avatars dessinés sont aussi refaits quand la fenêtre change de taille.
 change:f=>{previent(()=>{if(NOUVEAU)f()});let m=0;addEventListener('resize',()=>{clearTimeout(m);m=setTimeout(()=>{if(neuf()&&unite()!==taille&&(calS||ecran==='rank'||ecran==='skin'))f()},150)})},
 // Ces valeurs ne changent rien dans l'ancien design
 echelle:()=>actif()?unite():tel()?.5653*unite():1,jauge:()=>actif()?102:tel()?100:78,pied:()=>actif()?3*unite():tel()?2*unite():-6,
 // Premier bonhomme à gauche de l'écran : la même foule que dans la maquette du téléphone
 decale:()=>tel()?212:0,
 // Sauts de la foule : entiers à partir de 1440 x 810, freinés petit à petit dans une fenêtre plus petite
 saut:a=>actif()&&a>40?40+(a-40)*vif():a,
 // Hauteur d'où tombent les lunettes : plus basse dans une petite fenêtre
 chute:()=>actif()?172+124*(1-vif())/.83:12,
 // Hauteur de la zone où la foule est dessinée. Même valeur dans bureau.css (#crowd). Plus haute que l'ancienne : les têtes ne sont plus coupées.
 foule:()=>actif()?480:320,
 // Points d'une étiquette : en plus gras dans le nouveau design. Dans l'ancien, un seul texte, comme avant.
 points:(nom,p)=>neuf()?[nom,el('bdi',p)]:[nom+p],
 // La police du jeu n'a pas l'espace fine des milliers : on prend l'espace insécable, comme dans la maquette
 nombre:x=>neuf()?x.replace(/\u202f/g,'\u00a0'):x}})();
