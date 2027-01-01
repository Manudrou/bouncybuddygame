-- Correctifs de sécurité de Bouncy Buddy. À coller dans Supabase > SQL Editor > Run, en dernier : après suivi.sql, classements.sql, numeros.sql et badge-dev.sql.
-- Nécessaire aussi pour une nouvelle installation. Peut être relancé sans danger. S'il y a une erreur, rien n'est changé.
-- Attention : si un autre fichier .sql du projet est relancé un jour, relance celui-ci ensuite, sinon une partie des protections disparaît.
-- N'efface aucun joueur, aucune partie, aucun jeton et aucun achat. Les totaux déjà comptés restent.
begin;

-- 1. FAUX SCORES -----------------------------------------------------------------------------------------------------------------------------
-- Vrai si la partie a pu être jouée : 6 questions différentes, 40 réponses au plus par question (une par seconde), des points qui existent
-- (100, 200, 400, 700 ou 1000, fois 1, 2 ou 3 selon la hype), et un score égal à leur somme. Les mêmes règles que PTS et mult dans game.js.
-- Cela arrête les faux scores faciles, pas une partie inventée avec soin : les réponses sont vérifiées par le navigateur.
create or replace function public.partie_ok(p jsonb) returns boolean language plpgsql immutable set search_path='' as $$
declare h jsonb; g jsonb; noms text[]; pts int; gain int; total int:=0;
begin
 if jsonb_typeof(p->'hist') is distinct from 'array' or jsonb_typeof(p->'qs') is distinct from 'array' then return false; end if;
 if jsonb_array_length(p->'hist')<>6 or (select count(distinct q) from jsonb_array_elements(p->'qs') q)<>6 or jsonb_array_length(p->'qs')<>6 then return false; end if;
 for h in select * from jsonb_array_elements(p->'hist') loop
  if jsonb_typeof(h->'got') is distinct from 'array' then return false; end if;
  if jsonb_array_length(h->'got')>40 then return false; end if;
  noms:='{}'; gain:=0;
  for g in select * from jsonb_array_elements(h->'got') loop
   if coalesce(g->>'n','')='' or g->>'n'=any(noms) or coalesce(g->>'t','') !~ '^[0-4]$' or coalesce(g->>'p','') !~ '^[1-9][0-9]{2,3}$' then return false; end if;
   pts:=(array[100,200,400,700,1000])[(g->>'t')::int+1];
   if (g->>'p')::int not in(pts,pts*2,pts*3) then return false; end if;
   noms:=noms||(g->>'n'); gain:=gain+(g->>'p')::int;
  end loop;
  if h->>'gain' is distinct from gain::text then return false; end if;
  total:=total+gain;
 end loop;
 return total<=250000 and coalesce(p->>'score'=total::text,false);
end $$;

-- Une partie impossible, ou vieille de plus de 31 jours, est refusée. Le code 23514 dit au jeu de ne pas la renvoyer.
-- « security definer » seulement pour pouvoir appeler partie_ok : personne ne peut appeler cette fonction directement.
create or replace function public.partie_valide() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if new.day<(now() at time zone 'utc')::date-date '2026-12-28'-31 or not public.partie_ok(new.partie) then raise exception 'partie refusee' using errcode='23514'; end if;
 return new;
end $$;
drop trigger if exists partie_valide on public.comptes_parties;
create trigger partie_valide before insert on public.comptes_parties for each row execute function public.partie_valide();
revoke all on function public.partie_ok(jsonb), public.partie_valide() from public, anon, authenticated;

-- 2, 5 et 6. ENVOIS EN MASSE -----------------------------------------------------------------------------------------------------------------
-- Une seule ligne par compte, remise à zéro chaque jour (UTC) : les questions déjà comptées aujourd'hui dans les statistiques, et la taille des sauvegardes envoyées.
create table if not exists public.envois(
 user_id uuid primary key references auth.users(id) on delete cascade,
 jour int not null,
 questions text[] not null default '{}',
 octets bigint not null default 0);
alter table public.envois enable row level security;
revoke all on public.envois from public, anon, authenticated;

-- Une question jouée : #n parties, #a réponses, #s points, #w erreurs, puis un compteur par réponse. Les compteurs restent anonymes.
-- Réservé aux joueurs connectés : chaque question compte une fois par jour et par compte, 12 questions au plus.
create or replace function public.joue(p jsonb) returns void language plpgsql security definer set search_path=public,pg_temp as $$
declare u uuid:=auth.uid(); auj int:=(now() at time zone 'utc')::date-date '2026-12-28';
 l text:=p->>'l'; c text:=p->>'c'; a int:=least(greatest((p->>'a')::int,0),80); s int:=least(greatest((p->>'s')::int,0),200000); w int:=least(greatest((p->>'w')::int,0),80);
