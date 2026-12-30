// Comptes facultatifs : connexion Google par Supabase et sauvegarde du progrès. Chargé par game.js, jamais en mode dev.
// La sauvegarde du jeu reste la clé « maxaura ». Champs ajoutés : id (cette sauvegarde), u (compte), a (statistiques venues
// des autres appareils), cq (parties à envoyer), vu (empreinte du dernier progrès envoyé), avt (avatar et heure du choix),
// jv et jt (place au classement déjà vue par le compte, et depuis quand), jx (places quittées), jo (autres places du joueur).
{
const G=window.AURACOMPTES,SES='maxaura-session';
const TXT={
fr:{c:`Compte`,on:`Compte connecté`,t:`Sauvegarde ta série`,p:`Retrouve ta série, ton record, ton aura et ton avatar sur tous tes appareils. C'est facultatif.`,g:`Continuer avec Google`,priv:`Confidentialité`,x:`Fermer`,who:`Connecté : `,ok:`Progrès sauvegardé`,off:`Hors ligne. Ton progrès est gardé ici et sera envoyé plus tard.`,out:`Se déconnecter`,del:`Supprimer mon compte`,dq:`Supprimer ton compte et tout son progrès, partout ? C'est définitif.`,dy:`Oui, tout supprimer`,no:`Annuler`,iq:`Ce compte a déjà un progrès. Ajouter aussi celui de cet appareil ?`,iy:`Oui, l'ajouter`,in:`Non, ce n'est pas le mien`,err:`Ça n'a pas marché. Réessaie plus tard.`,gone:`Compte supprimé.`,late:`Déconnecté. Le progrès pas encore envoyé partira à ta prochaine connexion ici.`},
en:{c:`Account`,on:`Account connected`,t:`Save your streak`,p:`Keep your streak, best score, aura and avatar on all your devices. It's optional.`,g:`Continue with Google`,priv:`Privacy`,x:`Close`,who:`Signed in: `,ok:`Progress saved`,off:`Offline. Your progress is kept here and will be sent later.`,out:`Sign out`,del:`Delete my account`,dq:`Delete your account and all its progress, everywhere? This can't be undone.`,dy:`Yes, delete everything`,no:`Cancel`,iq:`This account already has progress. Add this device's progress too?`,iy:`Yes, add it`,in:`No, it's not mine`,err:`That didn't work. Try again later.`,gone:`Account deleted.`,late:`Signed out. Unsent progress will be sent next time you sign in here.`},
es:{c:`Cuenta`,on:`Cuenta conectada`,t:`Guarda tu racha`,p:`Encuentra tu racha, tu récord, tu aura y tu avatar en todos tus dispositivos. Es opcional.`,g:`Continuar con Google`,priv:`Privacidad`,x:`Cerrar`,who:`Conectado: `,ok:`Progreso guardado`,off:`Sin conexión. Tu progreso se queda aquí y se enviará después.`,out:`Cerrar sesión`,del:`Eliminar mi cuenta`,dq:`¿Eliminar tu cuenta y todo su progreso, en todas partes? Es definitivo.`,dy:`Sí, eliminar todo`,no:`Cancelar`,iq:`Esta cuenta ya tiene progreso. ¿Agregar también el de este dispositivo?`,iy:`Sí, agregarlo`,in:`No, no es mío`,err:`No funcionó. Inténtalo más tarde.`,gone:`Cuenta eliminada.`,late:`Sesión cerrada. Lo que falta por enviar saldrá la próxima vez que entres aquí.`},
pt:{c:`Conta`,on:`Conta conectada`,t:`Salve sua sequência`,p:`Tenha sua sequência, seu recorde, sua aura e seu avatar em todos os seus aparelhos. É opcional.`,g:`Continuar com o Google`,priv:`Privacidade`,x:`Fechar`,who:`Conectado: `,ok:`Progresso salvo`,off:`Sem conexão. Seu progresso fica aqui e será enviado depois.`,out:`Sair da conta`,del:`Excluir minha conta`,dq:`Excluir sua conta e todo o progresso, em todo lugar? Não dá para desfazer.`,dy:`Sim, excluir tudo`,no:`Cancelar`,iq:`Esta conta já tem progresso. Adicionar também o deste aparelho?`,iy:`Sim, adicionar`,in:`Não, não é meu`,err:`Não deu certo. Tente mais tarde.`,gone:`Conta excluída.`,late:`Você saiu. O que falta enviar vai na próxima vez que você entrar aqui.`},
hi:{c:`अकाउंट`,on:`अकाउंट जुड़ा है`,t:`अपनी स्ट्रीक सेव करो`,p:`अपनी स्ट्रीक, बेस्ट स्कोर, aura और अवतार हर डिवाइस पर पाओ। ये ज़रूरी नहीं है।`,g:`Google के साथ जारी रखें`,priv:`प्राइवेसी`,x:`बंद करो`,who:`साइन इन: `,ok:`प्रोग्रेस सेव हो गई`,off:`ऑफलाइन। प्रोग्रेस यहीं सेव है, बाद में भेज दी जाएगी।`,out:`साइन आउट`,del:`मेरा अकाउंट हटाओ`,dq:`अकाउंट और उसकी सारी प्रोग्रेस हर जगह से हटा दें? ये वापस नहीं आएगी।`,dy:`हाँ, सब हटाओ`,no:`रद्द करो`,iq:`इस अकाउंट में पहले से प्रोग्रेस है। इस डिवाइस की प्रोग्रेस भी जोड़ें?`,iy:`हाँ, जोड़ो`,in:`नहीं, ये मेरी नहीं है`,err:`नहीं हुआ। थोड़ी देर बाद कोशिश करो।`,gone:`अकाउंट हटा दिया गया।`,late:`साइन आउट हो गया। बाकी प्रोग्रेस अगली बार यहाँ साइन इन करने पर भेजी जाएगी।`},
ar:{c:`الحساب`,on:`الحساب متصل`,t:`احفظ أيامك المتتالية`,p:`خلّ أيامك المتتالية ورقمك القياسي والأورا وشخصيتك معك على كل أجهزتك. الأمر اختياري.`,g:`المتابعة باستخدام Google`,priv:`الخصوصية`,x:`إغلاق`,who:`متصل: `,ok:`تم حفظ التقدم`,off:`بدون اتصال. تقدمك محفوظ هنا وسيُرسل لاحقًا.`,out:`تسجيل الخروج`,del:`حذف حسابي`,dq:`حذف حسابك وكل تقدمه من كل مكان؟ لا يمكن التراجع.`,dy:`نعم، احذف كل شيء`,no:`إلغاء`,iq:`في هذا الحساب تقدم سابق. نضيف تقدم هذا الجهاز أيضًا؟`,iy:`نعم، أضفه`,in:`لا، ليس لي`,err:`لم ينجح الأمر. حاول لاحقًا.`,gone:`تم حذف الحساب.`,late:`تم تسجيل الخروج. التقدم غير المرسل سيُرسل عند دخولك التالي من هنا.`}};
const T=()=>TXT[G.lang()]||TXT.en;
const ls={get:k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}},set:(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}},del:k=>{try{localStorage.removeItem(k)}catch{}},has:k=>{try{return localStorage.getItem(k)!=null}catch{return false}}};
const uuid=()=>crypto.randomUUID?.()||'10000000-1000-4000-8000-100000000000'.replace(/[018]/g,c=>(+c^crypto.getRandomValues(new Uint8Array(1))[0]&15>>+c/4).toString(16));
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
const aProgres=sv=>!!(sv.streak||sv.j||sv.av&&sv.av!==AV0||Object.keys(sv.b||{}).length||Object.keys(sv.d||{}).length||Object.keys(sv.st||{}).length);
const vide=sv=>({lang:sv.lang,mute:sv.mute,id:uuid()});
// c : cette partie compte dans l'aura totale (la première du jour)
const partie=(sv,l,p)=>{const q=clone({...p,sid:p.sid||sv.id+l+p.day});delete q.no;q.got=[];return{lang:l,day:p.day,p:q,c:sv.log?.[p.day]===p.score}};
// Aura : un seul score par jour. Si deux appareils en ont un pour le même jour, on garde le plus haut.
const journal=(a,b)=>{const o={...a};for(const[d,s]of Object.entries(b||{}))if(+d>=0&&Number.isFinite(s))o[d]=Math.max(o[d]||0,s);return o};
// Note l'heure de chaque changement d'avatar : le choix le plus récent gagne
const dateAv=sv=>{if(sv.av&&sv.av!==sv.avt?.[0])sv.avt=[sv.av,sv.avt?Date.now():sv.av===AV0?0:1]};
// Place au classement : une place quittée est retenue, pour qu'un autre appareil ne la recrée pas
const suisPlace=sv=>{const id=sv.j?.id;if(sv.jv===id)return;if(sv.jv)sv.jx=[...sv.jx||[],sv.jv].slice(-20);if(id){sv.jv=id;sv.jt=Date.now()}else{delete sv.jv;delete sv.jt}};
const progres=sv=>({b:sv.b||{},streak:sv.streak||0,sd:sv.sd??null,st:propre(sv),log:sv.log||{},avt:sv.avt,...(sv.j?{j:sv.j,jt:sv.jt}:{q:sv.q||[]}),jx:sv.jx,jo:sv.jo});
const empreinte=o=>{const s=JSON.stringify(o);let h=5381;for(let i=0;i<s.length;i++)h=h*33+s.charCodeAt(i)|0;return s.length+'.'+h};
const attente=sv=>{dateAv(sv);suisPlace(sv);return!!sv.cq?.length||empreinte(progres(sv))!==sv.vu};
// Remplit la file avec les dernières parties gardées sur l'appareil
const file=sv=>{sv.cq||=[];for(const[l,p]of Object.entries(sv.d||{}))if(p?.day!=null&&p.hist){p.sid||=sv.id+l+p.day;if(!sv.cq.some(x=>x.lang===l&&x.day===p.day))sv.cq.push(partie(sv,l,p))}};

