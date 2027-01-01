-- Hrafnaþing: gagnagrunnur fyrir notendur, stigatöflu og dóm um umdeild svör.
--
-- Keyrt einu sinni í Supabase: SQL Editor → New query → líma allt → Run.
-- Óhætt að keyra aftur síðar (t.d. eftir uppfærslu); gögn haldast.
--
-- Öryggi: Töflurnar eru í skemanu "hrafn", sem vefþjónusta Supabase sýnir ekki.
-- Vefsíðan getur aðeins kallað á föllin neðst (í "public"), og hvert þeirra
-- krefst fjölskyldukóða, nafns og PIN. Fyrsti notandinn sem skráir sig
-- ákveður fjölskyldukóðann.

create schema if not exists hrafn;
create extension if not exists pgcrypto with schema extensions;

-- ---------- töflur ----------
create table if not exists hrafn.stillingar (
  lykill text primary key,
  gildi  text not null
);

create table if not exists hrafn.leikmenn (
  id       uuid primary key default gen_random_uuid(),
  nafn     text not null,
  pin_hash text not null,
  stofnad  timestamptz not null default now()
);
create unique index if not exists leikmenn_nafn on hrafn.leikmenn (lower(nafn));

create table if not exists hrafn.leikir (
  leikmadur   uuid not null references hrafn.leikmenn(id) on delete cascade,
  dags        date not null,
  nidurstodur jsonb not null default '[]',
  stig        int  not null default 0,
  lokid       boolean not null default false,
  uppfaert    timestamptz not null default now(),
  primary key (leikmadur, dags)
);

create table if not exists hrafn.umdeild (
  id              bigint generated always as identity primary key,
  spurning        text not null,           -- id spurningar
  spurningatexti  text not null,
  svar            text not null,           -- eins og leikmaður skrifaði það
  lykill          text not null,           -- staðlað svar (án sérstafa)
  stada           text not null default 'opid' check (stada in ('opid', 'samthykkt', 'hafnad')),
  flokkur         int check (flokkur between 1 and 5),
  stofnad         timestamptz not null default now(),
  afgreitt        timestamptz,
  unique (spurning, lykill)
);

-- Hver leikmaður sem stóð við umdeilt svar, og hvaða dag.
create table if not exists hrafn.umdeild_tilvik (
  umdeilt   bigint not null references hrafn.umdeild(id) on delete cascade,
  leikmadur uuid   not null references hrafn.leikmenn(id) on delete cascade,
  dags      date   not null,
  primary key (umdeilt, leikmadur, dags)
);
-- Svar úr æfingaleik: fer í dóm en gefur engin stig.
alter table hrafn.umdeild_tilvik add column if not exists aefing boolean not null default false;
-- Rétt stafsetning að mati dómara (null ef svarið er rétt skrifað). Síðasta leiðréttingin gildir.
alter table hrafn.umdeild add column if not exists leidrett text;

create table if not exists hrafn.atkvaedi (
  umdeilt   bigint not null references hrafn.umdeild(id) on delete cascade,
  leikmadur uuid   not null references hrafn.leikmenn(id) on delete cascade,
  samthykkt boolean not null,
  flokkur   int check (flokkur between 1 and 5),  -- hversu sjaldgæft svarið er að mati kjósanda
  primary key (umdeilt, leikmadur)
);

alter table hrafn.stillingar     enable row level security;
alter table hrafn.leikmenn       enable row level security;
alter table hrafn.leikir         enable row level security;
alter table hrafn.umdeild        enable row level security;
alter table hrafn.umdeild_tilvik enable row level security;
alter table hrafn.atkvaedi       enable row level security;

revoke all on schema hrafn from public;
do $$ begin
  if exists (select 1 from pg_roles where rolname = 'anon') then
    execute 'revoke all on schema hrafn from anon';
  end if;
  if exists (select 1 from pg_roles where rolname = 'authenticated') then
    execute 'revoke all on schema hrafn from authenticated';
  end if;
end $$;

-- ---------- innri föll (ekki aðgengileg vefnum) ----------