begin
 if u is null then raise exception 'non connecte' using errcode='42501'; end if;
 if l is null or l not in('fr','en','es','pt') or c is null or c !~ '^[gmlc][0-9]{1,4}$' then return; end if;
 insert into envois(user_id,jour) values(u,auj) on conflict(user_id) do update set jour=excluded.jour,questions='{}',octets=0 where envois.jour<>excluded.jour;
 update envois set questions=questions||c where user_id=u and not c=any(questions) and cardinality(questions)<12;
 if not found then return; end if;
 insert into stats values(l,c,'#n',1),(l,c,'#a',a),(l,c,'#s',s),(l,c,'#w',w) on conflict(lang,cat,k) do update set n=stats.n+excluded.n;
 -- 1000 réponses et 1000 mots refusés au plus par question et par langue. Au-delà, ceux déjà connus continuent de compter.
 insert into stats select l,c,x,1 from (select distinct left(value,60) x from jsonb_array_elements_text(coalesce(p->'i','[]')) limit 40) q
  where x<>'' and x not like '#%' and ((select count(*) from stats where lang=l and cat=c)<1000 or exists(select 1 from stats z where z.lang=l and z.cat=c and z.k=x))
  on conflict(lang,cat,k) do update set n=stats.n+1;
 insert into misses select l,c,x,1 from (select distinct lower(left(value,50)) x from jsonb_array_elements_text(coalesce(p->'m','[]')) limit 12) q
  where x<>'' and ((select count(*) from misses where lang=l and cat=c)<1000 or exists(select 1 from misses z where z.lang=l and z.cat=c and z.k=x))
  on conflict(lang,cat,k) do update set n=misses.n+1;
end $$;
revoke all on function public.joue(jsonb) from public, anon, authenticated;
grant execute on function public.joue(jsonb) to authenticated;

-- Sauvegardes d'un compte : 40 au plus comme avant, 1 Mo en tout au lieu de 12, et 20 Mo d'envois par jour. Une sauvegarde qui ne grossit pas passe toujours la limite de 1 Mo.
-- La ligne de envois sert de verrou : deux envois au même moment passent l'un après l'autre. « security definer » pour écrire dans envois ; personne ne peut l'appeler directement.
create or replace function public.comptes_limite() returns trigger language plpgsql security definer set search_path='' as $$
declare auj int:=(now() at time zone 'utc')::date-date '2026-12-28'; t int:=octet_length(new.progres::text);
begin
 insert into public.envois(user_id,jour) values(new.user_id,auj) on conflict(user_id) do update set jour=excluded.jour,questions='{}',octets=0 where envois.jour<>excluded.jour;
 update public.envois set octets=octets+t where user_id=new.user_id and octets+t<=20000000;
 if not found then raise exception 'trop d''envois aujourd''hui' using errcode='23514'; end if;
 if tg_op='INSERT' and (select count(*) from public.comptes_progres where user_id=new.user_id)>=40 then raise exception 'trop de sauvegardes' using errcode='23514'; end if;
 if (tg_op='INSERT' or t>octet_length(old.progres::text))
  and t+(select coalesce(sum(pg_column_size(progres)),0) from public.comptes_progres where user_id=new.user_id and sauvegarde<>new.sauvegarde)>1000000 then raise exception 'sauvegardes trop lourdes' using errcode='23514'; end if;
 return new;
end $$;
drop trigger if exists comptes_limite on public.comptes_progres;
create trigger comptes_limite before insert or update on public.comptes_progres for each row execute function public.comptes_limite();
revoke all on function public.comptes_limite() from public, anon, authenticated;

-- 3. TRICHEUR MASQUÉ -------------------------------------------------------------------------------------------------------------------------
-- Rien ne change pour toi : Table Editor > joueurs > masque. Cette table retient le compte, même s'il quitte le classement puis revient.
-- Pour pardonner : remets masque à false. Si le joueur a quitté le classement, efface plutôt sa ligne ici.
create table if not exists public.masques(user_id uuid primary key references auth.users(id) on delete cascade, depuis timestamptz not null default now());
alter table public.masques enable row level security;
revoke all on public.masques from public, anon, authenticated;
insert into public.masques(user_id) select user_id from public.joueurs where masque on conflict do nothing;
create or replace function public.masque_garde() returns trigger language plpgsql set search_path='' as $$
begin
 if tg_op='INSERT' then new.masque:=new.masque or exists(select 1 from public.masques where user_id=new.user_id); end if;
 if new.masque then insert into public.masques(user_id) values(new.user_id) on conflict do nothing;
 elsif tg_op='UPDATE' then delete from public.masques where user_id=new.user_id; end if;
 return new;
