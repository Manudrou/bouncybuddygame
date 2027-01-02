// Comptes facultatifs : connexion Google par Supabase et sauvegarde du progrès. Chargé par game.js, sauf avec ?dev=1.
// La sauvegarde du jeu reste la clé « maxaura ». Champs ajoutés : id (cette sauvegarde), u (compte), a (statistiques venues
// des autres appareils), cq (parties à envoyer), jp (partie qui compte pour hier, aujourd'hui et demain), jj (jours dont la base a la partie), dbl (jour d'un doublon retiré), vu (empreinte du dernier progrès envoyé), avt (avatar et heure du choix),
// nom ([nom d'utilisateur, date du choix]), ogv (message « Tu es OG » déjà vu). Les règles du nom sont dans pseudos.sql.
// En mode dev, G.get() donne toujours la vraie sauvegarde : la partie de test reste dans game.js.
{
const G=window.AURACOMPTES,SES='maxaura-session';
const TXT={
fr:{c:`Compte`,on:`Compte connecté`,t:`Sauvegarde ta série`,p:`Retrouve ta série, ton record, ton aura et ton avatar sur tous tes appareils. C'est facultatif.`,g:`Continuer avec Google`,priv:`Confidentialité`,x:`Fermer`,who:`Connecté : `,ok:`Progrès sauvegardé`,off:`Hors ligne. Ton progrès est gardé ici et sera envoyé plus tard.`,out:`Se déconnecter`,del:`Supprimer mon compte`,dq:`Supprimer ton compte et tout son progrès, partout ? C'est définitif.`,dy:`Oui, tout supprimer`,no:`Annuler`,iq:`Ce compte a déjà un progrès. Ajouter aussi celui de cet appareil ?`,iy:`Oui, l'ajouter`,in:`Non, ce n'est pas le mien`,err:`Ça n'a pas marché. Réessaie plus tard.`,gone:`Compte supprimé.`,late:`Déconnecté. Le progrès pas encore envoyé partira à ta prochaine connexion ici.`,nt:`Choisis ton nom`,np:`C'est le nom que les autres verront au classement. N'utilise pas ton vrai nom.`,nr:`3 à 15 caractères : lettres sans accent, chiffres et _. Tu pourras le changer dans 30 jours.`,nl:`Ton nom d'utilisateur`,na:`Un autre nom`,ng:`Choisir ce nom`,nm:`Changer de nom`,n0:`Je vérifie...`,n1:`Ce nom est libre`,n2:`Ce nom est déjà pris`,n3:`Ce nom n'est pas permis. Essaie autre chose.`,n4:`Il faut 3 à 15 caractères : lettres sans accent, chiffres et _`,n5:`Impossible de vérifier pour l'instant. Réessaie plus tard.`,nd:`Tu pourras changer de nom à partir du #.`,og:`OG n° @ sur 100`,o1:`Tu es OG n° @ !`,o2:`Ta tuque t'attend dans ton avatar.`,o3:`Voir ma tuque`},
en:{c:`Account`,on:`Account connected`,t:`Save your streak`,p:`Keep your streak, best score, aura and avatar on all your devices. It's optional.`,g:`Continue with Google`,priv:`Privacy`,x:`Close`,who:`Signed in: `,ok:`Progress saved`,off:`Offline. Your progress is kept here and will be sent later.`,out:`Sign out`,del:`Delete my account`,dq:`Delete your account and all its progress, everywhere? This can't be undone.`,dy:`Yes, delete everything`,no:`Cancel`,iq:`This account already has progress. Add this device's progress too?`,iy:`Yes, add it`,in:`No, it's not mine`,err:`That didn't work. Try again later.`,gone:`Account deleted.`,late:`Signed out. Unsent progress will be sent next time you sign in here.`,nt:`Pick your name`,np:`This is the name others will see on the leaderboard. Don't use your real name.`,nr:`3 to 15 characters: letters without accents, numbers and _. You can change it in 30 days.`,nl:`Your username`,na:`Another name`,ng:`Use this name`,nm:`Change name`,n0:`Checking...`,n1:`This name is free`,n2:`This name is taken`,n3:`This name isn't allowed. Try something else.`,n4:`Use 3 to 15 characters: letters without accents, numbers and _`,n5:`Can't check right now. Try again later.`,nd:`You can change your name from #.`,og:`OG #@ of 100`,o1:`You're OG #@!`,o2:`Your beanie is waiting in your avatar.`,o3:`See my beanie`},
es:{c:`Cuenta`,on:`Cuenta conectada`,t:`Guarda tu racha`,p:`Encuentra tu racha, tu récord, tu aura y tu avatar en todos tus dispositivos. Es opcional.`,g:`Continuar con Google`,priv:`Privacidad`,x:`Cerrar`,who:`Conectado: `,ok:`Progreso guardado`,off:`Sin conexión. Tu progreso se queda aquí y se enviará después.`,out:`Cerrar sesión`,del:`Eliminar mi cuenta`,dq:`¿Eliminar tu cuenta y todo su progreso, en todas partes? Es definitivo.`,dy:`Sí, eliminar todo`,no:`Cancelar`,iq:`Esta cuenta ya tiene progreso. ¿Agregar también el de este dispositivo?`,iy:`Sí, agregarlo`,in:`No, no es mío`,err:`No funcionó. Inténtalo más tarde.`,gone:`Cuenta eliminada.`,late:`Sesión cerrada. Lo que falta por enviar saldrá la próxima vez que entres aquí.`,nt:`Elige tu nombre`,np:`Es el nombre que los demás verán en la clasificación. No uses tu nombre real.`,nr:`De 3 a 15 caracteres: letras sin acento, números y _. Podrás cambiarlo en 30 días.`,nl:`Tu nombre de usuario`,na:`Otro nombre`,ng:`Elegir este nombre`,nm:`Cambiar de nombre`,n0:`Comprobando...`,n1:`Este nombre está libre`,n2:`Este nombre ya está usado`,n3:`Este nombre no está permitido. Prueba otro.`,n4:`Usa de 3 a 15 caracteres: letras sin acento, números y _`,n5:`No se puede comprobar ahora. Inténtalo más tarde.`,nd:`Podrás cambiar de nombre a partir del #.`,og:`OG n.º @ de 100`,o1:`¡Eres OG n.º @!`,o2:`Tu gorro te espera en tu avatar.`,o3:`Ver mi gorro`},
pt:{c:`Conta`,on:`Conta conectada`,t:`Salve sua sequência`,p:`Tenha sua sequência, seu recorde, sua aura e seu avatar em todos os seus aparelhos. É opcional.`,g:`Continuar com o Google`,priv:`Privacidade`,x:`Fechar`,who:`Conectado: `,ok:`Progresso salvo`,off:`Sem conexão. Seu progresso fica aqui e será enviado depois.`,out:`Sair da conta`,del:`Excluir minha conta`,dq:`Excluir sua conta e todo o progresso, em todo lugar? Não dá para desfazer.`,dy:`Sim, excluir tudo`,no:`Cancelar`,iq:`Esta conta já tem progresso. Adicionar também o deste aparelho?`,iy:`Sim, adicionar`,in:`Não, não é meu`,err:`Não deu certo. Tente mais tarde.`,gone:`Conta excluída.`,late:`Você saiu. O que falta enviar vai na próxima vez que você entrar aqui.`,nt:`Escolha seu nome`,np:`É o nome que os outros vão ver no ranking. Não use seu nome real.`,nr:`De 3 a 15 caracteres: letras sem acento, números e _. Você poderá mudar em 30 dias.`,nl:`Seu nome de usuário`,na:`Outro nome`,ng:`Usar este nome`,nm:`Mudar de nome`,n0:`Verificando...`,n1:`Este nome está livre`,n2:`Este nome já existe`,n3:`Este nome não é permitido. Tente outro.`,n4:`Use de 3 a 15 caracteres: letras sem acento, números e _`,n5:`Não dá para verificar agora. Tente mais tarde.`,nd:`Você poderá mudar de nome a partir de #.`,og:`OG nº @ de 100`,o1:`Você é OG nº @!`,o2:`Seu gorro espera por você no seu avatar.`,o3:`Ver meu gorro`}};
const T=()=>TXT[G.lang()]||TXT.en;
const ls={get:k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}},set:(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}},del:k=>{try{localStorage.removeItem(k)}catch{}},has:k=>{try{return localStorage.getItem(k)!=null}catch{return false}}};
const uuid=G.uuid;
const clone=o=>JSON.parse(JSON.stringify(o));

