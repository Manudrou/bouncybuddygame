-- Trois classements et jetons selon la place du jour. À coller dans Supabase > SQL Editor > Run, si suivi.sql a été lancé avant le 1er janvier 2027.
-- Pour une nouvelle installation, suivi.sql suffit : il contient déjà tout ceci. Peut être relancé sans danger.
-- Attention : ce fichier remet les fonctions d'avant le badge DEV. Si tu le relances, relance ensuite badge-dev.sql, sinon la liasse de billets n'est plus protégée.
-- N'efface rien : l'aura totale, les jetons, les achats et les parties restent. La première journée payée est celle du lancement, en date UTC.
begin;
-- Le score de chaque partie est déjà dans comptes_parties (comptes.sql) : on le sort dans une colonne que la base calcule seule. Un score impossible est ignoré.
alter table comptes_parties add column if not exists score int generated always as
 (case when partie->>'score' ~ '^([0-9]{1,5}|1[0-9]{5}|2[0-4][0-9]{4}|250000)$' then (partie->>'score')::int end) stored;
create index if not exists comptes_parties_jour on comptes_parties(day,user_id,cree) include(score);
-- Joueurs déjà inscrits : leur aura totale, leurs jetons et leurs achats ne changent pas. Les jours déjà comptés viennent de leurs parties et de leur journal d'aura.
alter table joueurs add column if not exists scores jsonb not null default '{}', add column if not exists inscrit timestamptz not null default now(),
 add column if not exists base int, add column if not exists vu int not null default -1;
update joueurs j set base=j.dernier,scores=coalesce((select jsonb_object_agg(x.jour,x.s) from (
  select distinct on(y.jour) y.jour,y.s from (
   select c.day jour,coalesce(c.score,0) s,0 ordre,c.cree from comptes_parties c where c.user_id=j.user_id
   union all select case when e.key ~ '^[0-9]{1,5}$' then e.key::int end,case when e.value ~ '^[0-9]{1,6}$' then e.value::int end,1,null
    from comptes_progres g,jsonb_each_text(case when jsonb_typeof(g.progres->'log')='object' then g.progres->'log' else '{}' end) e where g.user_id=j.user_id) y
  where y.jour<=j.dernier and y.s<=250000 order by y.jour,y.ordre,y.cree,y.s desc) x),'{}') where j.base is null;
alter table joueurs alter column base set default -1, alter column base set not null;
-- Prix des cosmétiques, en jetons (les mêmes que COST dans avatar.js)
create table if not exists prix(item text primary key, prix int not null);
insert into prix values('5-3',100),('2-12',150),('3-8',200),('4-6',250),('2-13',350),('3-9',450),('5-4',600),('2-14',800),('4-7',1000),('5-5',1300),('5-6',1800),('2-15',2500) on conflict(item) do update set prix=excluded.prix;
-- Journées fermées et payées. La première ligne est la veille de l'installation : rien n'est payé jusqu'à ce jour-là compris.
create table if not exists journees(jour int primary key, payee timestamptz not null default now());
insert into journees(jour) select (now() at time zone 'utc')::date-date '2026-12-28'-1 where not exists(select 1 from journees);
-- Places finales de chaque journée payée. Elles ne changent plus, et partent avec le joueur s'il quitte le classement.
create table if not exists gains(user_id uuid not null references joueurs(user_id) on delete cascade, jour int not null, score int not null, place int not null, jetons int not null, primary key(user_id,jour));
create index if not exists gains_jour on gains(jour,place);
alter table joueurs enable row level security;
alter table prix enable row level security;
alter table journees enable row level security;
alter table gains enable row level security;

-- Jour 0 = lundi 28 décembre 2026. Une journée ferme le lendemain à 12 h UTC, quand elle est finie partout sur Terre.
create or replace function ferme(d int) returns timestamptz language sql immutable set search_path=public as $$
 select (timestamp '2026-12-29 12:00'+d*interval '1 day') at time zone 'utc' $$;

-- Jetons selon la place finale du jour (les mêmes que GAIN dans avatar.js)
create or replace function jetons(place int) returns int language sql immutable set search_path=public as $$
 select case when place<1 then 0 when place=1 then 150 when place=2 then 125 when place=3 then 110 when place<=10 then 90 when place<=20 then 75
  when place<=30 then 60 when place<=40 then 50 when place<=50 then 40 else 30 end $$;

-- Places d'une journée, d'après la première partie reçue de chaque joueur. À égalité, même place : 1, 1, 3.
-- Pour une journée payante, la partie et l'inscription doivent être arrivées avant la fermeture. L'heure vient de la base, jamais du navigateur.
create or replace function places(d int) returns table(user_id uuid, score int, place int) language sql stable set search_path=public as $$
 select p.user_id,p.score,(rank() over(order by p.score desc))::int
 from (select distinct on(c.user_id) c.user_id,c.score,c.cree from comptes_parties c where c.day=d order by c.user_id,c.cree) p
 join joueurs j using(user_id) join pseudos using(user_id)
 where p.score>0 and not j.masque and (d<=(select min(jour) from journees) or p.cree<ferme(d) and j.inscrit<ferme(d)) $$;

