// Avatar sans jambes : dessin, éléments à choisir et textes du classement.
// Un avatar s'écrit "tête-corps-chapeau-yeux-bouche-tenue", par exemple "0-4-1-2-0-0".
const SKIN=['#ffe500','#00d5ff','#ff9d3c','#ffffff','#ff8fc7','#7be36b','#b58cff','#ff2f5f','#f2c6a0','#8d5a3a'];
// Aura totale demandée pour chaque élément (0 = libre dès le début)
const LOCK=[SKIN.map(()=>0),SKIN.map(()=>0),[0,0,0,0,0,5e3,1e4,2e4,35e3,6e4,1e5,15e4,0,0,0,0],[0,0,0,5e3,15e3,3e4,5e4,12e4,0,0],[0,0,0,0,0,1e4,0,0],[0,0,8e3,0,0,0,0]];
// Prix en pièces, "catégorie-numéro". Les mêmes prix sont dans suivi.sql (table prix).
const COST={'2-12':100,'2-13':300,'2-14':800,'2-15':2500,'3-8':150,'3-9':400,'4-6':200,'4-7':900,'5-3':100,'5-4':500,'5-5':1200,'5-6':2000};
// Pièces gagnées chaque jour selon la place au classement
const GAIN=r=>r<1||r>99?0:r===1?500:r===2?400:r===3?300:r<11?200:r<21?100:r<51?40:15;
const avOk=s=>{const v=String(s||'').split('-').map(Number);return LOCK.map((l,i)=>v[i]>=0&&v[i]<l.length?v[i]|0:0)};
// Origine : le milieu du bas du corps, coupé net. Hauteur sans chapeau : 86. o = {sx,sy,arm,mood,up} ; up étire le corps.
function drawAv(g,x,y,k,look,o={}){
 const[c,b,h,e,m,f]=avOk(look),up=o.up||0,w=22*(1-Math.max(-.25,Math.min(.3,up/130))),mood=o.mood||'',sq=(o.sy??1)<.62,arm=o.arm??0,INK='#111',hy=-62;
 g.save();g.translate(x,y);g.scale(k*(o.sx??1),k*(o.sy??1));g.lineCap=g.lineJoin='round';g.strokeStyle=INK;g.lineWidth=4;g.beginPath();g.rect(-200,-400,400,400);g.clip();
 const P=(f,fill,st=1)=>{g.beginPath();f();if(fill){g.fillStyle=fill;g.fill()}if(st)g.stroke()};
 P(()=>{g.moveTo(-w-1,20);g.lineTo(-w,-30-up);g.quadraticCurveTo(0,-56-up,w,-30-up);g.lineTo(w+1,20)},SKIN[b]);
 g.translate(0,-up);
 // Tenue
 if(f===1){g.save();g.beginPath();g.moveTo(-w+2,60+up);g.lineTo(-w+2,-29);g.quadraticCurveTo(0,-53,w-2,-29);g.lineTo(w-2,60+up);g.clip();g.fillStyle='#fff';for(let i=0;i<12;i++)g.fillRect(-30,-28+i*12,60,5);g.restore()}
 if(f===2){P(()=>{g.moveTo(-4,-39);g.lineTo(4,-39);g.lineTo(3,-32);g.lineTo(7,-14);g.lineTo(0,-6);g.lineTo(-7,-14);g.lineTo(-3,-32);g.closePath()},'#d3123f')}
 if(f===4||f===6){g.lineWidth=f===4?8:9;P(()=>{g.moveTo(-15,-37);g.quadraticCurveTo(0,f===4?-8:-14,15,-37)},0);g.lineWidth=f===4?4:5;g.strokeStyle=f===4?'#ffd000':'#d3123f';P(()=>{g.moveTo(-15,-37);g.quadraticCurveTo(0,f===4?-8:-14,15,-37)},0);g.strokeStyle=INK;g.lineWidth=3;P(()=>g.arc(0,-18,f===4?5:7.5,0,7),'#ffd000');g.lineWidth=4}
 if(f===5){for(const s of[-1,1])P(()=>{g.moveTo(s*3,-40);g.lineTo(s*w,-30);g.lineTo(s*(w+9),30+up);g.lineTo(s*(w-6),30+up);g.closePath()},'#7c4dff')}
 for(const s of[-1,1])for(const[col,z]of[[INK,12],[SKIN[c],6]]){g.strokeStyle=col;g.lineWidth=z;g.beginPath();g.moveTo(s*(w-3),-26);g.quadraticCurveTo(s*(33-arm*2),-28-arm*8,s*(31-arm*3),-10-arm*54);g.stroke()}
 g.strokeStyle=INK;g.lineWidth=4;
 if(h===8)for(const s of[-1,1])P(()=>{g.moveTo(s*9,-79);g.quadraticCurveTo(s*24,-84,s*22,-101);g.quadraticCurveTo(s*31,-84,s*19,-71)},'#d3123f');
 if(h===3)for(const s of[-1,1])P(()=>{g.moveTo(s*5,-81);g.lineTo(s*17,-98);g.lineTo(s*21,-70)},SKIN[c]);
 P(()=>g.arc(0,hy,21,0,7),SKIN[c]);
 // Yeux
 if(sq||mood==='sad'){g.lineWidth=3.4;for(const s of[-1,1]){g.beginPath();g.moveTo(s*12,hy-8);g.lineTo(s*5,hy-3);g.lineTo(s*12,hy+2);g.stroke()}g.lineWidth=4}
 else{const E=mood==='cool'?2:e,eye=s=>P(()=>g.ellipse(s*8,hy-3,2.8,4,0,0,7),INK,0);
  if(E===0){eye(-1);eye(1)}
  if(E===1){for(const s of[-1,1]){P(()=>g.arc(s*9,hy-3,7.5,0,7),'#fff');eye(s)}}
  if(E===2){P(()=>g.rect(-21,hy-8,42,3.5),INK,0);for(const s of[-1,1])P(()=>{g.moveTo(s*2,hy-8);g.lineTo(s*19,hy-8);g.quadraticCurveTo(s*19,hy+6,s*10,hy+6);g.quadraticCurveTo(s*3,hy+6,s*2,hy-8)},INK,0);g.strokeStyle='#fff';g.lineWidth=2;g.beginPath();g.moveTo(-13,hy-4);g.lineTo(-9,hy+1);g.moveTo(8,hy-4);g.lineTo(12,hy+1);g.stroke();g.strokeStyle=INK;g.lineWidth=4}
  if(E===3)for(const s of[-1,1])P(()=>{const u=s*10;g.moveTo(u,hy+5);g.bezierCurveTo(u-14,hy-5,u-6,hy-15,u,hy-7);g.bezierCurveTo(u+6,hy-15,u+14,hy-5,u,hy+5)},'#ff2f5f');
  if(E===4){eye(1);P(()=>{g.moveTo(-20,hy-12);g.lineTo(19,hy-9)},0);P(()=>{g.moveTo(-16,hy-11);g.lineTo(-2,hy-10);g.quadraticCurveTo(-3,hy+4,-9,hy+4);g.quadraticCurveTo(-16,hy+3,-16,hy-11)},INK)}
  if(E===5){g.lineWidth=3;for(const s of[-1,1])P(()=>{for(let i=0;i<10;i++){const r=i%2?4.4:10,a=i*Math.PI/5-Math.PI/2;g[i?'lineTo':'moveTo'](s*10+Math.cos(a)*r,hy-3+Math.sin(a)*r)}g.closePath()},'#ffe500');g.lineWidth=4}
  if(E===6){P(()=>g.roundRect(-20,hy-11,40,15,7),'#00d5ff');g.strokeStyle='#fff';g.lineWidth=3;g.beginPath();g.moveTo(-10,hy-6);g.lineTo(-3,hy-6);g.stroke();g.strokeStyle=INK;g.lineWidth=4}
  if(E===7)for(const s of[-1,1]){P(()=>g.arc(s*8,hy-3,6.5,0,7),'#ff2020');P(()=>g.arc(s*8,hy-3,2.3,0,7),'#fff',0)}
  if(E===8){g.lineWidth=3.4;P(()=>g.roundRect(-20,hy-11,19,14,2),'#ff2f5f');P(()=>g.roundRect(1,hy-11,19,14,2),'#00d5ff');g.lineWidth=4}
  if(E===9){eye(-1);g.lineWidth=3.4;P(()=>g.arc(9,hy-3,8.5,0,7),'#dff6ff');eye(1);g.lineWidth=2.4;P(()=>{g.moveTo(17,hy);g.quadraticCurveTo(24,hy+12,17,hy+22)},0);g.lineWidth=4}}
 // Bouche
 if(mood==='sad'||sq)P(()=>{g.moveTo(-7,hy+13);g.quadraticCurveTo(0,hy+5,7,hy+13)},0);
 else if(m===1)P(()=>g.roundRect(-10,hy+6,20,8,4),'#fff');
 else if(m===2){P(()=>{g.moveTo(-9,hy+6);g.quadraticCurveTo(0,hy+15,9,hy+6);g.closePath()},INK,0);P(()=>{g.moveTo(-3,hy+9);g.lineTo(-3,hy+15);g.quadraticCurveTo(1,hy+20,5,hy+15);g.lineTo(5,hy+9)},'#ff8fc7')}
 else if(m===3)P(()=>{g.moveTo(-7,hy+10);g.lineTo(7,hy+8)},0);
 else if(m===4)P(()=>g.ellipse(0,hy+10,4.5,5.5,0,0,7),INK,0);
 else if(m===5)P(()=>{g.moveTo(0,hy+6);g.quadraticCurveTo(-9,hy+1,-16,hy+8);g.quadraticCurveTo(-8,hy+14,0,hy+9);g.quadraticCurveTo(8,hy+14,16,hy+8);g.quadraticCurveTo(9,hy+1,0,hy+6)},INK,0);
 else if(m===6){P(()=>g.arc(0,hy+13,8,0,7),'#ff8fc7');P(()=>g.arc(-3,hy+10,2,0,7),'#fff',0)}
 else if(m===7){P(()=>g.roundRect(-10,hy+6,20,8,4),'#ffd000');g.lineWidth=2;for(const s of[-4,0,4])P(()=>{g.moveTo(s,hy+6);g.lineTo(s,hy+14)},0);g.lineWidth=4}
 else P(()=>{g.moveTo(-9,hy+6);g.quadraticCurveTo(0,hy+18,9,hy+6);g.closePath()},INK,0);
 if(f===3)P(()=>{g.moveTo(0,-36);g.lineTo(-13,-43);g.lineTo(-13,-28);g.lineTo(0,-34);g.lineTo(13,-28);g.lineTo(13,-43);g.closePath()},'#ff2f5f');
 // Chapeau
 if(h===1){g.translate(0,-6);P(()=>{g.moveTo(-20,-70);g.quadraticCurveTo(-18,-92,0,-92);g.quadraticCurveTo(18,-92,20,-70);g.closePath()},'#ff2f5f');P(()=>{g.moveTo(4,-71);g.lineTo(33,-71);g.quadraticCurveTo(30,-79,17,-79)},'#ff2f5f')}
 if(h===2){g.translate(0,-5);P(()=>{g.moveTo(-20,-72);g.quadraticCurveTo(-18,-97,0,-97);g.quadraticCurveTo(18,-97,20,-72);g.closePath()},'#7c4dff');P(()=>g.roundRect(-23,-77,46,9,4),'#fff');P(()=>g.arc(0,-100,6,0,7),'#fff')}
 if(h===4){for(let i=0;i<5;i++)P(()=>g.arc(13+Math.cos(i*1.257)*7,-82+Math.sin(i*1.257)*7,5,0,7),'#fff');P(()=>g.arc(13,-82,4.5,0,7),'#ffe500')}
 if(h===5){P(()=>g.arc(0,hy,25,Math.PI*1.05,Math.PI*1.95),0);for(const s of[-1,1])P(()=>g.roundRect(s*24-6,hy-9,12,19,6),'#00d5ff')}
 if(h===6)P(()=>{g.moveTo(-13,-78);g.lineTo(-15,-96);g.lineTo(-7,-88);g.lineTo(-3,-104);g.lineTo(4,-90);g.lineTo(12,-101);g.lineTo(13,-78);g.quadraticCurveTo(0,-86,-13,-78)},'#7be36b');
 if(h===7){P(()=>{g.moveTo(-15,-76);g.quadraticCurveTo(-15,-99,-6,-97);g.quadraticCurveTo(0,-91,6,-97);g.quadraticCurveTo(15,-99,15,-76)},'#a8642c');P(()=>{g.moveTo(-33,-81);g.quadraticCurveTo(0,-66,33,-81);g.quadraticCurveTo(24,-69,0,-69);g.quadraticCurveTo(-24,-69,-33,-81)},'#a8642c')}
 if(h===9){g.lineWidth=9;P(()=>g.ellipse(0,-96,16,5,0,0,7),0);g.lineWidth=4;g.strokeStyle='#ffe500';P(()=>g.ellipse(0,-96,16,5,0,0,7),0);g.strokeStyle=INK}
 if(h===10){P(()=>{g.moveTo(-14,-76);g.lineTo(-4,-106);g.lineTo(4,-106);g.lineTo(14,-76);g.closePath()},'#ff7a00');P(()=>{g.moveTo(-10,-88);g.lineTo(10,-88);g.lineTo(7.5,-95);g.lineTo(-7.5,-95);g.closePath()},'#fff',0);P(()=>g.roundRect(-22,-79,44,7,3),'#ff7a00')}
 if(h===11){P(()=>{g.moveTo(-17,-76);g.lineTo(-20,-100);g.lineTo(-9,-89);g.lineTo(0,-104);g.lineTo(9,-89);g.lineTo(20,-100);g.lineTo(17,-76);g.closePath()},'#ffd000');P(()=>g.arc(0,-83,3,0,7),'#ff2f5f',0)}
 if(h===12){P(()=>{g.moveTo(-19,-75);g.quadraticCurveTo(-17,-95,0,-95);g.quadraticCurveTo(17,-95,19,-75);g.closePath()},'#ffe500');P(()=>{g.moveTo(-7,-75);g.quadraticCurveTo(-7,-90,0,-95);g.quadraticCurveTo(7,-90,7,-75);g.closePath()},'#ff2f5f');P(()=>{g.moveTo(0,-95);g.lineTo(0,-100)},0);for(const s of[-1,1])P(()=>g.ellipse(s*9,-102,9,3.5,s*-.2,0,7),'#00d5ff')}
 if(h===13){P(()=>g.roundRect(-14,-108,28,34,3),'#333');P(()=>g.rect(-14,-86,28,7),'#d3123f');P(()=>g.roundRect(-25,-79,50,7,3),'#333')}
 if(h===14){P(()=>{g.moveTo(-31,-74);g.quadraticCurveTo(-26,-90,-14,-89);g.quadraticCurveTo(0,-112,14,-89);g.quadraticCurveTo(26,-90,31,-74);g.quadraticCurveTo(0,-84,-31,-74)},'#333');P(()=>g.arc(0,-91,4.5,0,7),'#fff',0);P(()=>g.rect(-2.5,-88,5,4),'#fff',0)}
 if(h===15){P(()=>{g.moveTo(-18,-76);g.lineTo(-23,-103);g.lineTo(-10,-91);g.lineTo(0,-110);g.lineTo(10,-91);g.lineTo(23,-103);g.lineTo(18,-76);g.closePath()},'#8fefff');for(const s of[-1,0,1])P(()=>{g.moveTo(s*10,-90);g.lineTo(s*10+4,-84);g.lineTo(s*10,-79);g.lineTo(s*10-4,-84);g.closePath()},'#fff',0)}
 g.restore()}