// --- Client Supabase, chargé seulement si un compte est utilisé
let db=null,dbP=null,user=null,etat='',ask=null,msg='';
const client=()=>dbP||=new Promise((ok,ko)=>{const s=document.createElement('script');s.src='supabase.js?v=2.121.0';s.onload=()=>{
 db=window.supabase.createClient(COMPTES.url,COMPTES.key,{auth:{flowType:'pkce',storageKey:SES,detectSessionInUrl:false},global:{fetch:(u,o={})=>fetch(u,o.signal?o:{...o,signal:AbortSignal.timeout(8000)})}});
 // Pas d'appel Supabase dans ce rappel : on sort d'abord de la fonction
 db.auth.onAuthStateChange((e,s)=>setTimeout(()=>{if(e==='SIGNED_OUT'&&!ls.has(SES))detache();else if(s&&s.user.id!==user?.id){user=s.user;entre()}},0));
 ok(db)};s.onerror=()=>{dbP=null;s.remove();ko(Error('supabase.js'))};document.body.append(s)});
const lire=async q=>{const{data,error}=await q;if(error)throw error;return data};
const refus=e=>/^(22|23514)/.test(e?.code||'')||e?.code==='42501'&&/row-level/.test(e.message);// ligne refusée pour de bon : inutile de la renvoyer
const verrou=f=>navigator.locks?navigator.locks.request('maxaura-synchro',f):f();

