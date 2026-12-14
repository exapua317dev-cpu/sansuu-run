begin;
alter table sansuu_private.scores
  drop constraint if exists scores_difficulty_check,
  drop constraint if exists scores_check,
  add constraint scores_difficulty_check check (difficulty in (5,10,20,29,99)),
  add constraint scores_check check (points between 0 and case difficulty
    when 5 then 357 when 10 then 616 when 20 then 930 when 29 then 1726 when 99 then 2116 end);
create or replace function public.sansuu_top29(p_level integer)
returns table(name text,runner text,points integer,played date)
language sql stable security invoker set search_path = '' as $$
  select * from public.sansuu_top(29) where p_level=29;
$$;
revoke all on function public.sansuu_top29(integer) from public,authenticated;
grant execute on function public.sansuu_top29(integer) to anon;
commit;
