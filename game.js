{
const $=i=>document.getElementById(i),PTS=[100,200,400,700,1000],UP=[11,15,21,28,36],EMO=['⬜','🟦','🟨','🟧','🟥'],NQ=6,SEC=25,DRAIN=1.5,LEAK=9,RANK=[0,1001,4000,12000,25000,45000,75000];
const norm=s=>{const t=s.toLowerCase().replace(/œ/g,'oe').replace(/ø/g,'o').replace(/ß/g,'ss').normalize('NFD').replace(/\p{M}/gu,'').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/ـ/g,'').replace(/['’‘`.]/g,'').replace(/[^\p{L}\p{N}&*]+/gu,' ').trim();
 const w=t.split(' ').map(x=>x.replace(/^ال(?=..)/,''));if(w.length>1&&/^(le|la|les|un|une|des|du|the|a|an|el|los|las|una|o|os|as|um|uma)$/.test(w[0]))w.shift();
 return w.map(x=>x.length>4&&/^[a-z]+$/.test(x)?x.replace(/[sx]$/,''):x).join('')||t};
let L='en';
const cache={};
function cats(lang){
 if(cache[lang])return cache[lang];
 const mk=(q,s)=>{const m=new Map(),items=[];s.split('|').forEach((t,ti)=>t.split(',').forEach(x=>{const vs=x.split('/'),v=vs.map(y=>y.replace('~',''));if(m.has(norm(v[0])))return;const f=vs.findIndex(y=>y[0]==='~'),it={id:items.length,t:ti,n:lang==='fr'&&f>0?v[f]:v[0]};items.push(it);v.forEach(k=>{const n=norm(k);if(!m.has(n))m.set(n,{it,k})})}));return{q,m,items}};
 const c=[];for(const[p,l]of[['g',GAMES.map(x=>[x[0][lang],x[1]])],['m',MEMES.map(x=>[x[0][lang],x[1]])],['l',LOCAL[lang]]])l.forEach(x=>c.push({...mk(x[0],x[1]),p}));
 return cache[lang]=c}
const lev=(a,b)=>{let p=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){const c=[i];for(let j=1;j<=b.length;j++)c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]!==b[j-1]));p=c}return p[b.length]};
const find=(c,txt)=>{const k=norm(txt);if(!k)return;if(c.m.has(k))return c.m.get(k);const max=k.length>12?3:k.length>6?2:k.length>3&&!/^\d+$/.test(k)?1:0;let best,bd=max+1;if(max)for(const[w,x]of c.m){if(w.length<4||Math.abs(w.length-k.length)>max)continue;const d=lev(k,w);if(d<bd){bd=d;best=x}}return best&&{...best,near:1}};
window.AURA={cats,find,norm};
const dayNo=()=>{const d=new Date();return Math.round((Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())-Date.UTC(2026,11,28))/864e5)};
const rng=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const shuf=(a,r)=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=r()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const idx=p=>cats(L).map((c,i)=>i).filter(i=>p.includes(cats(L)[i].p));
// Trois questions de jeux et trois de culture par jour ; on épuise le paquet avant de répéter
const deal=(a,n,k)=>{const per=Math.floor(a.length/k),cy=Math.floor(n/per),i=n-cy*per;return shuf(a,rng(cy*7919+a.length)).slice(i*k,i*k+k)};
const daily=n=>{const a=deal(idx('g'),n,3),b=deal(idx('ml'),n,3);return a.flatMap((x,i)=>[x,b[i]])};
let sv={};try{sv=JSON.parse(localStorage.getItem('maxaura')||'{}')||{}}catch{}
sv.d??={};sv.b??={};
const store=()=>{try{localStorage.setItem('maxaura',JSON.stringify(sv))}catch{}};
const U=()=>LANGS[L],AU=()=>L==='ar'?' أورا':L==='hi'?' ऑरा':' aura',fmt=n=>Math.round(n).toLocaleString(U().loc),rnd=a=>a[Math.random()*a.length|0];
let S={v:'home'},hype=0,leak=0;
const mult=()=>hype>=75?3:hype>=40?2:1;
function setLang(l){L=LANGS[l]?l:'en';document.documentElement.lang=L;document.documentElement.dir=U().rtl?'rtl':'ltr';sv.lang=L;store();S={v:'home'};show()}
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;e.textContent=x??'';return e};
function show(){
 const u=U();for(const v of['home','play','res','end'])$(v).hidden=S.v!==v;
 if(S.v==='home'){
  const d=dayNo();$('tag').textContent=u.tag;$('bday').textContent=sv.d[L]?.day===d?u.seen:u.day;
  document.querySelectorAll('#modes button').forEach(b=>b.textContent=u[b.dataset.m]);
  $('rules').innerHTML=u.rules.map(r=>'<li>'+r+'</li>').join('');
  $('tiers').replaceChildren(...u.tiers.map((t,i)=>el('span','t'+i,t+' '+fmt(PTS[i]))));
  $('ll').textContent=u.lang;$('how').textContent=u.how;$('lang').value=L;
  const p=[];if(sv.sd>=d-1&&sv.streak)p.push(u.streak(sv.streak));if(sv.b[L])p.push(u.best+fmt(sv.b[L]));$('stats').textContent=p.join('  •  ')||u.intro;
 }
 if(S.v==='play'){
  const c=cats(L)[S.qs[S.i]];$('qn').textContent=u.q(S.i+1,NQ);$('q').textContent=c.q;$('sc').textContent=fmt(S.score)+AU();
  $('hint').textContent=c.p!=='l'||L==='hi'?u.latin:'';$('hint').hidden=!$('hint').textContent;$('a').placeholder=u.ph;$('a').setAttribute('aria-label',u.ph);$('skip').textContent=u.skip;
  $('got').replaceChildren(...S.got.map(g=>el('span','t'+g.t,g.n+' +'+fmt(g.p))).reverse());
 }
 if(S.v==='res'){
  const h=S.hist[S.i];$('rt').textContent='+'+fmt(h.gain)+AU();$('rp').textContent=u.found(h.got.length);$('rx').textContent=u.also+h.ex.join(L==='ar'?'، ':', ')+'.';$('next').textContent=S.i+1<NQ?u.next:u.fin;
 }
 if(S.v==='end'){
  $('et').textContent=S.day!=null?u.day+' #'+S.day:u.free;$('ea').textContent=fmt(S.score)+AU();$('em').textContent=u.rank[RANK.filter(r=>S.score>=r).length-1];
  $('rec').replaceChildren(...S.hist.map((h,i)=>{const l=el('li'),d=el('div');l.append(el('span','',cats(L)[S.qs[i]].q),el('b','','+'+fmt(h.gain)));d.append(...h.got.map(g=>el('i','t'+g.t)));l.append(d);return l}));
  $('copy').textContent=u.copy;$('again').textContent=u.again;
 }
}
function start(p){
 const d=dayNo();
 if(!p&&sv.d[L]?.day===d){S=JSON.parse(JSON.stringify(sv.d[L]));show();return}
 // Partie par thème : on complète avec les autres thèmes proches si le paquet est trop petit
 let qs;if(!p)qs=daily(d);else{qs=shuf(idx(p),Math.random);if(qs.length<NQ)qs=qs.concat(shuf(idx(p==='l'?'m':'l'),Math.random));qs=qs.slice(0,NQ)}
 S={v:'play',day:p?null:d,qs,i:0,score:0,hist:[],got:[],left:SEC};hype=25;ask();
}
function ask(){leak=0;S.v='play';S.got=[];S.left=SEC;$('a').value='';$('say').textContent='';show();scrollTo(0,0);$('a').focus({preventScroll:true})}
function finish(){
 const c=cats(L)[S.qs[S.i]],said=new Set(S.got.map(g=>g.id));
 S.hist.push({got:S.got,gain:S.got.reduce((s,g)=>s+g.p,0),ex:shuf(c.items.filter(x=>x.t>2&&!said.has(x.id)),Math.random).slice(0,3).map(x=>x.n)});
 S.v='res';$('a').blur();show();$('next').focus({preventScroll:true});
}
function end(){
 S.v='end';if(S.score>(sv.b[L]||0))sv.b[L]=S.score;
 if(S.day!=null){sv.d[L]=S;if(sv.sd!==S.day){sv.streak=sv.sd===S.day-1?(sv.streak||0)+1:1;sv.sd=S.day}}
 store();show();scrollTo(0,0);
}
function say(big,small,bad){const b=el('b','',big);$('say').replaceChildren(b,el('span','',small));if(bad){const f=$('f');f.classList.remove('shake');void f.offsetWidth;f.classList.add('shake')}}
$('f').onsubmit=e=>{
 e.preventDefault();if(S.v!=='play')return;const x=$('a').value.trim();if(!x)return;
 const r=find(cats(L)[S.qs[S.i]],x),u=U();$('a').value='';
 if(!r){hype=Math.max(0,hype-5);leak=2.5;boo();say(rnd(u.no),x,1);return}
 if(S.got.some(g=>g.id===r.it.id)){say(u.dup,r.k,1);return}
 leak=0;hype=Math.min(100,hype+UP[r.it.t]);cheer(r.it.t);const p=PTS[r.it.t]*mult();S.score+=p;S.got.push({id:r.it.id,n:r.k,t:r.it.t,p});
 say(rnd(u.react[r.it.t]),r.k+' +'+fmt(p));if(r.near){const m=el('em','',u.near);m.append(el('b','',r.k));$('say').append(m)}show();
};
$('skip').onclick=()=>S.v==='play'&&finish();
$('next').onclick=()=>{if(S.v!=='res')return;if(S.i+1<NQ){S.i++;ask()}else end()};
$('bday').onclick=()=>start();document.querySelectorAll('#modes button').forEach(b=>b.onclick=()=>start(b.dataset.m));
$('again').onclick=()=>{S={v:'home'};show();scrollTo(0,0)};
$('lang').replaceChildren(...Object.entries(LANGS).map(([k,v])=>{const o=el('option','',v.name);o.value=k;return o}));$('lang').onchange=e=>setLang(e.target.value);
$('copy').onclick=async()=>{const u=U(),t='MAX AURA '+(S.day!=null?'#'+S.day:'')+' '+L.toUpperCase()+'\n🔥 '+fmt(S.score)+' aura : '+$('em').textContent+'\n'+S.hist.map(h=>h.got.map(g=>EMO[g.t]).join('')||'💀').join('\n')+(S.day!=null&&sv.streak>1?'\n'+u.streak(sv.streak):'');
 try{await navigator.clipboard.writeText(t);$('copy').textContent=u.copied}catch{$('copy').textContent=u.cfail}};