-- Paie chaque journée fermée, une seule fois et dans l'ordre. Si deux joueurs arrivent en même temps, le deuxième attend puis ne paie rien.
-- La minute en plus laisse finir les envois commencés juste avant la fermeture.
create or replace function payer() returns void language plpgsql set search_path=public as $$
declare d int;
begin
 loop
  select max(jour)+1 into d from journees;
  exit when d is null or now()<ferme(d)+interval '1 minute';
  insert into journees(jour) values(d) on conflict do nothing;
  exit when not found;
  with g as (insert into gains(user_id,jour,score,place,jetons) select p.user_id,d,p.score,p.place,jetons(p.place) from places(d) p returning *)
  update joueurs j set pieces=j.pieces+g.jetons,gain=array[g.place,g.jetons] from g where j.user_id=g.user_id;
 end loop;
end $$;

-- Un classement complet : « tout », « semaine » (du lundi au dimanche qui contient d) ou « jour ».
create or replace function classes(v text, d int) returns table(user_id uuid, score bigint, place int, jetons int) language plpgsql stable set search_path=public as $$
#variable_conflict use_column
declare debut int:=(select min(jour)+1 from journees); lundi int:=d-d%7;
begin
 if v='tout' then
  return query select j.user_id,j.total,(rank() over(order by j.total desc))::int,null::int from joueurs j join pseudos using(user_id) where not j.masque;
 elsif v='semaine' then
  -- Un jour joué sans compte n'a pas de partie enregistrée : son score vient de l'aura totale (joueurs.scores)
  return query with p as (select distinct on(c.user_id,c.day) c.user_id,c.day,coalesce(c.score,0) score from comptes_parties c where c.day between lundi and lundi+6 order by c.user_id,c.day,c.cree),
   s as (select p.user_id,p.score from p union all
    select j.user_id,e.value::int from joueurs j,jsonb_each_text(j.scores) e where e.key::int between lundi and lundi+6 and not exists(select 1 from p where p.user_id=j.user_id and p.day=e.key::int)),
   t as (select s.user_id,sum(s.score)::bigint score from s group by s.user_id)
  select t.user_id,t.score,(rank() over(order by t.score desc))::int,null::int from t join joueurs j using(user_id) join pseudos using(user_id) where t.score>0 and not j.masque;
 elsif d>=debut and exists(select 1 from journees where jour=d) then
  return query select g.user_id,g.score::bigint,g.place,g.jetons from gains g join joueurs j using(user_id) join pseudos using(user_id) where g.jour=d and not j.masque;
 else
  return query select p.user_id,p.score::bigint,p.place,case when d>=debut then jetons(p.place) end from places(d) p;
 end if;
end $$;