-- Skilar id leikmanns ef kóði, nafn og PIN passa, annars villa.
create or replace function hrafn.sannreyna(p_kodi text, p_nafn text, p_pin text)
returns uuid language plpgsql security definer
set search_path = hrafn, extensions, public as $$
declare v_hash text; v_id uuid; v_pin text;
begin
  select gildi into v_hash from stillingar where lykill = 'fjolskyldukodi';
  if v_hash is null or crypt(lower(trim(coalesce(p_kodi, ''))), v_hash) <> v_hash then
    raise exception 'Rangur fjölskyldukóði.';
  end if;
  select id, pin_hash into v_id, v_pin from leikmenn where lower(nafn) = lower(trim(coalesce(p_nafn, '')));
  if v_id is null or crypt(coalesce(p_pin, ''), v_pin) <> v_pin then
    raise exception 'Rangt nafn eða PIN.';
  end if;
  return v_id;
end $$;

-- Uppfærir stig í leik út frá dómum um umdeild svör.
create or replace function hrafn.endurreikna(p_leikmadur uuid, p_dags date)
returns void language plpgsql security definer
set search_path = hrafn, extensions, public as $$
begin
  update leikir g set nidurstodur = coalesce((
    select jsonb_agg(
      case when coalesce((t.e->>'umdeilt')::boolean, false) then
        t.e || coalesce((
          select case u.stada
                   when 'samthykkt' then jsonb_strip_nulls(jsonb_build_object('stig', u.flokkur * 20, 'flokkur', u.flokkur,
                                                                       'domur', 'samthykkt', 'leidrett', u.leidrett))
                   when 'hafnad'    then jsonb_build_object('stig', 0, 'flokkur', 0, 'domur', 'hafnad')
                   else jsonb_build_object('domur', 'opid')
                 end
          from umdeild u where u.spurning = t.e->>'id' and u.lykill = t.e->>'lykill'), '{}'::jsonb)
      else t.e end
      order by t.nr)
    from jsonb_array_elements(g.nidurstodur) with ordinality as t(e, nr)), '[]'::jsonb)
  where g.leikmadur = p_leikmadur and g.dags = p_dags;

  update leikir g set stig = (
    select coalesce(sum(coalesce((e->>'stig')::int, 0)), 0) from jsonb_array_elements(g.nidurstodur) e)
  where g.leikmadur = p_leikmadur and g.dags = p_dags;
end $$;

-- Fjöldi virkra leikmanna gagnvart umdeildu svari: þeir sem hafa spilað leik dagsins
-- síðustu 14 daga eða greitt atkvæði um svarið (sá sem svaraði telst alltaf með).
create or replace function hrafn.virkir(p_umdeilt bigint)
returns int language sql stable security definer
set search_path = hrafn, extensions, public as $$
  select count(*)::int from leikmenn l
   where exists (select 1 from leikir g where g.leikmadur = l.id and g.uppfaert > now() - interval '14 days')
      or exists (select 1 from atkvaedi a where a.umdeilt = p_umdeilt and a.leikmadur = l.id);
$$;

-- Hvenær frestur til að dæma rennur út; eftir það ræður meirihluti greiddra atkvæða.
create or replace function hrafn.frestur(p_stofnad timestamptz)
returns timestamptz language sql stable
set search_path = hrafn, extensions, public as $$
  select p_stofnad + interval '5 days';
$$;

-- Athugar hvort meirihluti virkra leikmanna (eða greiddra atkvæða, sé fresturinn liðinn)
-- hafi samþykkt eða hafnað svari. Á jöfnu er svarinu hafnað.
create or replace function hrafn.meta(p_umdeilt bigint)
returns void language plpgsql security definer
set search_path = hrafn, extensions, public as $$
declare v_alls int; v_ja int; v_nei int; v_ja_annarra int; v_flokkur int; r record;
begin
  if (select stada from umdeild where id = p_umdeilt) <> 'opid' then return; end if;
  select count(*) filter (where samthykkt), count(*) filter (where not samthykkt)
    into v_ja, v_nei from atkvaedi where umdeilt = p_umdeilt;
  -- Já frá öðrum en þeim sem stóðu við svarið (enginn samþykkir sitt eigið svar einn).
  select count(*) into v_ja_annarra from atkvaedi a
   where a.umdeilt = p_umdeilt and a.samthykkt
     and not exists (select 1 from umdeild_tilvik t where t.umdeilt = p_umdeilt and t.leikmadur = a.leikmadur);

  if (select now() >= frestur(stofnad) from umdeild where id = p_umdeilt) then
    v_alls := v_ja + v_nei;
  else
    v_alls := virkir(p_umdeilt);
  end if;

  if v_ja * 2 > v_alls and v_ja_annarra >= 1 then
    select coalesce(round(avg(flokkur))::int, 3) into v_flokkur
      from atkvaedi where umdeilt = p_umdeilt and samthykkt and flokkur is not null;
    update umdeild set stada = 'samthykkt', flokkur = v_flokkur, afgreitt = now() where id = p_umdeilt;
  elsif v_nei >= 1 and (v_alls - v_nei) * 2 <= v_alls then
    update umdeild set stada = 'hafnad', afgreitt = now() where id = p_umdeilt;
  else
    return;
  end if;

  for r in select leikmadur, dags from umdeild_tilvik where umdeilt = p_umdeilt loop
    perform endurreikna(r.leikmadur, r.dags);
  end loop;
