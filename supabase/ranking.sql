begin;
create schema if not exists sansuu_private;
revoke all on schema sansuu_private from public, anon, authenticated;
create table if not exists sansuu_private.scores (
  run_id uuid primary key,
  difficulty integer not null check (difficulty in (5,10,20,99)),
  nickname text not null check (char_length(trim(nickname)) between 1 and 8 and nickname !~ '[[:cntrl:]]'),
  runner text not null check (runner in ('ゾンビ','スケルトン','ゴースト')),
  points integer not null check (points between 0 and case difficulty
    when 5 then 357 when 10 then 616 when 20 then 930 when 99 then 2116 end),
  created_at timestamptz not null default now()
);
alter table sansuu_private.scores enable row level security;
revoke all on sansuu_private.scores from public, anon, authenticated;
create index if not exists scores_top on sansuu_private.scores(difficulty,points desc,created_at desc);

create or replace function public.sansuu_submit(p_id uuid,p_level integer,p_name text,p_runner text,p_points integer)
returns void language sql security definer set search_path = '' as $$
  insert into sansuu_private.scores(run_id,difficulty,nickname,runner,points)
  values (p_id,p_level,trim(p_name),p_runner,p_points)
  on conflict (run_id) do nothing;
$$;
create or replace function public.sansuu_top(p_level integer)
returns table(name text,runner text,points integer,played date)
language sql stable security definer set search_path = '' as $$
  select s.nickname,s.runner,s.points,(s.created_at at time zone 'Asia/Tokyo')::date
  from sansuu_private.scores s where s.difficulty=p_level
  order by s.points desc,s.created_at desc limit 10;
$$;
revoke all on function public.sansuu_submit(uuid,integer,text,text,integer),public.sansuu_top(integer) from public,anon,authenticated;
grant execute on function public.sansuu_submit(uuid,integer,text,text,integer),public.sansuu_top(integer) to anon;
commit;
