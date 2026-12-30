// Bruitages de Bouncy Buddy, synthétisés par le navigateur (aucun fichier audio).
// Ambiance « dans un nuage » : ondes douces, attaque lente, aigus coupés et beaucoup d'écho.
const SON=(()=>{
 const f=n=>440*2**((n-69)/12);
 // Écho long et feutré, fabriqué avec du bruit qui s'éteint
 const nuage=c=>{const n=c.sampleRate*2.6|0,b=c.createBuffer(2,n,c.sampleRate);for(let k=0;k<2;k++){const d=b.getChannelData(k);let y=0;for(let i=0;i<n;i++){const p=i/n;y+=((Math.random()*2-1)-y)*(.34-.26*p);d[i]=y*(1-p)**2.6*Math.min(1,i/(c.sampleRate*.02))}}return b};
 const chaine=c=>{const e=c.createGain(),lp=c.createBiquadFilter(),sec=c.createGain(),rev=c.createConvolver(),mou=c.createGain(),fin=c.createDynamicsCompressor();lp.type='lowpass';lp.frequency.value=2100;lp.Q.value=.3;e.gain.value=.42;sec.gain.value=.55;rev.buffer=nuage(c);mou.gain.value=1.5;e.connect(lp);lp.connect(sec).connect(fin);lp.connect(rev).connect(mou).connect(fin);fin.connect(c.destination);return e};
 // Une note ronde : deux sinus à peine désaccordés, qui gonflent puis s'effacent
 const note=(c,x,n,t,d,v,n2=n,a=.03)=>{for(const k of[-4,4]){const o=c.createOscillator(),g=c.createGain();o.type='sine';o.detune.value=k;o.frequency.setValueAtTime(f(n),t);if(n2!==n)o.frequency.exponentialRampToValueAtTime(f(n2),t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v/2,t+a);g.gain.setTargetAtTime(0,t+a+d*.15,d*.32);o.connect(g).connect(x);o.start(t);o.stop(t+a+d*2)}};
 const souffle=(c,x,t,d,v,h1,h2)=>{const n=c.sampleRate*d|0,b=c.createBuffer(1,n,c.sampleRate),w=b.getChannelData(0);for(let i=0;i<n;i++)w[i]=Math.random()*2-1;const s=c.createBufferSource(),q=c.createBiquadFilter(),g=c.createGain();s.buffer=b;q.type='bandpass';q.Q.value=.8;q.frequency.setValueAtTime(h1,t);q.frequency.exponentialRampToValueAtTime(h2,t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+d*.4);g.gain.linearRampToValueAtTime(0,t+d);s.connect(q).connect(g).connect(x);s.start(t)};
 const monte=(ns,e,v,d=.5)=>(c,x,t)=>ns.forEach((n,i)=>note(c,x,n,t+i*e,d,v));
 const FX={
  // Bravo : des notes qui montent, plus nombreuses quand la réponse est rare
  bien0:monte([72,79],.09,.13),bien1:monte([72,76,79],.09,.13),bien2:monte([72,76,79,84],.09,.13),
  bien3:(c,x,t)=>{monte([72,76,79,84,88],.09,.12,.7)(c,x,t);note(c,x,60,t,1.2,.12,60,.15)},
  legende:(c,x,t)=>{souffle(c,x,t,1.1,.1,500,2600);monte([67,72,76,79,84,88,91],.1,.12,.9)(c,x,t+.1);for(const n of[48,60,67])note(c,x,n,t+.1,2,.1,n,.35)},
  bravo:(c,x,t)=>{for(const n of[60,64,67])note(c,x,n,t,1,.09,n,.12);for(const n of[65,69,72])note(c,x,n,t+.42,1,.09,n,.12);for(const n of[67,72,76,79])note(c,x,n,t+.84,1.7,.09,n,.12);monte([84,88,91],.13,.07,.8)(c,x,t+1)},
  // Raté : trois petites chutes molles, tirées au hasard
  rate0:(c,x,t)=>{note(c,x,67,t,.3,.14,63);note(c,x,62,t+.24,.6,.14,55)},
  rate1:(c,x,t)=>{for(let i=0;i<4;i++)note(c,x,70-i*2,t+i*.14,.2,.12,67-i*2)},
  rate2:(c,x,t)=>note(c,x,64,t,.85,.17,50,.06),
  triste:(c,x,t)=>{[[67,63],[65,62],[63,60]].forEach((ns,i)=>ns.forEach(n=>note(c,x,n,t+i*.42,.6,.1,n,.08)));for(const n of[55,59,62])note(c,x,n,t+1.26,1.9,.09,n-1,.15)},
  tic:(c,x,t)=>note(c,x,84,t,.08,.07,84,.008),
  ecrase:(c,x,t)=>{note(c,x,76,t,.35,.16,48,.02);souffle(c,x,t+.05,.5,.12,1600,300)},
  piece:monte([83,90],.1,.13,.7)};
 let c=null,ch=null,mute=false;
 return{
  joue(n){if(mute||!FX[n])return;try{if(!c){c=new(window.AudioContext||window.webkitAudioContext)();ch=chaine(c)}if(c.state==='suspended')c.resume();FX[n](c,ch,c.currentTime+.01)}catch{}},
  rate(){this.joue('rate'+(Math.random()*3|0))},
  options(m){mute=!!m;if(m&&c)c.suspend()},
  // Pour écouter ou mesurer hors du jeu
  bruitages:FX,chaine}})();