end $$;

revoke all on function hrafn.sannreyna(text, text, text) from public;
revoke all on function hrafn.endurreikna(uuid, date) from public;
revoke all on function hrafn.meta(bigint) from public;
revoke all on function hrafn.virkir(bigint) from public;
revoke all on function hrafn.frestur(timestamptz) from public;

-- ---------- föll sem vefsíðan kallar á ----------

create or replace function public.nyskra(kodi text, nafn text, pin text)
returns json language plpgsql security definer
set search_path = hrafn, extensions, public as $$
declare v_hash text; v_nafn text := trim(coalesce(nafn, '')); v_id uuid;
begin
  if length(v_nafn) < 1 or length(v_nafn) > 30 then raise exception 'Nafn þarf að vera 1–30 stafir.'; end if;
  if coalesce(pin, '') !~ '^[0-9]{4}$' then raise exception 'PIN þarf að vera 4 tölustafir.'; end if;
  select gildi into v_hash from stillingar where lykill = 'fjolskyldukodi';
  if v_hash is null then
    -- Fyrsti notandinn ákveður fjölskyldukóðann.
    if length(trim(coalesce(kodi, ''))) < 4 then raise exception 'Fjölskyldukóði þarf að vera minnst 4 stafir.'; end if;
    insert into stillingar values ('fjolskyldukodi', crypt(lower(trim(kodi)), gen_salt('bf')));
  elsif crypt(lower(trim(coalesce(kodi, ''))), v_hash) <> v_hash then
    raise exception 'Rangur fjölskyldukóði.';
  end if;
  if exists (select 1 from leikmenn l where lower(l.nafn) = lower(v_nafn)) then
    raise exception 'Nafnið „%“ er þegar skráð. Veldu annað eða skráðu þig inn.', v_nafn;
  end if;
  insert into leikmenn (nafn, pin_hash) values (v_nafn, crypt(pin, gen_salt('bf'))) returning id into v_id;
  return json_build_object('nafn', v_nafn);
end $$;

create or replace function public.innskra(kodi text, nafn text, pin text)
returns json language plpgsql security definer
set search_path = hrafn, extensions, public as $$
declare v_id uuid;
begin
  v_id := sannreyna(kodi, nafn, pin);
  return (select json_build_object('nafn', l.nafn) from leikmenn l where l.id = v_id);
end $$;

create or replace function public.breyta_pin(kodi text, nafn text, pin text, nytt_pin text)
returns void language plpgsql security definer
set search_path = hrafn, extensions, public as $$
declare v_id uuid;
begin
  v_id := sannreyna(kodi, nafn, pin);
  if coalesce(nytt_pin, '') !~ '^[0-9]{4}$' then raise exception 'PIN þarf að vera 4 tölustafir.'; end if;
  update leikmenn set pin_hash = crypt(nytt_pin, gen_salt('bf')) where id = v_id;
end $$;