// Envoie les parties en attente. La première enregistrée gagne ; l'autre sort des statistiques.
async function envoieParties(sv){
 for(const x of[...(sv.cq||[])]){let g=null;
  try{const r=await lire(db.from('comptes_parties').upsert({lang:x.lang,day:x.day,partie:x.p},{onConflict:'user_id,lang,day',ignoreDuplicates:true}).select('day'));
   if(!r.length){[g]=await lire(db.from('comptes_parties').select('partie').eq('lang',x.lang).eq('day',x.day));if(g?.partie.sid===x.p.sid)g=null}}
  catch(e){if(!refus(e))throw e}
  if(g){sv.st=cumul(sv.st,contrib(x.lang,x.p),-1);if(x.c&&sv.log){sv.log[x.day]=+g.partie.score||0;for(const z of sv.q||[])if(z[0]===x.day)z[1]=sv.log[x.day]}}
  sv.cq=sv.cq.filter(y=>y!==x&&y.p.sid!==x.p.sid)}
}
async function envoieProgres(sv){
 dateAv(sv);suisPlace(sv);const envoi=progres(sv),v=empreinte(envoi);
 const r=await lire(db.from('comptes_progres').update({progres:envoi}).eq('sauvegarde',sv.id).select('sauvegarde'));
 if(!r.length)await lire(db.from('comptes_progres').insert({sauvegarde:sv.id,progres:envoi})).catch(e=>{if(!refus(e))throw e});
 sv.vu=v;
}
const lignes=()=>lire(db.from('comptes_progres').select('sauvegarde,progres'));
// Aura, avatar et place au classement venus des autres appareils
let pousse=false;
function recoitAura(sv,autres){
 dateAv(sv);suisPlace(sv);const ps=autres.map(r=>r.progres);
 sv.log=ps.reduce((o,p)=>journal(o,p.log),sv.log||{});
 for(const{avt:x}of ps)if(typeof x?.[0]==='string'&&x[1]>(sv.avt?.[1]||0)){sv.av=avOk(x[0]).join('-');sv.avt=[sv.av,x[1]]}
 const jx=new Set([...sv.jx||[],...ps.flatMap(p=>p.jx||[])]),avant=sv.j?.id;if(jx.size)sv.jx=[...jx].slice(-40);
 // La première place liée au compte est gardée ; les autres sont retenues dans jo, pour pouvoir les effacer plus tard
 const places=[...(sv.j?[{j:sv.j,jt:sv.jt}]:[]),...ps.filter(p=>p.j?.id&&p.j.cle)].filter(p=>!jx.has(p.j.id)).sort((a,b)=>a.jt-b.jt||(a.j.id<b.j.id?-1:1)),p=places[0];
 if(sv.j&&!jx.has(sv.j.id)&&p.j.id!==sv.j.id)sv.jo=[...sv.jo||[],sv.j];
 if(p){if(p.j.id!==avant)sv.j=p.j;sv.jv=p.j.id;sv.jt=p.jt}else{delete sv.j;delete sv.jv;delete sv.jt}
 if(sv.j?.id!==avant){sv.own=[];sv.pc=0;delete sv.won;pousse=true}
 // Sans place au classement, l'aura totale est la somme des jours. Avec une place, c'est le classement qui la donne.
 if(!sv.j){const js=new Set([...sv.q||[],...ps.flatMap(p=>p.q||[])].map(x=>+x[0]));sv.q=[...js].filter(d=>sv.log[d]!=null).sort((a,b)=>a-b).slice(-30).map(d=>[d,sv.log[d]])}
 if(!sv.j||sv.j.id!==avant)sv.tot=Object.values(sv.log).reduce((t,x)=>t+x,0);
}
// Le joueur a quitté le classement : ses autres places partent aussi. En cas de panne, on réessaie à la prochaine synchro.
async function quitteAutres(sv,autres){
 if(sv.j||!SUIVI.url)return;const jx=new Set(sv.jx||[]);
 for(const j of[sv,...autres.map(r=>r.progres)].flatMap(p=>p.jo||[]))if(!jx.has(j.id))try{await G.rpc('quitter',{p:j});jx.add(j.id)}catch{}
 if(jx.size)sv.jx=[...jx].slice(-40);sv.jo=(sv.jo||[]).filter(j=>!jx.has(j.id));if(!sv.jo.length)delete sv.jo;
}
async function recoit(sv){
 const j=G.today(),jours=[...new Set([j-1,j,j+1,...Object.values(sv.d||{}).map(p=>p.day)])].filter(x=>x!=null);
 const[rows,dates,parties]=await Promise.all([lignes(),lire(db.from('comptes_parties').select('day').order('day',{ascending:false}).limit(1000)),lire(db.from('comptes_parties').select('lang,day,partie').in('day',jours).order('day'))]);
 const autres=rows.filter(r=>r.sauvegarde!==sv.id),a=autres.reduce((s,r)=>cumul(s,r.progres.st),{});
 sv.st=cumul(propre(sv),a);sv.a=a;recoitAura(sv,autres);await quitteAutres(sv,autres);
 for(const{progres:p}of rows)sv.b=records(sv.b,p.b);
 const s=serie([...suite(sv),...rows.flatMap(r=>suite(r.progres)),...dates.map(x=>[x.day,x.day])]);if(s){sv.sd=s[1];sv.streak=s[1]-s[0]+1}
 for(const{lang:l,day,partie:p}of parties){const m=sv.d[l];if(Array.isArray(p.hist)&&Array.isArray(p.qs)&&(!m||day>m.day||day===m.day&&p.sid!==m.sid))sv.d[l]=p}
}
let cours=null,frais=0;
const synchro=()=>cours||=verrou(async()=>{
 const sv=G.get();if(!db||!user||sv.u!==user.id)return false;
 try{await envoieParties(sv);await recoit(sv);await envoieProgres(sv);etat='ok';frais=Date.now()}
 catch(e){etat='off';if(e?.code==='23503'){await disparu();return false}}
 if(G.get()===sv){G.store();G.show()}vue();return etat==='ok'}).finally(()=>{cours=null;if(etat==='ok'&&pousse){pousse=false;G.push()}});