end $$;
drop trigger if exists masque_garde on public.joueurs;
create trigger masque_garde before insert or update of masque on public.joueurs for each row execute function public.masque_garde();
revoke all on function public.masque_garde() from public, anon, authenticated;

-- 4. PARTIE DU JOUR --------------------------------------------------------------------------------------------------------------------------
-- La base ne prend plus de questions venant du navigateur (q est ignoré). Elle rend celles qu'elle a, et les questions déjà utilisées.
-- Sans questions pour un jour, le jeu tire les siennes : le même tirage pour tous les joueurs d'une langue.
create or replace function public.day(l text, d int, q jsonb) returns jsonb language sql stable security definer set search_path=public,pg_temp as $$
 select jsonb_build_object('q',(select qs from days where lang=l and day=d),
  'used',(select coalesce(jsonb_agg(e order by day,o),'[]') from days, jsonb_array_elements_text(qs) with ordinality x(e,o) where lang=l and day<d)) $$;
revoke all on function public.day(text,int,jsonb) from public, anon, authenticated;
grant execute on function public.day(text,int,jsonb) to anon, authenticated;

-- Les 1er, 2 et 3 janvier 2027 (jours 4, 5 et 6) sont les derniers de l'ancien calendrier. Questions tirées par le jeu lui-même, jamais sorties avant.
-- Une partie déjà proposée reste si elle est normale : 6 questions différentes du bon thème, sans lettre imposée. Sinon, elle est remplacée, sauf si le jour est passé.
insert into public.days as x(lang,day,qs) values
 ('fr',4,'["c15","c82","c36","c79","c74","c78"]'),('en',4,'["c15","c82","c36","c79","c74","c78"]'),('es',4,'["c15","c82","c36","c79","c74","c78"]'),('pt',4,'["c15","c82","c36","c79","c74","c78"]'),
 ('fr',5,'["c86","c88","c23","c89","c44","c47"]'),('en',5,'["c86","c88","c23","c89","c44","c47"]'),('es',5,'["c86","c88","c23","c89","c44","c47"]'),('pt',5,'["c86","c88","c23","c89","c44","c47"]'),
 ('fr',6,'["c60","c16","g15","m1","c84","c87"]'),('en',6,'["c60","c16","g15","c67","c76","c90"]'),('es',6,'["c60","c16","g15","c71","c77","c87"]'),('pt',6,'["c60","c16","g15","c71","c77","c87"]')
on conflict(lang,day) do update set qs=excluded.qs
 where x.day>=(now() at time zone 'utc')::date-date '2026-12-28'-1
  and ((select count(distinct e) from jsonb_array_elements_text(x.qs) e)<>6 or exists(select 1 from jsonb_array_elements_text(x.qs) e where e !~ case x.day
   when 4 then '^c(5|15|36|7[3-9]|8[0-5])$'
   when 5 then '^c(0|8|21|22|23|41|44|47|8[6-9]|90)$'
   else '^(c(0|1|5|6|7|8|14|15|16|17|18|21|22|23|26|30|36|41|44|47|5[1-9]|6[0-9]|7[0-9]|8[0-9]|90)|g(1|2|3|4|8|9|10|15)|m[0-4]|l[1-3])$' end));

-- 1 et 7. CLASSEMENT -------------------------------------------------------------------------------------------------------------------------
-- Aura totale demandée pour porter un élément gratuit, « catégorie-numéro » (les mêmes que LOCK dans avatar.js)
create or replace function public.aura_min(item text) returns int language sql immutable set search_path='' as $$
 select case item when '2-5' then 5000 when '2-6' then 10000 when '2-7' then 20000 when '2-8' then 35000 when '2-9' then 60000 when '2-10' then 100000 when '2-11' then 150000
  when '3-3' then 5000 when '3-4' then 15000 when '3-5' then 30000 when '3-6' then 50000 when '3-7' then 120000 when '4-5' then 10000 when '5-2' then 8000 else 0 end $$;
-- Avatar sans les éléments que cette aura ne débloque pas encore
create or replace function public.avatar_merite(av text, aura bigint) returns text language sql immutable set search_path=public,pg_temp as $$
 select string_agg(case when aura_min((o-1)||'-'||v)>aura then '0' else v end,'-' order by o) from unnest(string_to_array(av,'-')) with ordinality t(v,o) $$;