-- Vistar stöðu leiks dagsins. Kláraður leikur er ekki yfirskrifaður.
create or replace function public.vista_leik(kodi text, nafn text, pin text, dags date, nidurstodur jsonb, lokid boolean)
returns json language plpgsql security definer
set search_path = hrafn, extensions, public as $$
#variable_conflict use_column
declare v_id uuid; v_e jsonb; v_umdeilt bigint; v_dags date := dags;
begin
  v_id := sannreyna(kodi, nafn, pin);
  if jsonb_typeof(nidurstodur) <> 'array' or jsonb_array_length(nidurstodur) > 20 then
    raise exception 'Ógild gögn.';
  end if;
  insert into leikir as g (leikmadur, dags, nidurstodur, lokid)
    values (v_id, v_dags, nidurstodur, coalesce(lokid, false))
  on conflict on constraint leikir_pkey do update
    set nidurstodur = excluded.nidurstodur, lokid = excluded.lokid, uppfaert = now()
    where not g.lokid and jsonb_array_length(excluded.nidurstodur) >= jsonb_array_length(g.nidurstodur);

  -- Skrá umdeild svör og telja leikmanninn sjálfan sem samþykkjanda.
  for v_e in select e from leikir g, jsonb_array_elements(g.nidurstodur) e
             where g.leikmadur = v_id and g.dags = v_dags and coalesce((e->>'umdeilt')::boolean, false) loop
    insert into umdeild (spurning, spurningatexti, svar, lykill)
      values (v_e->>'id', coalesce(v_e->>'texti', ''), coalesce(v_e->>'svar', ''), v_e->>'lykill')
      on conflict (spurning, lykill) do nothing;
    select id into v_umdeilt from umdeild where spurning = v_e->>'id' and lykill = v_e->>'lykill';
    insert into umdeild_tilvik values (v_umdeilt, v_id, v_dags) on conflict do nothing;
    insert into atkvaedi (umdeilt, leikmadur, samthykkt) values (v_umdeilt, v_id, true) on conflict do nothing;
    perform meta(v_umdeilt);
  end loop;

  perform endurreikna(v_id, v_dags);
  return (select json_build_object('nidurstodur', g.nidurstodur, 'stig', g.stig, 'lokid', g.lokid)
          from leikir g where g.leikmadur = v_id and g.dags = v_dags);
end $$;

-- Sendir umdeilt svar úr æfingaleik í dóm (engin stig, en bætist á svaralistann ef samþykkt).
create or replace function public.senda_umdeilt(kodi text, nafn text, pin text, dags date,
                                                 spurning text, texti text, svar text, lykill text)
returns json language plpgsql security definer
set search_path = hrafn, extensions, public as $$
#variable_conflict use_column
declare v_id uuid; v_umdeilt bigint; v_dags date := dags;
        v_spurning text := spurning; v_texti text := coalesce(texti, ''); v_svar text := svar; v_lykill text := lykill;
begin
  v_id := sannreyna(kodi, nafn, pin);
  if coalesce(v_spurning, '') = '' or coalesce(v_lykill, '') = '' or coalesce(v_svar, '') = ''
     or length(v_svar) > 100 or length(v_texti) > 300 or length(v_spurning) > 100 then
    raise exception 'Ógild gögn.';
  end if;
  insert into umdeild as u (spurning, spurningatexti, svar, lykill)
    values (v_spurning, v_texti, v_svar, v_lykill)
    on conflict on constraint umdeild_spurning_lykill_key do nothing;
  select u.id into v_umdeilt from umdeild u where u.spurning = v_spurning and u.lykill = v_lykill;
  insert into umdeild_tilvik (umdeilt, leikmadur, dags, aefing) values (v_umdeilt, v_id, v_dags, true) on conflict do nothing;
  insert into atkvaedi (umdeilt, leikmadur, samthykkt) values (v_umdeilt, v_id, true) on conflict do nothing;
  perform meta(v_umdeilt);
  return (select json_build_object('stada', u.stada, 'flokkur', u.flokkur, 'leidrett', u.leidrett) from umdeild u where u.id = v_umdeilt);
end $$;

create or replace function public.saekja_leik(kodi text, nafn text, pin text, dags date)
returns json language plpgsql security definer
set search_path = hrafn, extensions, public as $$
#variable_conflict use_column
declare v_id uuid; v_dags date := dags;
begin
  v_id := sannreyna(kodi, nafn, pin);
  perform endurreikna(v_id, v_dags);
  return (select json_build_object('nidurstodur', g.nidurstodur, 'stig', g.stig, 'lokid', g.lokid)
          from leikir g where g.leikmadur = v_id and g.dags = v_dags);
end $$;

