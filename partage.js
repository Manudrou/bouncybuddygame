// Partage du score. game.js appelle PARTAGE.montre à la fin d'une partie, et tout le reste est ici : le bouton, les textes et l'image.
// L'image (1080 x 1350) est dessinée par le navigateur et n'est envoyée nulle part. Aucune question ni réponse n'y est écrite.
const PARTAGE=(()=>{
 const W=1080,H=1350,M=60,SOL=1196,INK='#111',LIME='#ffe500',HOT='#ff2f5f',FOND='#bf5a3c',RAYON='#c9674a',TIER=['#e6e6e6','#aee6ff','#ffe500','#ff9d3c','#d3123f'];
 const police=t=>`800 ${t}px "Baloo 2",system-ui,sans-serif`;
 // Plus grande taille de texte qui tient dans la largeur, sans dépasser max
 const taille=(g,x,large,max)=>{g.font=police(100);return Math.min(max,Math.floor(100*large/g.measureText(x).width))};
 // Texte placé par le milieu de ses lettres. trait : contour noir, ombre : décalage de l'ombre dure du logo
 const ecrit=(g,x,X,Y,t,coul,{trait=0,ombre=0,ligne='left'}={})=>{g.font=police(t);g.textAlign=ligne;g.textBaseline='alphabetic';g.lineJoin='round';const m=g.measureText('H0'),y=Y+(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2;
  if(trait){g.strokeStyle=g.fillStyle=INK;g.lineWidth=trait;if(ombre){g.strokeText(x,X+ombre,y+ombre*1.2);g.fillText(x,X+ombre,y+ombre*1.2)}g.strokeText(x,X,y)}
  g.fillStyle=coul;g.fillText(x,X,y)};
 const boite=(g,x,y,w,h,r,coul,trait=0)=>{g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle=coul;g.fill();if(trait){g.strokeStyle=INK;g.lineWidth=trait;g.stroke()}};
 // Étiquette dont le bord droit est en x. Rend son bord gauche.
 const etiquette=(g,x,X,Y,t,fond,coul,bord)=>{g.font=police(t);const w=g.measureText(x).width+t*.9,h=t*1.5;boite(g,X-w,Y-h/2,w,h,h*.32,fond);if(bord){g.strokeStyle=bord;g.lineWidth=6;g.stroke()}ecrit(g,x,X-w/2,Y,t,coul,{ligne:'center'});return X-w};
 // Une ou deux lignes : la coupure qui donne le plus gros texte
 const coupe=(g,x,large,max)=>{const mots=x.split(' ');let r={l:[x],t:taille(g,x,large,max)};for(let i=1;i<mots.length;i++){const l=[mots.slice(0,i).join(' '),mots.slice(i).join(' ')],t=Math.min(...l.map(y=>taille(g,y,large,max*.86)));if(t>r.t*1.12)r={l,t}}return r};

 // d : {num,theme,score,res,av,rows,serie,site,dev,bas}. bas : petit score, les bras restent baissés. rows : une liste par question, avec le niveau (0 à 4) de chaque réponse.
 async function image(d){
  const tout=[d.num,d.theme,d.score,d.res,d.serie,d.site,'BOUNCYBUDDYAURADEV'].join('');
  await Promise.race([document.fonts.load(police(100),tout),new Promise(r=>setTimeout(r,3000))]).catch(()=>{});
  const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');
  // Fond : rayons discrets derrière l'avatar
  const AX=852,AY=930;g.fillStyle=FOND;g.fillRect(0,0,W,H);g.fillStyle=RAYON;for(let i=0;i<14;i++){const a=i*Math.PI/7+.1;g.beginPath();g.moveTo(AX,AY);g.lineTo(AX+Math.cos(a)*1800,AY+Math.sin(a)*1800);g.lineTo(AX+Math.cos(a+.22)*1800,AY+Math.sin(a+.22)*1800);g.fill()}
  // Le bas est la jauge de hype : rayures, puis la barre jaune où l'avatar est planté
  g.save();g.beginPath();g.rect(0,SOL,W,H-SOL);g.clip();g.fillStyle=HOT;g.fillRect(0,SOL,W,H);g.fillStyle='#ff7a00';for(let x=-H;x<W+200;x+=116){g.beginPath();g.moveTo(x,H);g.lineTo(x+58,H);g.lineTo(x+58+(H-SOL),SOL);g.lineTo(x+(H-SOL),SOL);g.fill()}g.restore();
  // Logo
  g.save();g.translate(M,62);g.rotate(-3*Math.PI/180);for(const[i,x]of['BOUNCY','BUDDY'].entries())ecrit(g,x,0,58+i*104,122,HOT,{trait:18,ombre:8});g.restore();
  // Numéro et thème
  const n=d.num?etiquette(g,d.num,W-M,94,58,INK,'#fff'):W-M+18;if(d.dev)etiquette(g,'DEV',n-18,94,58,INK,LIME,LIME);
  if(d.theme)etiquette(g,d.theme,W-M,194,taille(g,d.theme,400,50),LIME,INK,INK);
  // Score. L'étiquette AURA est à côté s'il reste de la place, sinon dessous, pour ne cacher aucun chiffre.
  const ts=taille(g,d.score,W-2*M-40,300),CS=420;ecrit(g,d.score,M+10,CS,ts,LIME,{trait:ts*.12,ombre:ts*.045});
  g.font=police(ts);const fs=M+10+g.measureText(d.score).width+ts*.12+22,k=Math.min(1.6,(W-M-fs)/200),cote1=k>=1;
  g.save();if(cote1)g.translate(fs,CS+ts*.33-46*k);else g.translate(W-M-200,CS+ts*.33+46);g.rotate(-.06);if(cote1)g.scale(k,k);boite(g,0,-46,196,92,22,'#fff',9);ecrit(g,'AURA',98,0,66,INK,{ligne:'center'});g.restore();
  // Résultat, dans la bulle du jeu
  const L=590,r=coupe(g,d.res,L-64,78),hl=r.t*1.02,hb=r.l.length*hl+32,yb=756-hb;g.font=police(r.t);g.beginPath();g.roundRect(M,yb,Math.max(...r.l.map(x=>g.measureText(x).width))+64,hb,[30,30,0,30]);g.fillStyle=INK;g.fill();
  r.l.forEach((x,i)=>ecrit(g,x,M+32,yb+16+hl*(i+.5),r.t,'#fff'));
  // Carrés : une ligne par question. Une ligne très longue garde sa hauteur et serre ses carrés.
  const y0=782,pas=((d.serie?1086:1176)-y0)/Math.max(1,d.rows.length),h=Math.min(54,pas-9);g.strokeStyle=INK;
  d.rows.forEach((l,i)=>{const y=y0+pas*(i+.5)-h/2,e=l.length>14?5:9,w=Math.min(h,(L-6+e)/l.length-e),R=(x,w)=>{g.beginPath();g.roundRect(x,y,w,h,Math.min(w,h)*.22)};g.lineWidth=w<24?4:6;
   if(!l.length){g.save();g.lineWidth=5;g.strokeStyle='#fff';g.setLineDash([h*.24,h*.17]);R(M+3,h);g.stroke();g.restore()}
   l.forEach((t,j)=>{R(M+3+j*(w+e),w);g.fillStyle=TIER[t];g.fill();g.stroke()})});
  if(d.serie){const t=taille(g,d.serie,L-60,50);g.font=police(t);boite(g,M+4,1100,g.measureText(d.serie).width+56,72,24,LIME,8);ecrit(g,d.serie,M+32,1136,t,INK)}
  // Avatar, puis la barre jaune par-dessus son pied
  drawAv(g,AX,SOL,4.6,d.av,{arm:d.bas?.12:.95});
  g.fillStyle=INK;g.fillRect(0,SOL-9,W,46);g.fillStyle=LIME;g.fillRect(0,SOL,W,28);
  // Adresse du jeu
  {const t=taille(g,d.site,W-2*M-70,50);g.font=police(t);const w=g.measureText(d.site).width+70;boite(g,(W-w)/2,1254,w,74,24,INK);ecrit(g,d.site,W/2,1291,t,'#fff',{ligne:'center'})}
  return c}

 // --- Textes. « Partager », « Copié ! » et « Copie refusée » sont dans ui.js.
 const TXT={
  fr:{image:'Copier l’image',texte:'Copier le texte',fichier:'Télécharger',rate:'Ça n’a pas marché',court:(n,s,r)=>`Bouncy Buddy ${n} : ${s} d’aura, « ${r} ». Tu fais mieux ?`},
  en:{image:'Copy image',texte:'Copy text',fichier:'Download',rate:'That didn’t work',court:(n,s,r)=>`Bouncy Buddy ${n}: ${s} aura, “${r}”. Can you beat that?`},
  es:{image:'Copiar imagen',texte:'Copiar texto',fichier:'Descargar',rate:'No funcionó',court:(n,s,r)=>`Bouncy Buddy ${n}: ${s} de aura, «${r}». ¿Puedes superarlo?`},
  pt:{image:'Copiar imagem',texte:'Copiar texto',fichier:'Baixar',rate:'Não deu certo',court:(n,s,r)=>`Bouncy Buddy ${n}: ${s} de aura, “${r}”. Consegue fazer melhor?`}};
 const EMO=['⬜','🟦','🟨','🟧','🟥'];
 // L'adresse du jeu est écrite une seule fois, dans index.html (og:image)
 const adresse=()=>new URL('.',document.querySelector('meta[property="og:image"]').content).href;
 const court=d=>(d.dev?'[DEV] ':'')+TXT[d.lang].court(d.num,d.score,d.res)+'\n'+adresse();
 const complet=d=>`BOUNCY BUDDY ${d.dev?'[DEV] ':''}${[d.num,d.theme].filter(Boolean).join(' ')} ${d.l.toUpperCase()}\n${d.score} aura : ${d.res}\n${d.rows.map(l=>l.map(t=>EMO[t]).join('')||'0').join('\n')}${d.serie?'\n'+d.serie:''}\n${adresse()}`;

 // --- Bouton. L'image est prête avant le clic : le téléphone refuse d'ouvrir le menu de partage si on le fait trop attendre.
 const $=i=>document.getElementById(i);let lis=null,prep=null;
 const prepare=()=>{const d=lis(),cle=JSON.stringify(d);if(prep?.cle===cle)return prep;
  const p=prep={cle,d,blob:image({...d,site:adresse().replace(/^https?:\/\/|\/$/g,'')}).then(c=>new Promise((ok,ko)=>c.toBlob(b=>b?ok(b):ko(Error('image')),'image/png')))};p.blob.catch(()=>{p.cle=''});return p};
 const nom=d=>'bouncy-buddy'+d.num.replace('#','-')+'.png';
 const telephone=()=>!!navigator.share&&matchMedia('(pointer:coarse)').matches;
 const menu=o=>{$('parm').hidden=!o;if(telephone())$('part').removeAttribute('aria-expanded');else $('part').setAttribute('aria-expanded',o)};
 const noms=()=>{const x=TXT[prep.d.lang];$('part').textContent=LANGS[prep.d.lang].part;$('parimg').textContent=x.image;$('partxt').textContent=x.texte;$('pardl').textContent=x.fichier};
 let retour=0;const dit=(b,x)=>{noms();b.textContent=x;clearTimeout(retour);retour=setTimeout(noms,2500)};
 // Le joueur a fermé le menu, ou il est déjà ouvert : ce n'est pas une erreur
 const annule=e=>['AbortError','InvalidStateError'].includes(e?.name);
 $('part').onclick=async()=>{const p=prepare();if(!telephone()){menu($('parm').hidden);return}
  const b=await Promise.race([p.blob,new Promise(r=>setTimeout(r,2500))]).catch(()=>null),avec=b&&{files:[new File([b],nom(p.d),{type:'image/png'})],text:court(p.d)};
  if(avec&&navigator.canShare?.(avec))try{await navigator.share(avec);return}catch(e){if(annule(e))return}
  // Sans image : le texte seul. Si même le texte est refusé, les trois boutons de l'ordinateur.
  try{await navigator.share({text:complet(p.d)})}catch(e){if(!annule(e))menu(true)}};
 const copie=(b,f)=>async()=>{try{await f(prepare());dit(b,LANGS[prep.d.lang].copied)}catch{dit(b,LANGS[prep.d.lang].cfail)}};
 $('parimg').onclick=copie($('parimg'),p=>navigator.clipboard.write([new ClipboardItem({'image/png':p.blob})]));
 $('partxt').onclick=copie($('partxt'),p=>navigator.clipboard.writeText(complet(p.d)));
 $('pardl').onclick=async()=>{const p=prepare();try{const a=document.createElement('a');a.href=URL.createObjectURL(await p.blob);a.download=nom(p.d);a.click();setTimeout(()=>URL.revokeObjectURL(a.href),6e4)}catch{dit($('pardl'),TXT[p.d.lang].rate)}};
 // f : lit la partie affichée. Relu à chaque clic, car le score peut encore monter et la série peut arriver du compte.
 const montre=f=>{lis=f;const avant=prep?.d,d=prepare().d;if(avant?.num!==d.num||avant.l!==d.l)menu(false);$('parimg').hidden=!window.ClipboardItem||!navigator.clipboard?.write;noms()};
 return{montre,image}})();