// 23503 : le compte n'existe plus, supprimé depuis un autre appareil. On efface aussi la copie d'ici.
async function disparu(){const id=user?.id||G.get().u;oublie(id);await db.auth.signOut({scope:'local'}).catch(()=>{});ls.del(SES);vue()}

// --- Entrer et sortir d'un compte
const garde=(sv,uid)=>{if(attente(sv))ls.set('maxaura-u-'+uid,sv);else ls.del('maxaura-u-'+uid)};
const invite=()=>{const sv=G.get(),i=ls.get('maxaura-invite');ls.del('maxaura-invite');G.set(i?{...i,lang:sv.lang,mute:sv.mute}:vide(sv));G.store();G.show()};
const oublie=id=>{user=null;etat='';ls.del('maxaura-u-'+id);const i=ls.get('maxaura-ids')||{};delete i[id];ls.set('maxaura-ids',i);if(G.get().u)invite();vue()};
function detache(){const sv=G.get();user=null;etat='';ask=null;if(sv.u){garde(sv,sv.u);invite()}vue()}
let entree=null;
const entre=()=>entree||=(async()=>{
 const uid=user.id;let sv=G.get();
 if(sv.u===uid){pousse=pousse||!!sv.j&&!frais;await synchro();return}
 if(sv.u){garde(sv,sv.u);invite();sv=G.get()}
 try{
  // Progrès resté ici après une déconnexion hors ligne
  const reste=ls.get('maxaura-u-'+uid);if(reste?.u===uid){await envoieParties(reste);await envoieProgres(reste);ls.del('maxaura-u-'+uid)}
  const rows=await lignes(),deja=rows.length||(await lire(db.from('comptes_parties').select('day').limit(1))).length;
  let oui=true;
  if(aProgres(sv)&&deja&&!rows.some(r=>r.sauvegarde===sv.id)){oui=await new Promise(r=>{ask=r;ouvre()});ask=null}
  if(user?.id!==uid)return;sv=G.get();
  if(oui&&aProgres(sv)){file(sv);sv.u=uid;sv.a={};delete sv.vu;suisPlace(sv);if(sv.j)sv.jt=Date.now()}
  else{if(aProgres(sv))ls.set('maxaura-invite',sv);
   // On reprend la sauvegarde que ce navigateur avait déjà pour ce compte
   const id=ls.get('maxaura-ids')?.[uid],r=rows.find(r=>r.sauvegarde===id);
   G.set({...vide(sv),...(r?{id,st:r.progres.st,log:r.progres.log||{},avt:r.progres.avt,av:r.progres.avt?.[0],tot:0,jx:r.progres.jx,jo:r.progres.jo,...(r.progres.j?{j:r.progres.j,jv:r.progres.j.id,jt:r.progres.jt}:{q:r.progres.q||[]})}:{}),u:uid,a:{},cq:[]});pousse=!!G.get().j}
  const n=G.get();ls.set('maxaura-ids',{...ls.get('maxaura-ids'),[uid]:n.id});G.store();
 }catch{etat='off';vue();return}
 await synchro()})().finally(()=>entree=null);