revoke all on function public.aura_min(text), public.avatar_merite(text,bigint) from public, anon, authenticated;
update public.joueurs set av=public.avatar_merite(av,total) where av<>public.avatar_merite(av,total);

-- Lit les classements, avec ou sans compte. j : le jour du joueur, d'après son appareil, à un jour près de la date UTC.
-- Joueur connecté : entrer=true l'inscrit ; av met son avatar à jour ; vu : dernier jour dont il a vu le gain.
-- L'aura totale vient seulement des parties enregistrées (comptes_parties). Les scores envoyés par le navigateur (q) sont ignorés.
-- Le joueur vient de la connexion (auth.uid()), jamais du navigateur. Rend aussi dev : vrai si ce joueur est développeur.
create or replace function public.classement(p jsonb) returns jsonb language plpgsql security definer set search_path=public,pg_temp as $$
declare u uuid:=auth.uid(); a text:=p->>'av'; j joueurs; e record; auj int:=(now() at time zone 'utc')::date-date '2026-12-28'; ici int:=auj; er text; nn text; t jsonb; dv boolean:=exists(select 1 from developpeurs where user_id=auth.uid());
begin
 perform payer();
 if p->>'j' ~ '^[0-9]{1,5}$' then ici:=greatest(auj-1,least(auj+1,(p->>'j')::int)); end if;
 if u is not null then
  select nom into nn from pseudos where user_id=u;
  if p->>'entrer'='true' then
   if nn is null then er:='nom'; else insert into joueurs(user_id) values(u) on conflict do nothing; end if;
  end if;
  select * into j from joueurs where user_id=u for update;
 end if;
 if j.user_id is not null then
  if p->>'vu' ~ '^[0-9]{1,5}$' then update joueurs set vu=greatest(vu,least((p->>'vu')::int,(select max(jour) from journees))) where user_id=u returning * into j; end if;
  -- Aura totale : la première partie de chaque jour compte une fois, même si elle arrive en retard
  for e in select distinct on(day) day,coalesce(score,0) s,cree from comptes_parties where user_id=u and day between auj-30 and auj+1 order by day,cree loop
   if not j.scores ? e.day::text then
    update joueurs set scores=(select jsonb_object_agg(k,v) from jsonb_each(scores||jsonb_build_object(e.day,e.s)) x(k,v) where k::int>=auj-31),
     -- Jours d'avant ce classement : déjà dans le total, sauf si la partie est arrivée après
     total=total+case when e.day>base or e.cree>inscrit then e.s else 0 end,
     dernier=greatest(dernier,e.day),jours=jours+1,maj=clock_timestamp() where user_id=u returning * into j;
   end if;
  end loop;
  if a ~ '^[0-9]{1,2}(-[0-9]{1,2}){5}$' then
   -- Sont retirés de l'avatar : un élément payant non acheté, un élément pas encore débloqué par l'aura (comptée juste avant), et la liasse si le joueur n'est pas développeur
   a:=avatar_merite(avatar_permis(a,dv),j.total);
   select string_agg(case when exists(select 1 from prix x where x.item=(o-1)||'-'||v) and not coalesce(((o-1)||'-'||v)=any(j.achats),false) then '0' else v end,'-' order by o) into a from unnest(string_to_array(a,'-')) with ordinality t(v,o);
   if a<>j.av then update joueurs set av=a where user_id=u returning * into j; end if;
  end if;
 end if;
 t:=tableau('tout',0,u);
 return jsonb_build_object('er',er,'dev',dv,'n',t->'n','top',t->'top',
  'moi',case when j.user_id is not null then jsonb_build_object('nom',nn,'total',j.total,'rang',(select count(*)+1 from joueurs x join pseudos using(user_id) where not x.masque and x.user_id<>u and x.total>j.total),
   'av',avatar_permis(j.av,dv),'pieces',j.pieces,'achats',to_jsonb(j.achats),'gain',to_jsonb(j.gain),
   'gains',(select coalesce(jsonb_agg(jsonb_build_array(g.jour,g.place,g.jetons) order by g.jour),'[]') from gains g where g.user_id=u and g.jour>j.vu)) end,
  'jour',tableau('jour',ici,u),'hier',tableau('jour',ici-1,u),'semaine',tableau('semaine',ici,u));
end $$;
revoke all on function public.classement(jsonb) from public, anon, authenticated;
grant execute on function public.classement(jsonb) to anon, authenticated;

