-- Run in a fresh dedicated non-production project after schema.sql.
-- Rollback removes all test records. Use an admin SQL session able to SET ROLE.
begin;
insert into public.profiles(clerk_user_id,display_name,stage,experience,skills,interests,adult_confirmed,discoverable,terms_version)
values ('test_a','Test A','Student','Regular AI use',array['Research'],array['Research studies'],true,true,'test'),
('test_b','Test B','Student','Regular AI use',array['Research'],array['Research studies'],true,false,'test');
set local role authenticated;
select set_config('request.jwt.claims','{"sub":"test_a","role":"authenticated"}',true);
do $$ begin
 if (select count(*) from public.profiles) <> 1 then raise exception 'RLS: profile isolation failed'; end if;
 if exists(select 1 from public.profiles where clerk_user_id='test_b') then raise exception 'RLS: other profile visible'; end if;
 update public.profiles set display_name='Should not change' where clerk_user_id='test_b';
 if found then raise exception 'RLS: other profile writable'; end if;
 begin
  perform public.enterprise_candidate_search(repeat('a',64),'Research');
  raise exception 'RLS: enterprise RPC callable by ordinary member';
 exception when insufficient_privilege then null; end;
end $$;
reset role;
set local role anon;
do $$ begin
 begin
  perform count(*) from public.profiles;
  raise exception 'RLS: anonymous member data access';
 exception when insufficient_privilege then null; end;
end $$;
reset role;
rollback;