async function connecte(){msg='';try{await client();ls.set('maxaura-retour',1);const{error}=await db.auth.signInWithOAuth({provider:'google',options:{redirectTo:location.origin+location.pathname.replace(/index\.html$/,''),queryParams:{prompt:'select_account'}}});if(error)throw error}catch{msg=T().err;ouvre()}}
async function sort(){const sv=G.get(),id=user?.id||sv.u;if(sv.u&&db)await Promise.race([synchro(),new Promise(r=>setTimeout(r,5000))]);
 const retard=attente(sv);detache();await db?.auth.signOut({scope:'local'}).catch(()=>{});ls.del(SES);msg=retard&&id?T().late:'';vue()}
async function supprime(){try{const id=user.id;
 // Efface d'abord ses places au classement : après, leurs clés seraient perdues
 if(SUIVI.url){const sv=G.get(),ps=(await lignes()).map(r=>r.progres),m=new Map([sv,...ps].flatMap(p=>[p.j,...p.jo||[]]).filter(Boolean).map(j=>[j.id,j]));for(const j of m.values())await G.rpc('quitter',{p:j});delete sv.j;delete sv.jo;suisPlace(sv)}
 await lire(db.rpc('supprimer_mon_compte'));oublie(id);await db.auth.signOut({scope:'local'}).catch(()=>{});ls.del(SES);msg=T().gone}catch{msg=T().err}conf=false;vue()}

