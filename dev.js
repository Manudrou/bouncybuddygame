// Panneau du mode développeur. Chargé par game.js seulement quand le mode est actif : ?dev=1 sur l'ordinateur, ou le menu Compte d'un développeur.
{
const D=window.AURADEV,T0=Date.UTC(2026,11,28),DAY=864e5,MAX=365;
const iso=d=>new Date(T0+d*DAY).toISOString().slice(0,10),num=s=>Math.round((Date.parse(s)-T0)/DAY);
document.head.insertAdjacentHTML('beforeend',`<style>
body main{padding-bottom:70px}
#devb{position:fixed;z-index:4;left:10px;bottom:10px;min-height:44px;padding:0 14px;background:var(--ink);color:var(--lime);font-size:16px}
#devp{position:fixed;z-index:4;left:10px;bottom:62px;width:min(300px,calc(100vw - 20px));max-height:calc(100vh - 80px);max-height:calc(100dvh - 80px);overflow:auto;padding:14px;border:3px solid var(--ink);gap:10px;font-size:15px}
#devp label{display:grid;gap:3px}#devp input,#devp select{width:100%;min-height:48px;border:2px solid #8a7a72;border-radius:14px;padding:6px 12px;background:#fff;font-size:16px}
</style>`);
document.body.insertAdjacentHTML('beforeend',`<button id="devb" aria-expanded="false" aria-controls="devp">DEV</button>
<section class="card" id="devp" lang="fr" dir="ltr" aria-label="Mode développeur" hidden>
<p id="devi" role="status"></p>
<button class="main" id="devr">Jouer / rejouer</button>
<label>Date à tester<input type="date" id="devd" min="${iso(0)}" max="${iso(D.today()+MAX)}"></label>
<label>Thème à tester<select id="devt"></select></label>
<button id="devn">Revenir à aujourd'hui</button>
<button id="deva">Ajouter 20 000 d'aura et 1 000 jetons de test</button>
<button id="devx">Effacer mes données de test</button>
</section>`);
const $=i=>document.getElementById(i),b=$('devb'),p=$('devp');
const info=m=>{const d=D.day();$('devi').textContent=m||'Partie #'+d+' : '+D.theme(d);$('devd').value=iso(d);
 $('devt').replaceChildren(...[0,1,2,3,4,5,6].map(j=>new Option(D.theme(d-D.jour(d)+j),j)));$('devt').value=D.jour(d)};
const open=o=>{p.hidden=!o;b.setAttribute('aria-expanded',o);if(o)info()};
b.onclick=()=>open(p.hidden);
addEventListener('keydown',e=>{if(e.key==='Escape'&&!p.hidden){open(false);b.focus()}});
$('devr').onclick=()=>{open(false);D.play()};
$('devd').onchange=e=>{const d=num(e.target.value);if(Number.isFinite(d))D.go(Math.max(0,Math.min(D.today()+MAX,d)));info()};
// Un thème charge son jour, dans la semaine de la date testée
$('devt').onchange=e=>{const d=D.day();D.go(d-D.jour(d)+ +e.target.value);info()};
$('devn').onclick=()=>{D.go(null);info()};
$('deva').onclick=()=>{D.aura(2e4);info('Aura et jetons de test ajoutés.')};
$('devx').onclick=()=>{D.wipe();info('Données de test effacées.')};
if(D.ouvert)open(true);
}