// --- Calculs, sans réseau
// Statistiques : langue > thème > compteur. s=1 additionne, s=-1 retire.
const cumul=(a,b,s=1)=>{const o=clone(a||{});for(const[l,cs]of Object.entries(b||{}))for(const[c,ks]of Object.entries(cs))for(const[k,n]of Object.entries(ks)){const t=(o[l]||={})[c]||={},v=(t[k]||0)+s*n;if(v>0)t[k]=v;else delete t[k]}return o};
const contrib=(l,p)=>{const o={[l]:{}};(p.hist||[]).forEach((h,i)=>{const c=String(p.qs[i]).split('|')[0],t=o[l][c]||={},add=(k,n)=>t[k]=(t[k]||0)+n;add('#n',1);add('#a',h.got.length);add('#s',h.gain);add('#w',h.w||0);h.got.forEach(g=>g.k0&&add(g.k0,1))});return o};
// Séries : on réunit les suites de jours qui se touchent, et on garde la plus récente
const serie=xs=>{let r=null;for(const[a,b]of xs.sort((x,y)=>x[0]-y[0]))r=r&&a<=r[1]+1?[r[0],Math.max(r[1],b)]:[a,b];return r};
const suite=o=>o.streak&&o.sd!=null?[[o.sd-o.streak+1,o.sd]]:[];
const records=(a,b)=>{const o={...a};for(const l in b||{})o[l]=Math.max(o[l]||0,b[l]);return o};
const propre=sv=>cumul(sv.st,sv.a,-1);
const AV0='0-1-0-0-0-0';
const aProgres=sv=>!!(sv.streak||sv.av&&sv.av!==AV0||Object.keys(sv.b||{}).length||Object.keys(sv.d||{}).length||Object.keys(sv.st||{}).length);
const vide=sv=>({lang:sv.lang,mute:sv.mute,id:uuid()});
// c : cette partie compte dans l'aura totale (la première du jour)
const partie=(sv,l,p)=>{const q=clone({...p,sid:p.sid||sv.id+l+p.day});delete q.no;q.got=[];return{lang:l,day:p.day,p:q,c:sv.log?.[p.day]===p.score}};
// Aura : un seul score par jour. Si deux appareils en ont un pour le même jour, on garde le plus haut.
const journal=(a,b)=>{const o={...a};for(const[d,s]of Object.entries(b||{}))if(+d>=0&&Number.isFinite(s))o[d]=Math.max(o[d]||0,s);return o};
// Note l'heure de chaque changement d'avatar : le choix le plus récent gagne
const dateAv=sv=>{if(sv.av&&sv.av!==sv.avt?.[0])sv.avt=[sv.av,sv.avt?Date.now():sv.av===AV0?0:1]};
const progres=sv=>({b:sv.b||{},streak:sv.streak||0,sd:sv.sd??null,st:propre(sv),log:sv.log||{},avt:sv.avt,...(sv.j?{}:{q:sv.q||[]}),...(sv.ogv?{ogv:1}:{})});
const empreinte=o=>{const s=JSON.stringify(o);let h=5381;for(let i=0;i<s.length;i++)h=h*33+s.charCodeAt(i)|0;return s.length+'.'+h};
const attente=sv=>{dateAv(sv);return!!sv.cq?.length||empreinte(progres(sv))!==sv.vu};
// Remplit la file avec les dernières parties gardées sur l'appareil. La première jouée du jour passe devant : une seule comptera.
const file=sv=>{sv.cq||=[];for(const[l,p]of Object.entries(sv.d||{}))if(p?.day!=null&&p.hist){p.sid||=sv.id+l+p.day;if(!sv.cq.some(x=>x.lang===l&&x.day===p.day))sv.cq.push(partie(sv,l,p))}sv.cq.sort((x,y)=>x.day-y.day||y.c-x.c)};

