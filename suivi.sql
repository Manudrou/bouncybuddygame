-- Suivi anonyme de Bouncy Buddy. À coller une seule fois dans Supabase > SQL Editor > Run.
-- Les statistiques sont de simples compteurs anonymes. Seul le classement garde un pseudo, un avatar et un total, si le joueur le demande.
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

-- Classement mondial : pseudo choisi, avatar et aura totale. Pas de compte, de courriel ni d'adresse IP.
-- Pour cacher un pseudo déplacé : Table Editor > joueurs > mettre « masque » à true.
create table if not exists joueurs(id uuid primary key, cle bytea not null, nom text not null, nomc text not null unique, av text not null default '0-1-0-0-0-0',
 total bigint not null default 0, dernier int not null default -1, jours int not null default 0, pieces int not null default 0, achats text[] not null default '{}', gain int[], masque boolean not null default false, maj timestamptz not null default clock_timestamp());
create index if not exists joueurs_rang on joueurs(total desc, maj);
alter table joueurs enable row level security;
-- Prix des cosmétiques (les mêmes que COST dans avatar.js) et jours où les pièces ont été données.
create table if not exists prix(item text primary key, prix int not null);
insert into prix values('2-12',100),('2-13',300),('2-14',800),('2-15',2500),('3-8',150),('3-9',400),('4-6',200),('4-7',900),('5-3',100),('5-4',500),('5-5',1200),('5-6',2000) on conflict(item) do update set prix=excluded.prix;
create table if not exists paies(jour int primary key);
alter table prix enable row level security;
alter table paies enable row level security;

-- Une fois par jour (heure UTC) : des pièces pour les 99 premiers qui ont joué récemment.
create or replace function payer(auj int) returns void language plpgsql set search_path=public as $$
begin
 insert into paies values(auj) on conflict do nothing;
 if not found then return; end if;
 update joueurs j set gain=array[t.r,t.g],pieces=j.pieces+t.g from (
  select id,r::int r,(case when r=1 then 500 when r=2 then 400 when r=3 then 300 when r<11 then 200 when r<21 then 100 when r<51 then 40 else 15 end) g
  from (select id,dernier,row_number() over(order by total desc,maj) r from joueurs where not masque) x where r<=99 and dernier>=auj-2) t where j.id=t.id;
end $$;

create or replace function nomok(n text) returns boolean language sql immutable set search_path=public as $$
 select char_length(n) between 3 and 14 and n !~ '[<>"''`\\/@#:.,;=()\[\]{}|[:cntrl:]]'
  and regexp_replace(translate(lower(n),'013457àâäéèêëîïôöùûüç','oieastaaaeeeeiioouuuc'),'[ _*!?+-]','','g')
   !~ '(nigg|negre|fuck|shit|bitch|cunt|whore|rapist|faggot|porn|hitler|nazi|heil|kkk|pute|salop|encul|connar|conass|batard|niquer|niqueta|tapett|pedoph|violeur|puta|mierda|maric|verga|pendej|cabron|porra|caralh|viado|buceta|foder|arromb|chutiy|madarch|bhench|bhosd|randi|gaand|شرموط|قحب|كسم|منيوك|عرص)' $$;

-- Lit le classement. Avec un joueur (id, cle, nom, av, q=[[jour,score],...]), l'inscrit et ajoute au plus un score par jour.
create or replace function classement(p jsonb) returns jsonb language plpgsql security definer set search_path=public as $$
declare i uuid; k bytea; n text:=btrim(regexp_replace(coalesce(p->>'nom',''),'\s+',' ','g')); a text:=p->>'av'; j joueurs; e jsonb; d int; s int; auj int:=current_date-date '2026-12-28'; er text; r bigint;
begin
 perform payer(auj);
 if p->>'id' ~* '^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$' and length(p->>'cle') between 20 and 80 then
  i:=(p->>'id')::uuid; k:=sha256(convert_to(p->>'cle','UTF8'));
  if a is null or a !~ '^[0-9]{1,2}(-[0-9]{1,2}){5}$' then a:='0-1-0-0-0-0'; end if;
  select * into j from joueurs where id=i for update;
  -- Un élément payant non acheté est retiré de l'avatar
  select string_agg(case when exists(select 1 from prix x where x.item=(o-1)||'-'||v) and not coalesce(((o-1)||'-'||v)=any(j.achats),false) then '0' else v end,'-' order by o) into a from unnest(string_to_array(a,'-')) with ordinality t(v,o);
  if j.id is not null and j.cle<>k then j:=null; er:='cle';
  elsif j.id is null then
   if not nomok(n) then er:='nom';
   else begin insert into joueurs(id,cle,nom,nomc,av) values(i,k,n,lower(replace(n,' ','')),a) returning * into j; exception when unique_violation then er:='pris'; end; end if;
  else
   if n<>'' and n<>j.nom then
    if not nomok(n) then er:='nom';
    else begin update joueurs set nom=n,nomc=lower(replace(n,' ','')) where id=i returning * into j; exception when unique_violation then er:='pris'; end; end if;
   end if;
   if a<>j.av then update joueurs set av=a where id=i returning * into j; end if;
  end if;
  if j.id is not null and jsonb_typeof(p->'q')='array' then
   for e in select value from jsonb_array_elements(p->'q') order by (value->>0)::int limit 40 loop
    d:=(e->>0)::int; s:=(e->>1)::int;
    if d>j.dernier and d between auj-30 and auj+1 and s between 0 and 250000 then
     update joueurs set total=total+s,dernier=d,jours=jours+1,maj=clock_timestamp() where id=i returning * into j; end if;
   end loop;
  end if;
 end if;
 if j.id is not null then select count(*)+1 into r from joueurs x where not x.masque and x.id<>j.id and (x.total>j.total or x.total=j.total and x.maj<j.maj); end if;
 return jsonb_build_object('er',er,'n',(select count(*) from joueurs where not masque),
  'moi',case when j.id is not null then jsonb_build_object('nom',j.nom,'total',j.total,'rang',r,'av',j.av,'pieces',j.pieces,'achats',to_jsonb(j.achats),'gain',to_jsonb(j.gain)) end,
  'top',(select coalesce(jsonb_agg(jsonb_build_array(t.nom,t.av,t.total) order by t.total desc,t.maj),'[]') from (select nom,av,total,maj from joueurs where not masque order by total desc,maj limit 99) t));
end $$;

create or replace function acheter(p jsonb) returns jsonb language plpgsql security definer set search_path=public as $$
declare j joueurs; c int; ok boolean:=false;
begin
 select * into j from joueurs where id::text=lower(p->>'id') and cle=sha256(convert_to(p->>'cle','UTF8')) for update;
 select x.prix into c from prix x where x.item=p->>'item';
 if j.id is null or c is null then return jsonb_build_object('ok',false); end if;
 if p->>'item'=any(j.achats) then ok:=true;
 elsif j.pieces>=c then update joueurs set pieces=pieces-c,achats=array_append(achats,p->>'item') where id=j.id returning * into j; ok:=true; end if;
 return jsonb_build_object('ok',ok,'pieces',j.pieces,'achats',to_jsonb(j.achats));
end $$;

create or replace function quitter(p jsonb) returns void language sql security definer set search_path=public as $$
 delete from joueurs where id::text=lower(p->>'id') and cle=sha256(convert_to(p->>'cle','UTF8')) $$;
revoke all on joueurs, prix, paies from public, anon;
revoke execute on function classement(jsonb), quitter(jsonb), acheter(jsonb), nomok(text), payer(int) from public;
grant execute on function classement(jsonb), quitter(jsonb), acheter(jsonb) to anon;