-- Stigatöflur: dagsins, vikunnar (frá mánudegi, 5 bestu dagar), mánaðarins (20 bestu dagar)
-- og frá upphafi (meðaltal á leik; þeir sem hafa spilað færri en 10 leiki raðast aftast).
create or replace function public.stigatafla(kodi text, nafn text, pin text, dags date)
returns json language plpgsql security definer
set search_path = hrafn, extensions, public as $$
#variable_conflict use_column
declare v_dags date := dags; v_vika date := dags - ((extract(isodow from dags)::int) - 1);
        v_manudur date := date_trunc('month', dags)::date;
begin
  perform sannreyna(kodi, nafn, pin);
  return json_build_object(
    'dagur', (select coalesce(json_agg(json_build_object('nafn', l.nafn, 'stig', g.stig) order by g.stig desc, l.nafn), '[]')
              from leikir g join leikmenn l on l.id = g.leikmadur where g.lokid and g.dags = v_dags),
    'vika', (select coalesce(json_agg(x order by (x->>'stig')::int desc, x->>'nafn'), '[]') from (
              select json_build_object('nafn', l.nafn, 'stig', sum(g.stig) filter (where g.nr <= 5), 'leikir', count(*)) x
              from (select leikmadur, stig, row_number() over (partition by leikmadur order by stig desc, dags) nr
                    from leikir where lokid and dags between v_vika and v_dags) g
              join leikmenn l on l.id = g.leikmadur group by l.nafn) s),
    'manudur', (select coalesce(json_agg(x order by (x->>'stig')::int desc, x->>'nafn'), '[]') from (
              select json_build_object('nafn', l.nafn, 'stig', sum(g.stig) filter (where g.nr <= 20), 'leikir', count(*)) x
              from (select leikmadur, stig, row_number() over (partition by leikmadur order by stig desc, dags) nr
                    from leikir where lokid and dags between v_manudur and v_dags) g
              join leikmenn l on l.id = g.leikmadur group by l.nafn) s),
    'allt', (select coalesce(json_agg(x order by (x->>'gildur')::boolean desc, (x->>'medaltal')::numeric desc, x->>'nafn'), '[]') from (
              select json_build_object('nafn', l.nafn, 'stig', sum(g.stig), 'leikir', count(*),
                                       'medaltal', round(avg(g.stig), 1), 'gildur', count(*) >= 10,
                                       'dagar', json_agg(g.dags order by g.dags)) x
              from leikir g join leikmenn l on l.id = g.leikmadur
              where g.lokid group by l.nafn) s),
    'vika_fra', v_vika
  );
end $$;

-- Umdeild svör sem bíða dóms, með stöðu atkvæða.
create or replace function public.umdeild_svor(kodi text, nafn text, pin text)
returns json language plpgsql security definer
set search_path = hrafn, extensions, public as $$
declare v_id uuid; v_alls int; r record;
begin
  v_id := sannreyna(kodi, nafn, pin);
  select count(*) into v_alls from leikmenn;
  -- Frestur getur runnið út og leikmenn orðið óvirkir án þess að nokkur kjósi.
  for r in select u.id from umdeild u where u.stada = 'opid' loop
    perform meta(r.id);
  end loop;
  return json_build_object('leikmenn', v_alls, 'svor', (
    select coalesce(json_agg(json_build_object(
      'id', u.id, 'spurning', u.spurningatexti, 'svar', u.svar, 'leidrett', u.leidrett,
      'fra', (select json_agg(distinct l.nafn) from umdeild_tilvik t join leikmenn l on l.id = t.leikmadur where t.umdeilt = u.id),
      'ja', (select count(*) from atkvaedi a where a.umdeilt = u.id and a.samthykkt),
      'nei', (select count(*) from atkvaedi a where a.umdeilt = u.id and not a.samthykkt),
      'virkir', virkir(u.id),
      'frestur', frestur(u.stofnad),
      'frestur_lidinn', now() >= frestur(u.stofnad),
      'minn', (select json_build_object('samthykkt', a.samthykkt, 'flokkur', a.flokkur)
               from atkvaedi a where a.umdeilt = u.id and a.leikmadur = v_id),
      'mitt_svar', exists (select 1 from umdeild_tilvik t where t.umdeilt = u.id and t.leikmadur = v_id),
      'aefing', not exists (select 1 from umdeild_tilvik t where t.umdeilt = u.id and not t.aefing)
    ) order by u.stofnad), '[]')
    from umdeild u where u.stada = 'opid'));
end $$;