// --- Client Supabase, chargé seulement si un compte est utilisé
let db=null,dbP=null,user=null,etat='',ask=null,msg='',og1=0;
const client=()=>dbP||=new Promise((ok,ko)=>{const s=document.createElement('script');s.src='supabase.js?v=2.121.0';s.onload=()=>{
 db=window.supabase.createClient(COMPTES.url,COMPTES.key,{auth:{flowType:'pkce',storageKey:SES,detectSessionInUrl:false},global:{fetch:(u,o={})=>fetch(u,o.signal?o:{...o,signal:AbortSignal.timeout(8000)})}});
 // Pas d'appel Supabase dans ce rappel : on sort d'abord de la fonction
 db.auth.onAuthStateChange((e,s)=>setTimeout(()=>{if(e==='SIGNED_OUT'&&!ls.has(SES))detache();else if(s&&s.user.id!==user?.id){user=s.user;entre()}},0));
 ok(db)};s.onerror=()=>{dbP=null;s.remove();ko(Error('supabase.js'))};document.body.append(s)});
const lire=async q=>{const{data,error}=await q;if(error)throw error;return data};
const refus=e=>/^(22|23514)/.test(e?.code||'')||e?.code==='42501'&&/row-level/.test(e.message);// ligne refusée pour de bon : inutile de la renvoyer
const verrou=f=>navigator.locks?navigator.locks.request('maxaura-synchro',f):f();

// Une partie par jour et par compte, toutes langues confondues : la première reçue par la base (partie-unique.sql).
const premiere=async d=>(await lire(db.from('comptes_parties').select('lang,partie').eq('day',d).order('cree').limit(1)))[0];
// Garde la partie qui compte pour ce jour. Si elle vient de cet appareil, sa copie d'ici est plus complète (mots refusés).
const copie=(sv,{lang:l,partie:p})=>{if(!Array.isArray(p?.hist)||!Array.isArray(p.qs))return null;const m=Object.values(sv.d||{}).find(x=>x.sid&&x.sid===p.sid);return{...(m||p),l}};
const retient=(sv,d,x)=>{const p=copie(sv,x);if(p)(sv.jp||={})[d]=p};
// Ce doublon ne compte pas : il sort des statistiques et du record, et l'aura du jour redevient celle de la première partie (g).
function retire(sv,x,g){const n=+g.partie.score||0,b=sv.b||{};
 sv.st=cumul(sv.st,contrib(x.lang,x.p),-1);
 if('rb'in x.p&&b[x.lang]<=x.p.score){if(x.p.rb)b[x.lang]=x.p.rb;else delete b[x.lang]}
 if(sv.log){sv.tot+=n-(sv.log[x.day]||0);sv.log[x.day]=n}for(const z of sv.q||[])if(z[0]===x.day)z[1]=n;
 sv.dbl=x.day;retient(sv,x.day,g)}