// --- Affichage
const $=i=>document.getElementById(i),LOGO='<svg viewBox="0 0 48 48" width="22" height="22" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59a14.5 14.5 0 0 1 0-9.18l-7.98-6.19a24 24 0 0 0 0 21.56l7.98-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>';
document.head.insertAdjacentHTML('beforeend',`<style>
.gg{display:flex;align-items:center;justify-content:center;gap:10px;width:100%;background:#fff;border:2px solid #8a7a72}
#cpb{background:none;min-height:44px;font-size:15px;text-decoration:underline;justify-self:center}
#cpe{display:grid;gap:10px;border:3px solid var(--ink);border-radius:18px;padding:14px}
.lien{font-size:15px;color:inherit;justify-self:center;min-height:44px;display:inline-flex;align-items:center}
#cpd{border:3px solid var(--ink);width:min(420px,calc(100vw - 32px));max-height:calc(100vh - 32px);max-height:calc(100dvh - 32px);overflow:auto;color:var(--ink)}#cpd:not([open]){display:none}#cpd::backdrop{background:#0009}#cpd p{overflow-wrap:anywhere}
</style>`);
$('stats').insertAdjacentHTML('afterend','<button id="cpb" aria-haspopup="dialog"></button>');
$('cd').insertAdjacentHTML('beforebegin','<div id="cpe" hidden></div>');
document.body.insertAdjacentHTML('beforeend','<dialog class="card" id="cpd" aria-labelledby="cph"></dialog>');
const el=(t,x,o={})=>Object.assign(document.createElement(t),{textContent:x??''},o);
const google=()=>{const b=el('button','',{className:'gg',type:'button',onclick:e=>{e.currentTarget.disabled=true;connecte().finally(()=>b.disabled=false)}});b.innerHTML=LOGO;b.append(el('span',T().g));return b};
const priv=()=>el('a',T().priv,{href:'confidentialite.html?lang='+G.lang(),className:'lien'});
let conf=false;
const ouvre=()=>{vue();const d=$('cpd');if(!d.open)d.showModal()};
function vue(v){
 const t=T(),sv=G.get(),on=!!(user||sv.u);dateAv(sv);
 // Un avatar changé ou un classement rejoint part au retour à l'accueil. Après une panne, on attend la prochaine relance.
 if(v==='home'&&user&&sv.u&&etat==='ok'&&!cours&&attente(sv))setTimeout(synchro,0);
 const b=$('cpb'),bt=on?t.on:t.c;if(b.textContent!==bt)b.textContent=bt;
 if(v==='play'||v==='res')return;
 const e=$('cpe');e.hidden=on;if(!on)e.replaceChildren(el('b',t.t),el('p',t.p,{className:'small'}),google(),priv());
 const d=$('cpd'),h=el('h2',on?t.c:t.t,{id:'cph'}),x=[h],ferme=()=>el('button',t.x,{onclick:()=>d.close()}),s=x=>el('p',x,{className:'small'});
 if(ask)x.push(el('p',t.iq),el('button',t.iy,{className:'main',onclick:()=>{ask(true);d.close()}}),el('button',t.in,{onclick:()=>{ask(false);d.close()}}));
 else if(on&&conf)x.push(el('p',t.dq),el('button',t.dy,{style:'background:#d3123f;color:#fff',onclick:e=>{e.currentTarget.disabled=true;supprime()}}),el('button',t.no,{onclick:()=>{conf=false;msg='';vue()}}));
 else if(on){if(user?.email)x.push(s(t.who+user.email));const m=etat==='ok'&&!attente(sv)?t.ok:etat==='off'||!navigator.onLine?t.off:'...';x.push(s(m),el('button',t.out,{onclick:e=>{e.currentTarget.disabled=true;sort()}}));if(user)x.push(el('button',t.del,{onclick:()=>{conf=true;msg='';vue()}}));x.push(priv(),ferme())}
 else x.push(el('p',t.p),google(),priv(),ferme());
 if(msg)x.splice(1,0,el('p',msg,{role:'status'}));
 d.replaceChildren(...x)}