// Foule dessinée sur canvas : sauts continus, et lunettes de soleil à chaque bonne réponse
const cv=$('crowd'),g=cv.getContext('2d'),calm=matchMedia('(prefers-reduced-motion:reduce)'),CH=320,COL=['#ffe500','#00d5ff','#ff9d3c','#fff','#ff8fc7','#7be36b'];
let W=0,ppl=[],amp=20,boost=0;
const crowd=()=>{const d=Math.min(devicePixelRatio||1,2);W=innerWidth;cv.width=W*d;cv.height=CH*d;g.setTransform(d,0,0,d,0,0);const n=Math.ceil(W/58)+1;
 while(ppl.length<n){const i=ppl.length;ppl.push({x:i*58+10,y:i*37%26,c:COL[i*5%6],b:COL[(i*5+2)%6],ph:i*.37%1,f:1.45+i%5*.09,k:.8+i*13%7*.06,up:i%3!==1,s:null,bump:0})}ppl.length=n};
crowd();addEventListener('resize',crowd);
const cheer=t=>{boost=Math.min(1,.55+t*.12);for(const p of ppl)p.s={m:'fall',t:calm.matches?9:-Math.random()*.45,d:.5+Math.random()*.15}};
const boo=()=>{for(const p of ppl)if(p.s)p.s={m:'off',t:0,v:Math.random()*2-1}};
const shades=(x,y,rot,a,sx)=>{g.save();g.globalAlpha=a;g.translate(x,y);g.rotate(rot);g.scale(sx||1,1);g.fillStyle='#111';g.fillRect(-20,-5,40,3.5);for(const s of[-1,1]){g.beginPath();g.moveTo(s*2,-5);g.lineTo(s*18,-5);g.quadraticCurveTo(s*19,8,s*10,8);g.quadraticCurveTo(s*3,8,s*2,-5);g.fill()}
 g.strokeStyle='#fff';g.lineWidth=2;g.beginPath();g.moveTo(-13,-1);g.lineTo(-9,4);g.moveTo(7,-1);g.lineTo(11,4);g.stroke();g.restore()};