// Envoie les parties en attente. fini : la dernière partie n'attend plus de réponse cherchée sur le web (voir G.fin).
let fini=Promise.resolve();
async function envoieParties(sv){
 await fini;
 for(const x of[...(sv.cq||[])]){let g=null;
  try{await lire(db.from('comptes_parties').upsert({lang:x.lang,day:x.day,partie:x.p},{onConflict:'user_id,lang,day',ignoreDuplicates:true}).select('day'));
   g=await premiere(x.day)}
  catch(e){if(!refus(e))throw e}
  if(g&&g.partie.sid!==x.p.sid)retire(sv,x,g);
  sv.cq=sv.cq.filter(y=>y!==x&&y.p.sid!==x.p.sid)}
}
async function envoieProgres(sv){
 dateAv(sv);const envoi=progres(sv),v=empreinte(envoi);
 const r=await lire(db.from('comptes_progres').update({progres:envoi}).eq('sauvegarde',sv.id).select('sauvegarde'));
 if(!r.length)await lire(db.from('comptes_progres').insert({sauvegarde:sv.id,progres:envoi})).catch(e=>{if(!refus(e))throw e});
 sv.vu=v;
}
const lignes=()=>lire(db.from('comptes_progres').select('sauvegarde,progres'));
// Aura et avatar venus des autres appareils
function recoitAura(sv,autres){
 dateAv(sv);const ps=autres.map(r=>r.progres);
 sv.log=ps.reduce((o,p)=>journal(o,p.log),sv.log||{});
 for(const{avt:x}of ps)if(typeof x?.[0]==='string'&&x[1]>(sv.avt?.[1]||0)){sv.av=avOk(x[0]).join('-');sv.avt=[sv.av,x[1]]}
 // Sans place au classement, l'aura totale est la somme des jours. Avec une place, c'est le classement qui la donne.
 if(sv.j)return;
 const js=new Set([...sv.q||[],...ps.flatMap(p=>p.q||[])].map(x=>+x[0]));sv.q=[...js].filter(d=>sv.log[d]!=null).sort((a,b)=>a-b).slice(-30).map(d=>[d,sv.log[d]]);
 sv.tot=Object.values(sv.log).reduce((t,x)=>t+x,0);
}
async function recoit(sv){
 const j=G.today();
 const[rows,dates,parties]=await Promise.all([lignes(),lire(db.from('comptes_parties').select('day').order('day',{ascending:false}).limit(1000)),lire(db.from('comptes_parties').select('lang,day,partie').in('day',[j-1,j,j+1]).order('cree'))]);
 const autres=rows.filter(r=>r.sauvegarde!==sv.id),a=autres.reduce((s,r)=>cumul(s,r.progres.st),{});
 sv.st=cumul(propre(sv),a);sv.a=a;recoitAura(sv,autres);
 for(const{progres:p}of autres)sv.b=records(sv.b,p.b);if(rows.some(r=>r.progres.ogv))sv.ogv=1;
 const s=serie([...suite(sv),...rows.flatMap(r=>suite(r.progres)),...dates.map(x=>[x.day,x.day])]);if(s){sv.sd=s[1];sv.streak=s[1]-s[0]+1}
 sv.jj=[...new Set(dates.map(x=>x.day))];sv.jp={};for(const x of parties)if(!sv.jp[x.day])retient(sv,x.day,x);
}
let cours=null,frais=0,encore=0;
// Après une panne, on réessaie chaque minute tant que la page est ouverte
const panneNet=()=>{etat='off';clearTimeout(encore);encore=setTimeout(()=>relance(),6e4)};
const synchro=()=>cours||=verrou(async()=>{
 const sv=G.get();if(!db||!user||sv.u!==user.id)return false;
 // Une partie finie pendant l'échange est envoyée avant le progrès : on ne publie jamais un score peut-être en double
 try{do{await envoieParties(sv);await recoit(sv)}while(sv.cq?.length);await envoieProgres(sv);etat='ok';frais=Date.now()}
 catch(e){panneNet();if(e?.code==='23503'){await disparu();return false}}
 if(G.get()===sv){G.store();G.show()}vue();return etat==='ok'}).finally(()=>{cours=null;if(etat==='ok')lisNom()});
// --- Nom d'utilisateur : un seul par compte. La base décide ; ici, on le lit et on le propose.
let vu1='home',sansNom=false,plusTard=false,classe=null;
async function lisNom(){const sv=G.get();if(!user||sv.u!==user.id)return;
 try{const[r]=await lire(db.from('pseudos').select('nom,change'));if(G.get()!==sv)return;
  sansNom=!r;const n=r?[r.nom,r.change]:undefined;if(JSON.stringify(n)!==JSON.stringify(sv.nom)){if(n)sv.nom=n;else delete sv.nom;G.store();vue()}}catch{return}
 // Première synchro de la page : le classement dit si ce compte y est déjà
 if(SUIVI.url&&classe!==user.id){classe=user.id;G.push()}
 demandeNom()}
// L'écran attend l'accueil et la fin des autres questions. Après une panne, il laisse jouer jusqu'au prochain chargement.
const demandeNom=()=>{if(sansNom&&!plusTard&&!ask&&vu1==='home'&&G.get().u&&!$('cpn').open){$('cpd').close();ouvreNom(true)}};
// « Tu es OG n° 12 ! » : une seule fois par compte, sur l'accueil et jamais pendant une partie. « Déjà vu » (ogv) part avec le progrès, pour les autres appareils :
// on attend donc d'avoir reçu le leur (etat).
const annonce=()=>{const sv=G.get(),n=G.og?.();if(!n||sv.ogv||etat!=='ok'||!user||sv.u!==user.id||ask||sansNom||!G.libre()||document.hidden||document.querySelector('dialog[open]'))return;
 sv.ogv=1;G.store();msg='';conf=false;og1=n;ouvre()};