$('cpb').onclick=()=>{msg='';conf=false;ouvre()};
// La question d'import attend une vraie réponse
$('cpd').addEventListener('cancel',e=>{if(ask)e.preventDefault()});

// --- Branchements avec le jeu
G.vue=vue;
G.fin=(l,p)=>{const sv=G.get();p.sid=sv.id+l+p.day;if(sv.u){(sv.cq||=[]).push(partie(sv,l,p));setTimeout(synchro,0)}};
// Avant de parler au classement, un joueur connecté reprend l'état de son compte (place rejointe ou quittée ailleurs)
G.avant=()=>G.get().u&&navigator.onLine&&Date.now()-frais>3e4?Promise.race([pret.then(synchro),new Promise(r=>setTimeout(r,2500))]):0;
// Joueur connecté : on vérifie que la partie du jour n'a pas été faite ailleurs, sans jamais bloquer plus de 2,5 s
let passe=false;
addEventListener('click',async e=>{const b=e.target.closest?.('#bday');if(!b||passe||!G.get().u||!navigator.onLine||Date.now()-frais<3e4)return;
 e.stopImmediatePropagation();e.preventDefault();b.disabled=true;await Promise.race([pret.then(synchro),new Promise(r=>setTimeout(r,2500))]);b.disabled=false;passe=true;b.click();passe=false},true);
const relance=()=>{if(user&&!ls.has(SES))detache();else if(user&&!document.hidden&&Date.now()-frais>3e4)entre();else if(!user&&ls.has(SES))demarre()};
addEventListener('online',()=>{frais=0;relance()});document.addEventListener('visibilitychange',relance);
// Autre onglet : on reprend sa sauvegarde pour ne pas l'écraser
addEventListener('storage',e=>{if(e.key==='maxaura'&&e.newValue){try{G.set(JSON.parse(e.newValue))}catch{return}G.show();vue();if(G.get().u)relance()}});

async function demarre(){
 const sv=G.get(),u=new URL(location.href),code=u.searchParams.get('code'),ko=u.searchParams.get('error'),retour=ls.has('maxaura-retour');
 if(!sv.id){sv.id=uuid();G.store()}
 ls.del('maxaura-retour');
 if(retour&&(code||ko)){for(const k of['code','error','error_code','error_description','state'])u.searchParams.delete(k);u.hash='';history.replaceState(null,'',u)}
 if(!ls.has(SES)&&!(retour&&code)){if(sv.u)detache();if(retour&&ko){msg=T().err;ouvre()}vue();return}
 vue();
 try{await client();
  if(retour&&code){const{error}=await db.auth.exchangeCodeForSession(code);if(error){msg=T().err;ouvre()}}
  const{data}=await db.auth.getSession();
  if(data.session){user=data.session.user;vue();await entre()}
  else if(!ls.has(SES))detache();else{etat='off';vue()}
 }catch{etat='off';vue()}}
const pret=demarre();
}