const avCanvas=(look,w,h,k)=>{const c=document.createElement('canvas'),d=Math.min(devicePixelRatio||1,2);c.width=w*d;c.height=h*d;c.style.width=w+'px';c.style.height=h+'px';c.setAttribute('aria-hidden','true');const g=c.getContext('2d');g.scale(d,d);drawAv(g,w/2,h,k,look);return c};
const TX={
fr:{cal:'Calendrier',close:'Fermer',today:'Aujourd’hui',coins:'pièces',day:'par jour',buy:'Acheter pour # pièces',miss:'Il te manque # pièces',cshop:'Les pièces arrivent avec le classement mondial.',pay:'Chaque jour, les 99 premiers qui ont joué gagnent des pièces.',won:(r,n)=>`Dernier gain : ${r}${r==1?"re":"e"} place, +${n} pièces`,out:'Tenue',lb:'Classement',av:'Mon avatar',tot:'Aura totale : ',rule:'La première partie de chaque jour s’ajoute à ton aura totale.',soon:'Le classement mondial ouvre bientôt. Ton aura compte déjà.',load:'Chargement...',net:'Le classement ne répond pas. Réessaie plus tard.',join:n=>`Tu entreras avec ton nom ${n}. Tout le monde verra ton nom, ton avatar et ton aura.`,conn:'Connecte-toi pour entrer dans le classement.',go:'Entrer',you:'Toi',place:(r,n)=>`${r}${r==1?"re":"e"} sur ${n}`,leave:'Quitter le classement',sure:'Appuie encore pour effacer ta place',empty:'Personne pour l’instant. La première place est libre.',back:'Accueil',need:'À débloquer à # d’aura totale',cat:['Tête','Corps','Chapeau','Yeux','Bouche'],test:'Joueurs de test'},
en:{cal:'Calendar',close:'Close',today:'Today',coins:'coins',day:'per day',buy:'Buy for # coins',miss:'You need # more coins',cshop:'Coins arrive with the world leaderboard.',pay:'Every day, the top 99 who played earn coins.',won:(r,n)=>`Last reward: #${r}, +${n} coins`,out:'Outfit',lb:'Leaderboard',av:'My avatar',tot:'Total aura: ',rule:'Your first game each day adds to your total aura.',soon:'The world leaderboard opens soon. Your aura already counts.',load:'Loading...',net:'The leaderboard isn’t responding. Try again later.',join:n=>`You'll join as ${n}. Everyone will see your name, avatar and aura.`,conn:'Sign in to join the leaderboard.',go:'Join',you:'You',place:(r,n)=>`#${r} of ${n}`,leave:'Leave the leaderboard',sure:'Tap again to erase your spot',empty:'Nobody yet. First place is open.',back:'Home',need:'Unlocks at # total aura',cat:['Head','Body','Hat','Eyes','Mouth'],test:'Test players'},
es:{cal:'Calendario',close:'Cerrar',today:'Hoy',coins:'monedas',day:'por día',buy:'Comprar por # monedas',miss:'Te faltan # monedas',cshop:'Las monedas llegan con la clasificación mundial.',pay:'Cada día, los 99 primeros que jugaron ganan monedas.',won:(r,n)=>`Último premio: puesto ${r}, +${n} monedas`,out:'Ropa',lb:'Clasificación',av:'Mi avatar',tot:'Aura total: ',rule:'Tu primera partida de cada día se suma a tu aura total.',soon:'La clasificación mundial abre pronto. Tu aura ya cuenta.',load:'Cargando...',net:'La clasificación no responde. Inténtalo más tarde.',join:n=>`Entrarás con tu nombre ${n}. Todos verán tu nombre, tu avatar y tu aura.`,conn:'Inicia sesión para entrar en la clasificación.',go:'Entrar',you:'Tú',place:(r,n)=>`${r}.º de ${n}`,leave:'Salir de la clasificación',sure:'Toca otra vez para borrar tu lugar',empty:'Nadie todavía. El primer lugar está libre.',back:'Inicio',need:'Se desbloquea con # de aura total',cat:['Cabeza','Cuerpo','Sombrero','Ojos','Boca'],test:'Jugadores de prueba'},
pt:{cal:'Calendário',close:'Fechar',today:'Hoje',coins:'moedas',day:'por dia',buy:'Comprar por # moedas',miss:'Faltam # moedas',cshop:'As moedas chegam com o ranking mundial.',pay:'Todo dia, os 99 primeiros que jogaram ganham moedas.',won:(r,n)=>`Último prêmio: ${r}º lugar, +${n} moedas`,out:'Roupa',lb:'Ranking',av:'Meu avatar',tot:'Aura total: ',rule:'Sua primeira partida de cada dia soma na aura total.',soon:'O ranking mundial abre em breve. Sua aura já conta.',load:'Carregando...',net:'O ranking não responde. Tente mais tarde.',join:n=>`Você vai entrar como ${n}. Todo mundo vai ver seu nome, seu avatar e sua aura.`,conn:'Entre na sua conta para participar do ranking.',go:'Entrar',you:'Você',place:(r,n)=>`${r}º de ${n}`,leave:'Sair do ranking',sure:'Toque de novo para apagar seu lugar',empty:'Ninguém ainda. O primeiro lugar está livre.',back:'Início',need:'Libera com # de aura total',cat:['Cabeça','Corpo','Chapéu','Olhos','Boca'],test:'Jogadores de teste'}};