const MOTS=[['Turbo','Mega','Super','Ninja','Cosmo','Pixel','Disco','Funky','Zippy','Happy','Lucky','Jumbo','Robo','Magic'],['Panda','Koala','Taco','Mango','Banana','Pizza','Lama','Gecko','Dino','Yeti','Kiwi','Robot','Donut','Zebra','Cactus','Avocado','Samurai','Dragon','Waffle','Pickle']];
const hasard=n=>crypto.getRandomValues(new Uint32Array(1))[0]%n,nomHasard=()=>MOTS[0][hasard(14)]+MOTS[1][hasard(20)]+(10+hasard(90));
const verifie=n=>lire(db.rpc('pseudo_verifie',{n}));
let essai=0;
function ouvreNom(premier){
 const t=T(),d=$('cpn'),i=el('input','',{id:'cni',maxLength:15,autocomplete:'off',spellcheck:false,dir:'ltr'}),m=el('p','',{id:'cnm'}),ok=el('button',t.ng,{className:'main',type:'submit'}),autre=el('button',t.na,{type:'button'}),f=el('form');
 i.setAttribute('autocapitalize','off');i.setAttribute('aria-describedby','cnm');m.setAttribute('role','status');
 const dit=(k,c)=>{m.textContent=t[k];m.className=c||''},bon=()=>/^[A-Za-z0-9_]{3,15}$/.test(i.value);
 const panne=()=>{dit('n5','non');fin.textContent=t.x;fin.onclick=()=>{plusTard=true;d.close()}};
 const regarde=async(attends)=>{const k=++essai,n=i.value;ok.disabled=true;if(!bon()){dit('n4',n?'non':'');return}dit('n0');
  await new Promise(r=>setTimeout(r,attends));if(k!==essai)return;ok.disabled=false;
  try{const e=await verifie(n);if(k!==essai)return;ok.disabled=e!=='libre';dit(e==='libre'?'n1':e==='pris'?'n2':'n3',e==='libre'?'oui':'non')}catch{if(k===essai)panne()}};
 const propose=async()=>{const k=++essai;ok.disabled=true;dit('n0');let n;
  try{for(let x=0;x<5;x++){n=nomHasard();const e=await verifie(n);if(k!==essai)return;if(e==='libre'){i.value=n;ok.disabled=false;dit('n1','oui');return}}i.value=n;regarde(0)}catch{if(k===essai)panne()}};
 // Première fois : pas de « plus tard », mais on peut sortir du compte
 const fin=el('button',premier?t.out:t.no,{type:'button',onclick:async()=>{if(!premier)return d.close();fin.disabled=true;sansNom=false;await sort();d.close()}});
 i.oninput=()=>regarde(350);autre.onclick=propose;
 f.onsubmit=async e=>{e.preventDefault();if(ok.disabled||!bon())return;const k=++essai,uid=user?.id;ok.disabled=true;dit('n0');
  try{const r=await lire(db.rpc('pseudo_choisir',{n:i.value})),sv=G.get();if(sv.u!==uid)return;
   if(r.nom){sv.nom=[r.nom,r.change];sansNom=false;G.store()}
   if(r.etat==='ok'||r.etat==='attente'){d.close();vue();/* la base vient peut-être de donner une place OG */if(SUIVI.url)G.push();G.rang();return}
   if(k===essai)dit(r.etat==='pris'?'n2':'n3','non')}
  catch(e){if(e?.code==='23503'){sansNom=false;d.close();disparu();return}if(k===essai){ok.disabled=false;panne()}}};
 const l=el('label',t.nl);l.append(i);f.append(l,m,ok,autre);
 d.replaceChildren(el('h2',premier?t.nt:t.nm,{id:'cnh'}),el('p',t.np),f,el('p',t.nr,{className:'small'}),fin);
 dit('n0');ok.disabled=true;d.dataset.p=premier?1:'';d.showModal();if(premier)propose();else{i.value=G.get().nom?.[0]||'';dit('n4');i.focus();i.select()}
}
// 23503 : le compte n'existe plus, supprimé depuis un autre appareil. On efface aussi la copie d'ici.
async function disparu(){const id=user?.id||G.get().u;oublie(id);await db.auth.signOut({scope:'local'}).catch(()=>{});ls.del(SES);vue();quitte()}

// --- Entrer et sortir d'un compte
const garde=(sv,uid)=>{if(attente(sv))ls.set('maxaura-u-'+uid,sv);else ls.del('maxaura-u-'+uid)};
const invite=()=>{const sv=G.get(),i=ls.get('maxaura-invite');ls.del('maxaura-invite');G.set(i?{...i,lang:sv.lang,mute:sv.mute}:vide(sv));G.store();G.show()};
const oublie=id=>{user=null;window.TABLEAU?.ferme();etat='';sansNom=false;classe=null;ls.del('maxaura-u-'+id);const i=ls.get('maxaura-ids')||{},ps=ls.get('maxaura-parties');if(ps?.[i[id]]){delete ps[i[id]];ls.set('maxaura-parties',ps)}delete i[id];ls.set('maxaura-ids',i);if(G.get().u)invite();vue()};
function detache(){const sv=G.get();user=null;window.TABLEAU?.ferme();etat='';ask=null;sansNom=false;classe=null;$('cpn').close();if(sv.u){garde(sv,sv.u);invite()}vue();if(!ls.has(SES))quitte()}
// --- Mode développeur : est_dev() (developpeurs.sql) dit si le compte connecté y a droit. Aucun compte n'est écrit ici.
let droit='',vuDev='',reponse=null;
const quitte=()=>{if(G.dev)G.modeDev()};
// Demandé une fois, à l'ouverture du menu Compte ou au début d'une partie. Rend vrai ou faux. Après une panne (null), rien ne s'affiche et on redemande plus tard.
const regardeDev=()=>{const id=user?.id;if(!id)return Promise.resolve(null);if(vuDev===id)return reponse;vuDev=id;
 return reponse=(async()=>{try{const oui=await lire(db.rpc('est_dev'))===true;if(user?.id!==id)return null;if(oui){droit=id;G.horsStats();vue()}return oui}catch{vuDev='';return null}})()};