-- Dómari getur um leið leiðrétt stafsetningu svarsins (leidrett); null breytir engu.
-- Eldri útgáfu án leidrett er eytt svo að aðeins eitt fall beri nafnið.
drop function if exists public.greida_atkvaedi(text, text, text, bigint, boolean, int);
create or replace function public.greida_atkvaedi(kodi text, nafn text, pin text, umdeilt bigint, samthykkt boolean, flokkur int,
                                                    leidrett text default null)
returns json language plpgsql security definer
set search_path = hrafn, extensions, public as $$
#variable_conflict use_column
declare v_id uuid; v_umdeilt bigint := umdeilt;
        v_leidrett text := trim(regexp_replace(coalesce(leidrett, ''), '\s+', ' ', 'g'));
begin
  v_id := sannreyna(kodi, nafn, pin);
  if (select stada from umdeild u where u.id = v_umdeilt) is distinct from 'opid' then
    raise exception 'Þessu svari hefur þegar verið ráðstafað.';
  end if;
  if exists (select 1 from umdeild_tilvik t where t.umdeilt = v_umdeilt and t.leikmadur = v_id) then
    raise exception 'Þú getur ekki dæmt þitt eigið svar.';
  end if;
  if length(v_leidrett) > 100 then raise exception 'Leiðréttingin er of löng.'; end if;
  if samthykkt and v_leidrett <> '' then
    -- Sé upphaflegi rithátturinn settur aftur fellur leiðréttingin niður.
    update umdeild u set leidrett = nullif(v_leidrett, u.svar) where u.id = v_umdeilt;
  end if;
  insert into atkvaedi as a (umdeilt, leikmadur, samthykkt, flokkur)
    values (v_umdeilt, v_id, samthykkt, case when samthykkt then flokkur end)
  on conflict on constraint atkvaedi_pkey do update set samthykkt = excluded.samthykkt, flokkur = excluded.flokkur;
  perform hrafn.meta(v_umdeilt);
  return (select json_build_object('stada', u.stada, 'flokkur', u.flokkur) from umdeild u where u.id = v_umdeilt);
end $$;

-- Samþykkt svör: leikurinn bætir þeim við svaralistana. Opið öllum (bara orð).
create or replace function public.samthykkt_svor()
returns json language sql security definer
set search_path = hrafn, extensions, public as $$
  select coalesce(json_agg(json_build_object('spurning', spurning, 'svar', svar, 'flokkur', flokkur, 'leidrett', leidrett)
                           order by afgreitt, id), '[]')
  from umdeild where stada = 'samthykkt';
$$;

-- Aðeins þessi föll eru aðgengileg vefnum.
do $$
declare f text;
begin
  foreach f in array array[
    'public.nyskra(text,text,text)', 'public.innskra(text,text,text)',
    'public.breyta_pin(text,text,text,text)', 'public.vista_leik(text,text,text,date,jsonb,boolean)',
    'public.saekja_leik(text,text,text,date)', 'public.stigatafla(text,text,text,date)',
    'public.umdeild_svor(text,text,text)', 'public.greida_atkvaedi(text,text,text,bigint,boolean,int,text)',
    'public.samthykkt_svor()',
    'public.senda_umdeilt(text,text,text,date,text,text,text,text)'
  ] loop
    execute 'revoke all on function ' || f || ' from public';
    if exists (select 1 from pg_roles where rolname = 'anon') then
      execute 'grant execute on function ' || f || ' to anon';
    end if;
    if exists (select 1 from pg_roles where rolname = 'authenticated') then
      execute 'grant execute on function ' || f || ' to authenticated';
    end if;
  end loop;
end $$;

-- ---------- umsjón (keyrt handvirkt í SQL Editor ef þörf krefur) ----------
-- Endurstilla PIN hjá leikmanni sem gleymdi því:
--   update hrafn.leikmenn set pin_hash = extensions.crypt('1234', extensions.gen_salt('bf')) where lower(nafn) = lower('Nafn');
-- Eyða leikmanni (og öllum leikjum hans):
--   delete from hrafn.leikmenn where lower(nafn) = lower('Nafn');
-- Breyta fjölskyldukóða:
--   update hrafn.stillingar set gildi = extensions.crypt(lower('nýr kóði'), extensions.gen_salt('bf')) where lykill = 'fjolskyldukodi';
