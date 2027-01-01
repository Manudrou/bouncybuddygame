// Comptes facultatifs (voir comptes.sql) : adresse et clé publique « publishable ». Vide = pas de comptes. Jamais de clé secrète ici.
const COMPTES={url:'https://lfuinaichrfhtfigkhla.supabase.co',key:'sb_publishable_rx6DYWsUsecrQP7lWwS_3g_wA5DWHKs'};
// Suivi mondial et classement (voir suivi.sql) : même projet que les comptes. {url:'',key:''} = coupé, le jeu garde tout dans le navigateur.
const SUIVI=COMPTES;
// Courriel d'aide affiché aux joueurs (aussi écrit dans aide.html et confidentialite.html)
const AIDE='bouncybuddygame@gmail.com';
// Design sur ordinateur (fenêtre d'au moins 1024 x 600) : 'nouveau' (bureau.css et bureau.js) ou 'ancien'. Le téléphone ne change jamais.
// Pour comparer sans toucher à ce réglage : ajoute ?design=ancien ou ?design=nouveau à l'adresse du jeu. Ce choix vaut pour l'onglet, même après la connexion Google.
const DESIGN='nouveau';