// --- Page Stats : tableau.js, chargé seulement au clic. La base vérifie encore est_dev() avant de donner les chiffres (stats.sql).
let page=null;
async function ouvreStats(){const id=user?.id;msg='';
 try{await(page||=new Promise((ok,ko)=>{const s=document.createElement('script');s.src='tableau.js?v=20270101a';s.onload=ok;s.onerror=()=>{page=null;s.remove();ko(Error('tableau.js'))};document.body.append(s)}))}catch{msg=T().err;ouvre();return}
 if(id&&user?.id===id)window.TABLEAU.ouvre({auj:G.today(),lis:()=>lire(db.rpc('stats_lire')),jour:async(l,d)=>(await lire(db.rpc('day',{l,d,q:null})))?.q})}
// Mode actif : la base confirme à chaque chargement, pour le compte qui l'a activé. Sinon, retour au mode normal.
async function confirme(){const id=user.id;
 if(id===G.dev){if(droit===id)return true;
  try{if(await lire(db.rpc('est_dev'))===true&&user?.id===id){droit=vuDev=id;reponse=Promise.resolve(true);G.horsStats();G.panneau();vue();return true}}catch{}}
 quitte();return false}

let entree=null;
const entre=()=>entree||=(async()=>{
 if(G.dev&&!await confirme())return;
 const uid=user.id;let sv=G.get();
 if(sv.u===uid){await synchro();return}
 if(sv.u){garde(sv,sv.u);invite();sv=G.get()}
 try{
  // Progrès resté ici après une déconnexion hors ligne
  const reste=ls.get('maxaura-u-'+uid);if(reste?.u===uid){await envoieParties(reste);await envoieProgres(reste);ls.del('maxaura-u-'+uid)}
  const rows=await lignes(),deja=rows.length||(await lire(db.from('comptes_parties').select('day').limit(1))).length;
  let oui=true;
  if(aProgres(sv)&&deja&&!rows.some(r=>r.sauvegarde===sv.id)){oui=await new Promise(r=>{ask=r;ouvre()});ask=null}
  if(user?.id!==uid)return;sv=G.get();
  if(oui&&aProgres(sv)){file(sv);sv.u=uid;sv.a={};delete sv.vu}
  else{if(aProgres(sv))ls.set('maxaura-invite',sv);
   // On reprend la sauvegarde que ce navigateur avait déjà pour ce compte
   const id=ls.get('maxaura-ids')?.[uid],r=rows.find(r=>r.sauvegarde===id);
   G.set({...vide(sv),...(r?{id,st:r.progres.st,b:r.progres.b||{},log:r.progres.log||{},avt:r.progres.avt,av:r.progres.avt?.[0],tot:0,q:r.progres.q||[]}:{}),u:uid,a:{},cq:[]})}
  const n=G.get();ls.set('maxaura-ids',{...ls.get('maxaura-ids'),[uid]:n.id});G.store();su();
 }catch{panneNet();vue();return}
 await synchro()})().finally(()=>entree=null);
async function connecte(){msg='';try{await client();ls.set('maxaura-retour',1);const{error}=await db.auth.signInWithOAuth({provider:'google',options:{redirectTo:location.origin+location.pathname.replace(/index\.html$/,''),queryParams:{prompt:'select_account'}}});if(error)throw error}catch{msg=T().err;ouvre()}}
async function sort(){const sv=G.get(),id=user?.id||sv.u;if(sv.u&&db)await Promise.race([synchro(),new Promise(r=>setTimeout(r,5000))]);
 const retard=attente(sv);detache();await db?.auth.signOut({scope:'local'}).catch(()=>{});ls.del(SES);msg=retard&&id?T().late:'';vue();quitte()}
async function supprime(){try{const id=user.id;
 await lire(db.rpc('supprimer_mon_compte'));oublie(id);await db.auth.signOut({scope:'local'}).catch(()=>{});ls.del(SES);msg=T().gone;quitte()}catch{msg=T().err}conf=false;vue()}