-- 8. NOMS RÉSERVÉS ---------------------------------------------------------------------------------------------------------------------------
-- Comme dans pseudos.sql, avec « dev » refusé comme mot à part (Alice_DEV) et « développeur » refusé partout, en 4 langues. Les noms déjà choisis restent.
create or replace function public.pseudo_ok(n text) returns boolean language plpgsql immutable set search_path='' as $$
declare
 -- Mots innocents qui contiennent une insulte : on les enlève avant de chercher
 sains constant text:='computer|computa|reput|disput|deput|amput|imput|output|input|therapist|ashkenaz|scunthorpe|shiitake|shitake|salopette|badminton|snigger';
 -- Refusés n'importe où dans le nom
 partout constant text:='nigger|nigga|fuck|shit|bitch|cunt|whore|slut|rapist|faggot|porn|hitler|nazi|kkk|asshole|motherf|pute|puta|salop|encul|connard|connass|batard|niqueta|niketa|nikta|tapette|pedoph|violeur|bougnoul|youpin|bamboula|merde|filsdepute|mierda|maricon|pendej|cabron|caralh|buceta|arrombad|chutiy|madarch|behench|bhench|bhosd|sharmut|sharmout|charmout|kosom|qahba|kahba|admin|maxaura|bouncybuddy|developer|developeur|desarrollador|desenvolvedor';
 -- Refusés seulement comme mot à part : ils existent dans des mots normaux (Brandi, Vergara, technique, Devil)
 mots constant text:='randi|gaand|verga|porra|viado|foder|nique|niquer|negre|heil|dick|cock|penis|bite|couille|couilles|chatte|fag|fdp|ntm|pd|cul|ass|dev|devs';
 -- Refusés seulement comme nom entier, même suivis de chiffres
 entiers constant text:='con|sex|sexe|mod|modo|moderator|moderateur|moderation|support|staff|system|systeme|root|owner|official|officiel|help|aide|contact|security|securite|google|supabase|bouncy|buddy|null|undefined|anonymous|anonyme|everyone';
 lettres text:=translate(lower(n),'0134578','oieastb'); v text; w text;
begin
 if n is null or n !~ '^[A-Za-z0-9_]{3,15}$' or n !~ '[A-Za-z]' then return false; end if;
 foreach v in array array[replace(lettres,'_',''),regexp_replace(lower(n),'[0-9_]','','g')] loop
  if v ~ ('^('||regexp_replace(entiers||'|'||mots,'([a-z])','\1+','g')||')$') then return false; end if;
  if v ~ 'filsdepute' or regexp_replace(v,sains,'-','g') ~ regexp_replace(partout,'([a-z])','\1+','g') then return false; end if;
 end loop;
 -- Mots séparés par _, un chiffre ou une majuscule
 w:=regexp_replace(n,'([a-z0-9])([A-Z])','\1_\2','g');
 foreach v in array array[translate(lower(w),'0134578','oieastb'),regexp_replace(lower(w),'[0-9]+','_','g')] loop
  if '_'||v||'_' ~ ('_('||regexp_replace(mots,'([a-z])','\1+','g')||')_') then return false; end if;
 end loop;
 return true;
end $$;
revoke all on function public.pseudo_ok(text) from public, anon, authenticated;

-- 9. TABLES TEMPORAIRES ----------------------------------------------------------------------------------------------------------------------
-- Sans pg_temp écrit à la fin, Postgres cherche d'abord dans les tables temporaires : une fausse table « prix » passerait avant la vraie.
do $$ declare f text; begin
 foreach f in array array['trends(text)','quitter(jsonb)','acheter(jsonb)','payer()','places(int)','classes(text,int)','tableau(text,int,uuid)','avatar_permis(text,boolean)','ferme(int)','jetons(int)'] loop
  execute 'alter function public.'||f||' set search_path=public,pg_temp';
 end loop;
end $$;
commit;

-- Pour vérifier, en lecture seule (enlève les tirets et lance cette requête seule). Les six colonnes doivent dire true :
-- select not has_function_privilege('anon','joue(jsonb)','execute') as stats_reservees, not partie_ok('{"score":250000}') as faux_score_refuse, not pseudo_ok('Alice_DEV') as nom_dev_refuse,
--  (select count(*)=3 from pg_trigger where tgname in('partie_valide','comptes_limite','masque_garde')) as controles_en_place, (select count(*)=12 from days where day in(4,5,6)) as trois_jours_prets,
--  not exists(select 1 from pg_proc where pronamespace='public'::regnamespace and 'search_path=public'=any(proconfig)) as tables_temporaires_bloquees;
-- Pour voir les parties déjà enregistrées qui seraient refusées aujourd'hui, donc peut-être des triches (enlève les tirets et lance cette requête seule) :
-- select n.nom, c.day as jour, c.score, c.cree from comptes_parties c left join pseudos n using(user_id) where not partie_ok(c.partie) order by c.score desc nulls last;
