-- Suivi anonyme de Max Aura. À coller une seule fois dans Supabase > SQL Editor > Run.
-- Aucun nom, compte, adresse IP ni identifiant de joueur n'est enregistré : seulement des compteurs.
create table if not exists stats(lang text, cat text, k text, n bigint not null default 0, primary key(lang,cat,k));
create table if not exists misses(lang text, cat text, k text, n bigint not null default 0, primary key(lang,cat,k));
create table if not exists days(lang text, day int, qs jsonb not null, primary key(lang,day));
alter table stats enable row level security;
alter table misses enable row level security;
alter table days enable row level security;
revoke all on stats, misses, days from public;

-- Une question jouée : #n parties, #a réponses, #s points, #w erreurs, puis un compteur par réponse.
create or replace function joue(p jsonb) returns void language plpgsql security definer set search_path=public as $$
declare l text:=p->>'l'; c text:=p->>'c'; a int:=least(greatest((p->>'a')::int,0),80); s int:=least(greatest((p->>'s')::int,0),200000); w int:=least(greatest((p->>'w')::int,0),80);
begin
 if l is null or l not in('fr','en','es','pt','hi','ar') or c is null or c !~ '^[gmlc][0-9]{1,2}$' then return; end if;
 insert into stats values(l,c,'#n',1),(l,c,'#a',a),(l,c,'#s',s),(l,c,'#w',w) on conflict(lang,cat,k) do update set n=stats.n+excluded.n;
 if (select count(*) from stats where lang=l and cat=c)<4000 then
  insert into stats select l,c,x,1 from (select distinct left(value,60) x from jsonb_array_elements_text(coalesce(p->'i','[]')) limit 80) q where x<>'' and x not like '#%' on conflict(lang,cat,k) do update set n=stats.n+1;
 end if;
 if (select count(*) from misses where lang=l and cat=c)<4000 then
  insert into misses select l,c,x,1 from (select distinct lower(left(value,50)) x from jsonb_array_elements_text(coalesce(p->'m','[]')) limit 12) q where x<>'' on conflict(lang,cat,k) do update set n=misses.n+1;
 end if;
end $$;

-- Moyennes et 60 réponses les plus données par thème.
create or replace function trends(l text) returns jsonb language sql stable security definer set search_path=public as $$
 select coalesce(jsonb_object_agg(cat,o),'{}') from (
  select cat, jsonb_object_agg(k,n) o from (
   select cat,k,n,row_number() over(partition by cat,k like '#%' order by n desc) r from stats where lang=l) t
  where r<=60 group by cat) u $$;

-- Partie du jour : le premier joueur propose, tout le monde reçoit la même. Rend aussi les questions déjà utilisées.
create or replace function day(l text, d int, q jsonb) returns jsonb language plpgsql security definer set search_path=public as $$
begin
 if q is not null and l in('fr','en','es','pt','hi','ar') and jsonb_typeof(q)='array' and jsonb_array_length(q)=6 and length(q::text)<260
  and abs(d-(current_date-date '2026-12-28'))<=1
  and not exists(select 1 from jsonb_array_elements_text(q) e where e !~ '^[gmlc][0-9]{1,2}([|][scenlxw]:[^&]{0,2}(&[scenlxw]:[^&]{0,2})?)?$')
 then insert into days values(l,d,q) on conflict do nothing; end if;
 return jsonb_build_object('q',(select qs from days where lang=l and day=d),
  'used',(select coalesce(jsonb_agg(e order by day,o),'[]') from days, jsonb_array_elements_text(qs) with ordinality x(e,o) where lang=l and day<d));
end $$;

do $$ begin if not exists(select 1 from pg_roles where rolname='anon') then create role anon; end if; end $$;
revoke all on stats, misses, days from anon;
revoke execute on function joue(jsonb), trends(text), day(text,int,jsonb) from public;
grant execute on function joue(jsonb), trends(text), day(text,int,jsonb) to anon;