// --- Affichage
const $=i=>document.getElementById(i),LOGO='<svg viewBox="0 0 48 48" width="22" height="22" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59a14.5 14.5 0 0 1 0-9.18l-7.98-6.19a24 24 0 0 0 0 21.56l7.98-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>';
document.head.insertAdjacentHTML('beforeend',`<style>
.gg{display:flex;align-items:center;justify-content:center;gap:10px;width:100%;background:#fff;border:2px solid #8a7a72}
#cpb{background:none;min-height:44px;font-size:15px;text-decoration:underline;justify-self:center}
#cpe{display:grid;gap:10px;border:3px solid var(--ink);border-radius:18px;padding:14px}
.lien{font-size:15px;color:inherit;justify-self:center;min-height:44px;display:inline-flex;align-items:center}
#cpd,#cpn{border:3px solid var(--ink);width:min(420px,calc(100vw - 32px));max-height:calc(100vh - 32px);max-height:calc(100dvh - 32px);overflow:auto;color:var(--ink)}#cpd:not([open]),#cpn:not([open]){display:none}#cpd::backdrop,#cpn::backdrop{background:#0009}#cpd p,#cpn p{overflow-wrap:anywhere}
#cpn form{display:grid;gap:10px}#cpn label{display:grid;gap:4px;font-weight:800}#cni{width:100%;min-height:52px;border:3px solid var(--ink);border-radius:14px;padding:6px 14px;background:#fff;color:var(--ink);font:inherit;font-size:20px;text-align:left}#cnm{min-height:1.5em;font-weight:800}#cnm.oui{color:#0a6b2d}#cnm.non{color:#b00d33}#cpn button:disabled{opacity:.5}
</style>`);
$('stats').insertAdjacentHTML('afterend','<button id="cpb" aria-haspopup="dialog"></button>');
$('cd').insertAdjacentHTML('beforebegin','<div id="cpe" hidden></div>');
document.body.insertAdjacentHTML('beforeend','<dialog class="card" id="cpd" aria-labelledby="cph"></dialog><dialog class="card" id="cpn" aria-labelledby="cnh"></dialog>');
const el=(t,x,o={})=>Object.assign(document.createElement(t),{textContent:x??''},o);
const google=()=>{const b=el('button','',{className:'gg',type:'button',onclick:e=>{e.currentTarget.disabled=true;connecte().finally(()=>b.disabled=false)}});b.innerHTML=LOGO;b.append(el('span',T().g));return b};
const priv=()=>el('a',T().priv,{href:'confidentialite.html?lang='+G.lang(),className:'lien'});
let conf=false;
const ouvre=()=>{vue();const d=$('cpd');if(!d.open)d.showModal();regardeDev()};
function vue(v){
 if(v){vu1=v;if(v==='home')setTimeout(sansNom?demandeNom:annonce,0)}
 const t=T(),sv=G.get(),on=!!(user||sv.u);dateAv(sv);
 // Un avatar changé ou un classement rejoint part au retour à l'accueil. Après une panne, on attend la prochaine relance.
 if(v==='home'&&user&&sv.u&&etat==='ok'&&!cours&&attente(sv))setTimeout(synchro,0);
 const b=$('cpb'),bt=on?t.on:t.c;if(b.textContent!==bt)b.textContent=bt;
 if(v==='play'||v==='res')return;
 const e=$('cpe');e.hidden=on;if(!on)e.replaceChildren(el('b',t.t),el('p',t.p,{className:'small'}),google(),priv());
 const d=$('cpd'),h=el('h2',on?t.c:t.t,{id:'cph'}),x=[h],ferme=()=>el('button',t.x,{onclick:()=>d.close()}),s=x=>el('p',x,{className:'small'});
 if(ask)x.push(el('p',t.iq),el('button',t.iy,{className:'main',onclick:()=>{ask(true);d.close()}}),el('button',t.in,{onclick:()=>{ask(false);d.close()}}));
 else if(on&&og1){h.textContent=t.o1.replace('@',og1);x.push(el('p',t.o2),el('button',t.o3,{className:'main',onclick:()=>{d.close();G.tuque()}}),ferme())}
 else if(on&&conf)x.push(el('p',t.dq),el('button',t.dy,{style:'background:#d3123f;color:#fff',onclick:e=>{e.currentTarget.disabled=true;supprime()}}),el('button',t.no,{onclick:()=>{conf=false;msg='';vue()}}));
 else if(on){if(sv.nom)x.push(s(t.who+'\u2068'+sv.nom[0]+'\u2069'));if(user&&G.og?.())x.push(el('p',t.og.replace('@',G.og()),{id:'cpo'}));if(user&&(sv.nom||sansNom)){const le=sv.nom?Date.parse(sv.nom[1])+2592e6:0;x.push(le>Date.now()?s(t.nd.replace('#',new Date(le).toLocaleDateString(G.lang(),{day:'numeric',month:'long',year:'numeric'}))):el('button',sv.nom?t.nm:t.nt,{onclick:()=>{d.close();ouvreNom(false)}}))}
  const m=etat==='ok'&&!attente(sv)?t.ok:etat==='off'||!navigator.onLine?t.off:'...';x.push(s(m),el('button',t.out,{onclick:e=>{e.currentTarget.disabled=true;sort()}}));if(user)x.push(el('button',t.del,{onclick:()=>{conf=true;msg='';vue()}}));
  if(user&&droit===user.id)x.push(el('button','Stats',{id:'cps',lang:'fr',dir:'ltr',onclick:()=>{d.close();ouvreStats()}}),el('button',G.dev?'Mode dev : désactiver':'Mode dev : activer',{id:'cpm',lang:'fr',dir:'ltr',onclick:()=>G.modeDev(G.dev?'':user.id)}));
  x.push(priv(),ferme())}
 else x.push(el('p',t.p),google(),priv(),ferme());
 if(msg)x.splice(1,0,el('p',msg,{role:'status'}));
 d.replaceChildren(...x);if(d.open)regardeDev()}