-- Ce qui est envoyé au jeu : top 99 en [nom,avatar,score,place,jetons], nombre de joueurs et ma ligne en [score,place,jetons].
create or replace function tableau(v text, d int, u uuid) returns jsonb language sql stable set search_path=public as $$
 with r as materialized (select x.user_id,x.score,x.place,x.jetons,p.nom,j.av from classes(v,d) x join pseudos p using(user_id) join joueurs j using(user_id))
 select jsonb_build_object('n',(select count(*) from r),
  'top',(select coalesce(jsonb_agg(jsonb_build_array(t.nom,t.av,t.score,t.place,t.jetons) order by t.place,lower(t.nom)),'[]') from (select * from r order by place,lower(nom) limit 99) t),
  'moi',(select jsonb_build_array(score,place,jetons) from r where user_id=u))
 -- Une journée est « provisoire », « payee » ou « sans » jetons (avant l'installation). fin : heure de la paie, en millisecondes.
 ||case when v='jour' then jsonb_build_object('d',d,'fin',(extract(epoch from ferme(d))*1000)::bigint,
  'etat',case when d<=(select min(jour) from journees) then 'sans' when exists(select 1 from journees where jour=d) then 'payee' else 'provisoire' end) else '{}' end $$;

-- Lit les classements, avec ou sans compte. j : le jour du joueur, d'après son appareil, à un jour près de la date UTC.
-- Joueur connecté : entrer=true l'inscrit ; av et q=[[jour,score],...] mettent son avatar et son aura totale à jour, un seul score par jour ;
-- vu : dernier jour dont il a vu le gain. Le joueur vient de la connexion (auth.uid()), jamais du navigateur.
create or replace function classement(p jsonb) returns jsonb language plpgsql security definer set search_path=public as $$
declare u uuid:=auth.uid(); a text:=p->>'av'; j joueurs; e record; auj int:=(now() at time zone 'utc')::date-date '2026-12-28'; ici int:=auj; er text; nn text; t jsonb;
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
  if a ~ '^[0-9]{1,2}(-[0-9]{1,2}){5}$' then
   -- Un élément payant non acheté est retiré de l'avatar
   select string_agg(case when exists(select 1 from prix x where x.item=(o-1)||'-'||v) and not coalesce(((o-1)||'-'||v)=any(j.achats),false) then '0' else v end,'-' order by o) into a from unnest(string_to_array(a,'-')) with ordinality t(v,o);
   if a<>j.av then update joueurs set av=a where user_id=u returning * into j; end if;
  end if;
  if p->>'vu' ~ '^[0-9]{1,5}$' then update joueurs set vu=greatest(vu,least((p->>'vu')::int,(select max(jour) from journees))) where user_id=u returning * into j; end if;
  -- Aura totale : chaque jour compte une fois, même s'il arrive en retard. Le score enregistré avec la partie passe avant celui du navigateur.
  for e in with c as (select distinct on(day) day,coalesce(score,0) s,cree from comptes_parties where user_id=u and day between auj-30 and auj+1 order by day,cree),
    q as (select (value->>0)::int as day,(value->>1)::int as s from jsonb_array_elements(case when jsonb_typeof(p->'q')='array' then p->'q' else '[]' end) limit 40)
   select day,s,cree from c union all select day,s,null from q where day between auj-30 and auj+1 and s between 0 and 250000 and day not in(select day from c) order by 1 loop
   if not j.scores ? e.day::text then
    update joueurs set scores=(select jsonb_object_agg(k,v) from jsonb_each(scores||jsonb_build_object(e.day,e.s)) x(k,v) where k::int>=auj-31),
     -- Jours d'avant ce classement : déjà dans le total, sauf si la partie est arrivée après
     total=total+case when e.day>base or coalesce(e.cree>inscrit,false) then e.s else 0 end,
     dernier=greatest(dernier,e.day),jours=jours+1,maj=clock_timestamp() where user_id=u returning * into j;
   end if;
  end loop;
 end if;
 t:=tableau('tout',0,u);
 return jsonb_build_object('er',er,'n',t->'n','top',t->'top',
  'moi',case when j.user_id is not null then jsonb_build_object('nom',nn,'total',j.total,'rang',(select count(*)+1 from joueurs x join pseudos using(user_id) where not x.masque and x.user_id<>u and x.total>j.total),
   'av',j.av,'pieces',j.pieces,'achats',to_jsonb(j.achats),'gain',to_jsonb(j.gain),
   'gains',(select coalesce(jsonb_agg(jsonb_build_array(g.jour,g.place,g.jetons) order by g.jour),'[]') from gains g where g.user_id=u and g.jour>j.vu)) end,
  'jour',tableau('jour',ici,u),'hier',tableau('jour',ici-1,u),'semaine',tableau('semaine',ici,u));
end $$;

create or replace function acheter(p jsonb) returns jsonb language plpgsql security definer set search_path=public as $$
declare j joueurs; c int; ok boolean:=false;
begin
 select * into j from joueurs where user_id=auth.uid() for update;
 select x.prix into c from prix x where x.item=p->>'item';
 if j.user_id is null or c is null then return jsonb_build_object('ok',false); end if;
 if p->>'item'=any(j.achats) then ok:=true;
 elsif j.pieces>=c then update joueurs set pieces=pieces-c,achats=array_append(achats,p->>'item') where user_id=j.user_id returning * into j; ok:=true; end if;
 return jsonb_build_object('ok',ok,'pieces',j.pieces,'achats',to_jsonb(j.achats));
end $$;

create or replace function quitter(p jsonb) returns void language sql security definer set search_path=public as $$
 delete from joueurs where user_id=auth.uid() $$;

-- Accès API, au strict minimum : aucune table lisible, et trois fonctions. Lire les classements ne demande pas de compte.
revoke all on joueurs, prix, journees, gains from public, anon, authenticated;
revoke all on function classement(jsonb), quitter(jsonb), acheter(jsonb), payer(), places(int), classes(text,int), tableau(text,int,uuid), ferme(int), jetons(int) from public, anon, authenticated;
grant execute on function classement(jsonb) to anon, authenticated;
grant execute on function quitter(jsonb), acheter(jsonb) to authenticated;
-- L'ancienne paie, faite selon l'aura totale, s'arrête ici. Sa table paies ne sert plus, mais elle reste.
drop function if exists payer(int);
commit;

-- Pour vérifier, en lecture seule (enlève les tirets et lance cette requête seule) :
-- select (select min(jour)+1 from journees) as premiere_journee_payee, ferme((select max(jour)+1 from journees)) as prochaine_paie,
--  (select count(*) from joueurs) as inscrits, (select count(*) from prix) as prix, has_function_privilege('anon','payer()','execute') as paie_ouverte_a_tous;
