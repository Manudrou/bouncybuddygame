-- Page « Stats » de Bouncy Buddy, réservée aux comptes de developpeurs. À coller dans Supabase > SQL Editor > Run, après developpeurs.sql, suivi.sql et securite.sql.
-- Peut être relancé sans danger : les totaux déjà comptés restent. S'il y a une erreur, rien n'est changé. Ne change aucune fonction déjà en place.
-- La base garde des totaux par jour et par langue. Aucune ligne ne correspond à une personne : ni compte, ni nom, ni courriel, ni adresse IP.
begin;

-- 1. TOTAUX ----------------------------------------------------------------------------------------------------------------------------------
-- Jour 0 = lundi 28 décembre 2026. cle :
--  joueur_c, joueur_s : joueurs du jour, avec ou sans compte. nouveau : première partie dans ce navigateur. retour1, retour7 : revenu 1 ou 7 jours après.
--  debut, q1 à q6, fin : parties commencées, questions terminées, parties terminées. p1 à p6 : questions passées sans aucune bonne réponse.
--  s0 à s270 : score final, par tranche de 500 points (s270 = 135 000 et plus). partage : clics sur « Partager », un par partie.
create table if not exists public.compteurs(
 jour int not null,
 lang text not null,
 cle text not null,
 n int not null default 0,
 primary key(jour,lang,cle));
alter table public.compteurs enable row level security;
revoke all on public.compteurs from public, anon, authenticated;

-- Ajoute 1 à des totaux. p : {j: jour du joueur, l: langue, k: [clés]}. Trois clés au plus par envoi, et seulement celles de la liste.
-- Une valeur inconnue est ignorée sans erreur : la table ne peut donc pas se remplir de n'importe quoi. Chaque total s'arrête à 20 000 par jour et par langue.
-- L'appel se fait sans la connexion du joueur, même s'il a un compte : la base ne sait pas de qui il vient. Elle ne peut donc pas repérer de faux envois.
create or replace function public.compteur(p jsonb) returns void language plpgsql security definer set search_path='' as $$
declare auj int:=(now() at time zone 'utc')::date-date '2026-12-28'; l text:=p->>'l'; j int;
begin
 if l is null or l not in('fr','en','es','pt') or coalesce(p->>'j','') !~ '^[0-9]{1,5}$' or jsonb_typeof(p->'k') is distinct from 'array' then return; end if;
 j:=(p->>'j')::int;
 if j not between auj-1 and auj+1 or jsonb_array_length(p->'k')>3 then return; end if;
 -- Toujours dans le même ordre : deux envois au même moment ne se bloquent pas
 insert into public.compteurs as c(jour,lang,cle,n)
  select distinct j,l,x,1 from jsonb_array_elements_text(p->'k') x
  where x ~ '^(joueur_[cs]|nouveau|retour[17]|debut|[qp][1-6]|fin|partage|s([0-9]|[1-9][0-9]|1[0-9][0-9]|2[0-6][0-9]|270))$' order by 3
  on conflict(jour,lang,cle) do update set n=c.n+1 where c.n<20000;
end $$;
revoke all on function public.compteur(jsonb) from public, anon, authenticated;
grant execute on function public.compteur(jsonb) to anon;

-- 2. MOTS REFUSÉS PAR JOUR -------------------------------------------------------------------------------------------------------------------
-- La table misses additionne les mots refusés depuis le début. Celle-ci garde les 30 derniers jours, sans dire qui les a tapés.
-- Seulement les joueurs avec compte, comme joue() : sans compte, n'importe qui pourrait écrire n'importe quoi dans la base.
create table if not exists public.compteurs_mots(
 jour int not null,
 lang text not null,
 cat text not null,
 mot text not null,
 n int not null default 0,
 primary key(jour,lang,cat,mot));
alter table public.compteurs_mots enable row level security;
revoke all on public.compteurs_mots from public, anon, authenticated;

-- Suit chaque mot ajouté à misses par joue(). Les comptes développeurs ne comptent pas, ni un changement fait à la main dans Table Editor.
create or replace function public.mots_du_jour() returns trigger language plpgsql security definer set search_path='' as $$
declare auj int:=(now() at time zone 'utc')::date-date '2026-12-28';
begin
 if auth.uid() is null or exists(select 1 from public.developpeurs where user_id=auth.uid()) then return null; end if;
 if tg_op='UPDATE' and new.n<=old.n then return null; end if;
 -- Premier mot de la journée : efface ceux de plus de 30 jours
 if not exists(select 1 from public.compteurs_mots where jour=auj) then delete from public.compteurs_mots where jour<=auj-30; end if;
 insert into public.compteurs_mots as m(jour,lang,cat,mot,n) values(auj,new.lang,new.cat,new.k,1) on conflict(jour,lang,cat,mot) do update set n=m.n+1;
 return null;
end $$;
revoke all on function public.mots_du_jour() from public, anon, authenticated;
drop trigger if exists mots_du_jour on public.misses;
create trigger mots_du_jour after insert or update on public.misses for each row execute function public.mots_du_jour();

-- 3. LECTURE ---------------------------------------------------------------------------------------------------------------------------------
-- Donne les chiffres seulement si est_dev() dit vrai, pour le compte connecté. Cacher le bouton dans le jeu n'est pas la protection : la voici.
-- n : [jour,langue,cle,total] des 38 derniers jours (30 jours, plus 7 pour savoir qui est revenu). mots : [7 ou 30,langue,question,mot,total], les 10 premiers refusés au moins 2 fois.
create or replace function public.stats_lire() returns jsonb language plpgsql stable security definer set search_path='' as $$
declare auj int:=(now() at time zone 'utc')::date-date '2026-12-28';
begin
 if public.est_dev() is not true then raise exception 'reserve aux developpeurs' using errcode='42501'; end if;
 return jsonb_build_object('max',20000,
  'n',(select coalesce(jsonb_agg(jsonb_build_array(jour,lang,cle,n)),'[]') from public.compteurs where jour>=auj-38),
  'mots',(select coalesce(jsonb_agg(jsonb_build_array(per,lang,cat,mot,t) order by per,lang,r),'[]') from (
    select v.per,m.lang,m.cat,m.mot,sum(m.n) t,row_number() over(partition by v.per,m.lang order by sum(m.n) desc,m.mot,m.cat) r
    from public.compteurs_mots m cross join (values(7),(30)) v(per) where m.jour>auj-v.per group by v.per,m.lang,m.cat,m.mot having sum(m.n)>=2) x where r<=10));
end $$;
revoke all on function public.stats_lire() from public, anon, authenticated;
grant execute on function public.stats_lire() to authenticated;
commit;

-- Pour vérifier, en lecture seule (enlève les tirets et lance cette requête seule). Les cinq colonnes doivent dire true :
-- select not has_function_privilege('anon','stats_lire()','execute') as lecture_fermee_sans_compte, pg_get_functiondef('stats_lire()'::regprocedure) like '%est_dev()%' as lecture_verifiee,
--  not has_table_privilege('anon','compteurs','select') and not has_table_privilege('authenticated','compteurs','select') and not has_table_privilege('authenticated','compteurs_mots','select') as tables_fermees,
--  has_function_privilege('anon','compteur(jsonb)','execute') as comptage_ouvert, exists(select 1 from pg_trigger where tgname='mots_du_jour') as mots_suivis;
-- Pour remettre les stats à zéro (efface tous les totaux, sans retour possible) : truncate compteurs, compteurs_mots;