$('cpb').onclick=()=>{msg='';conf=false;og1=0;ouvre()};
$('cpd').addEventListener('close',()=>{if(og1){og1=0;vue();synchro()}else setTimeout(annonce,0)});
// La question d'import attend une vraie réponse
$('cpd').addEventListener('cancel',e=>{if(ask)e.preventDefault()});

// Au premier choix, la touche Échap ne ferme pas l'écran
$('cpn').addEventListener('cancel',e=>{if($('cpn').dataset.p)e.preventDefault()});
$('cpn').addEventListener('close',()=>{essai++;setTimeout(sansNom?demandeNom:annonce,0)});

// --- Branchements avec le jeu
G.vue=vue;
// Pour les stats anonymes : ce compte est-il développeur ? Vrai, faux, ou null si on ne sait pas (hors ligne).
G.estDev=async()=>{await connu;return regardeDev()};
// Pour le classement : la connexion n'est donnée que si la sauvegarde affichée est bien celle du compte, et jamais à un autre projet Supabase
const site=u=>u.replace(/\/$/,'');
G.jeton=async()=>{if(!db||!user||G.get().u!==user.id||site(SUIVI.url)!==site(COMPTES.url))return null;return(await db.auth.getSession()).data.session?.access_token||null};
G.nom=()=>G.get().u?G.get().nom?.[0]:undefined;
G.titre=()=>G.get().u?T().nt:T().c;
G.ouvre=()=>{msg='';conf=false;og1=0;if(G.get().u&&sansNom)ouvreNom(false);else ouvre()};
// Une réponse encore cherchée sur le web peut ajouter des points juste après la fin. On attend sa réponse (cherche), 7 s au plus,
// pour que le score enregistré soit celui affiché. La partie est déjà dans la file : rien n'est perdu si la page se ferme.
G.fin=(l,p,cherche)=>{const sv=G.get();p.sid=sv.id+l+p.day;if(!sv.u)return;(sv.cq||=[]).push(partie(sv,l,p));
 fini=Promise.race([cherche,new Promise(r=>setTimeout(r,7e3))]).then(()=>{const s=G.get(),i=(s.cq||[]).findIndex(x=>x.p.sid===p.sid);if(i>=0&&s.cq[i].p.score!==p.score){s.cq[i]=partie(s,l,p);G.store()}});
 setTimeout(synchro,0)};
// Avant une partie : le compte en a-t-il déjà une ce jour-là ? Une seule petite demande, dès que la connexion est connue.
let su;const connu=new Promise(r=>su=r);
G.verifie=async d=>{await connu;const sv=G.get();if(!user||sv.u!==user.id)return;const x=await premiere(d);if(x&&G.get()===sv){retient(sv,d,x);G.store()}};
// Une ancienne partie, pour « Revoir » dans le calendrier : lue au clic, avec la session du joueur, et jamais gardée ici. La première reçue si ce jour en a plusieurs.
// null : la base n'en a pas. Erreur : panne de réseau, ou ce n'est plus le même compte.
G.partie=async d=>{const uid=G.get().u,bon=()=>{if(!user||user.id!==uid||G.get().u!==uid)throw Error('compte')};
 await connu;if(!user&&ls.has(SES))await demarre();bon();
 const[x]=await lire(db.from('comptes_parties').select('lang,partie').eq('user_id',uid).eq('day',d).order('cree').limit(1));bon();return x?copie(G.get(),x):null};
// Pour le classement : essaie d'envoyer les parties en attente. S'il en reste, le classement repartira après le prochain envoi réussi.
G.envoie=async()=>{await synchro().catch(()=>{});if(G.get().cq?.length)classe=null};
const relance=()=>{if(user&&!ls.has(SES))detache();else if(user&&!document.hidden&&Date.now()-frais>3e4)entre();else if(!user&&ls.has(SES))demarre()};
addEventListener('online',()=>{frais=0;relance()});document.addEventListener('visibilitychange',relance);
// Autre onglet : on reprend sa sauvegarde pour ne pas l'écraser
addEventListener('storage',e=>{if(e.key==='maxaura'&&e.newValue){try{G.set(JSON.parse(e.newValue))}catch{return}G.show();vue();if(G.get().u)relance()}});

async function demarre(){
 const sv=G.get(),u=new URL(location.href),code=u.searchParams.get('code'),ko=u.searchParams.get('error'),retour=ls.has('maxaura-retour');
 if(!sv.id){sv.id=uuid();G.store()}
 ls.del('maxaura-retour');G.arrive=retour&&!!code;// retour de Google : la session n'est pas encore écrite
 if(retour&&(code||ko)){for(const k of['code','error','error_code','error_description','state'])u.searchParams.delete(k);u.hash='';history.replaceState(null,'',u)}
 if(!ls.has(SES)&&!(retour&&code)){if(sv.u)detache();if(retour&&ko){msg=T().err;ouvre()}vue();return}
 vue();
 try{await client();
  if(retour&&code){const{error}=await db.auth.exchangeCodeForSession(code);if(error){msg=T().err;ouvre()}}
  const{data}=await db.auth.getSession();
  if(data.session){user=data.session.user;if(G.get().u===user.id)su();vue();await entre()}
  else if(!ls.has(SES))detache();else{panneNet();vue()}
 }catch{panneNet();vue()}}
demarre().finally(()=>{G.arrive=false;su();if(!user)quitte()});
}