function drawCrowd(dt){
 g.clearRect(0,0,W,CH);g.lineCap='round';g.lineJoin='round';
 amp+=(16+hype*.5-amp)*Math.min(1,dt*3);boost=Math.max(0,boost-dt*.7);const A=amp+boost*55;
 for(const p of ppl){
  if(!calm.matches)p.ph=(p.ph+dt*p.f)%1;p.bump=Math.max(0,p.bump-dt*4);
  // 72 % du cycle en l'air (parabole), le reste au sol avec un petit écrasement
  let h=0,sq=0;if(calm.matches);else if(p.ph<.72){const q=p.ph/.72;h=4*q*(1-q)*A*p.k;sq=-.07*Math.abs(1-2*q)*Math.min(1,A/40)}else sq=.15*Math.sin((p.ph-.72)/.28*Math.PI)*Math.min(1,A/35);
  sq+=p.bump*.14;const X=p.x,base=CH+26-p.y,Y=base-h;let reach=0;
  if(p.s?.m==='on')reach=Math.max(0,Math.min(1,p.s.t<.12?p.s.t/.12:(.6-p.s.t)/.2));
  g.save();g.translate(X,Y);g.scale(1+sq,1-sq);g.strokeStyle='#111';g.lineWidth=4;
  g.fillStyle=p.b;g.beginPath();g.moveTo(-25,150);g.lineTo(-25,-52);g.quadraticCurveTo(0,-88,25,-52);g.lineTo(25,150);g.closePath();g.fill();g.stroke();
  const hy=-94;g.fillStyle=p.c;g.beginPath();g.arc(0,hy,20,0,7);g.fill();g.stroke();
  const on=p.s?.m==='on';if(!on){g.fillStyle='#111';for(const s of[-7,7]){g.beginPath();g.ellipse(s,hy-3,2.4,3.6,0,0,7);g.fill()}}
  g.fillStyle='#111';g.beginPath();g.moveTo(-9,hy+6);g.quadraticCurveTo(0,hy+(on?20:16),9,hy+6);g.closePath();g.fill();
  if(on)shades(0,hy-3,0,1,1);
  // bras : levés et balancés, puis mains aux lunettes
  const sw=calm.matches?0:Math.sin(p.ph*Math.PI*2)*6,lift=p.up?1:.25+boost*.75;
  for(const s of[-1,1]){const ex=s*(31+sw*.5),ey=-50-lift*62-Math.min(12,h*.12),hx=ex+(s*19-ex)*reach,hh=ey+(hy-1-ey)*reach,cx=s*(38-reach*2),cyy=-62+reach*4;
   for(const[c,w]of[['#111',12],[p.c,6]]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(s*22,-46);g.quadraticCurveTo(cx,cyy,hx,hh);g.stroke()}}
  g.restore();
  const s=p.s,fy=Y+(hy-3)*(1-sq);
  if(s){s.t+=dt;
   if(s.m==='fall'&&s.t>0){const q=Math.min(1,s.t/s.d);if(q>=1){s.m='on';s.t=0;p.bump=1}else shades(X+Math.sin(q*9)*9*(1-q),12+(fy-12)*q*q,(1-q)*Math.sin(q*8+p.x)*.9,Math.min(1,q*5))}
   else if(s.m==='on'&&s.t>3.6){p.s={m:'off',t:0,v:Math.random()*2-1}}
   else if(s.m==='off'){const q=s.t/.7;if(q>=1)p.s=null;else shades(X+s.v*60*q,fy-90*q+190*q*q,s.v*5*q,1-q*q)}}
 }
}
let t0=performance.now(),cd='',lh,lm;
function loop(t){
 const dt=Math.min(.1,(t-t0)/1000);t0=t;
 if(S.v==='home')hype+=(58+Math.sin(t/900)*24-hype)*dt*3;
 if(S.v==='play'){leak=Math.max(0,leak-dt);hype=Math.max(0,hype-(leak?LEAK:DRAIN)*dt);S.left-=dt;$('sec').textContent=Math.max(0,Math.ceil(S.left));$('bar').firstChild.style.width=Math.max(0,S.left/SEC*100)+'%';if(S.left<=0)finish()}
 const m=mult();const hh=Math.round(hype*5)/5;if(hh!==lh){lh=hh;$('fill').style.transform='translateY('+(100-hh)+'%)'}$('gauge').className=leak&&S.v==='play'?'leak':'';const c=S.v==='home'||m===1?'':'l'+m;if(document.body.className!==c)document.body.className=c;if(m!==lm)$('mult').textContent='×'+(lm=m);
 if(S.v==='end'){const d=new Date(),k=new Date(d.getFullYear(),d.getMonth(),d.getDate()+1)-d,x=S.day!=null?U().nx+Math.floor(k/36e5)+':'+String(Math.floor(k/6e4)%60).padStart(2,'0')+(sv.streak?'  •  '+U().streak(sv.streak):''):U().best+fmt(sv.b[L]||0);if(x!==cd||!$('cd').textContent)$('cd').textContent=cd=x}
 drawCrowd(dt);requestAnimationFrame(loop);
}
const hot=window.claude?.hot;hot?.snapshot(()=>({S,L,hype,a:$('a').value}));
const boot=d=>{const nav=(navigator.languages||[navigator.language||'en']).map(x=>x.slice(0,2)).find(x=>LANGS[x]);setLang(d?.L||sv.lang||nav||'en');if(d?.S?.v){S=d.S;hype=d.hype||0;show();$('a').value=d.a||''}requestAnimationFrame(loop)};
hot?.ready?hot.ready(boot):boot(hot?.data);
}
