-- Run only in the disposable PostgreSQL integration job, which has no GoTrue.
begin;
do $$ begin
  if current_database() <> 'nextcrm_ci' then raise exception 'CI database required'; end if;
end $$;
create or replace function auth.uid() returns uuid language sql stable as $$
  select current_setting('request.jwt.claim.sub')::uuid
$$;
insert into auth.users(id,email) values
 ('a0000000-0000-4000-8000-000000000001','manager@prefs.invalid'),
 ('a0000000-0000-4000-8000-000000000002','employee@prefs.invalid');
insert into public."Users"(id,email,role,"userStatus") values
 ('b0000000-0000-4000-8000-000000000001','manager@prefs.invalid','manager','ACTIVE'),
 ('b0000000-0000-4000-8000-000000000002','employee@prefs.invalid','user','ACTIVE');
insert into public."SupabaseIdentity"("authUserId","userId") values
 ('a0000000-0000-4000-8000-000000000001','b0000000-0000-4000-8000-000000000001'),
 ('a0000000-0000-4000-8000-000000000002','b0000000-0000-4000-8000-000000000002');
insert into public."OperationsMembership"("userId",department) values
 ('b0000000-0000-4000-8000-000000000001','support'),
 ('b0000000-0000-4000-8000-000000000002','support');
set local role authenticated;
do $$
declare
  prefs jsonb := '{"mode":"Draft","workflow":"Refund review","priority":"normal","view":"board","filter":"open","sort":"recent","compact":false,"showAmount":true,"language":"Hindi","hours":4}';
  result jsonb;
begin
  perform set_config('request.jwt.claim.sub','a0000000-0000-4000-8000-000000000001',true);
  perform public.crm_desk_preferences('support','shared',prefs);
  perform public.crm_desk_preferences('support','personal',prefs);
  begin
    perform public.crm_desk_preferences('finance','shared',null);
    raise exception 'Foreign department write succeeded';
  exception when insufficient_privilege then null; end;

  perform set_config('request.jwt.claim.sub','a0000000-0000-4000-8000-000000000002',true);
  result:=public.crm_desk_preferences('support');
  if result is distinct from jsonb_build_object('personal',null,'shared',prefs) then
    raise exception 'Unexpected personal or shared values'; end if;
  begin
    perform public.crm_desk_preferences('support','shared',null);
    raise exception 'Employee changed shared settings';
  exception when insufficient_privilege then null; end;
  begin
    perform public.crm_desk_preferences('finance');
    raise exception 'Foreign department read succeeded';
  exception when insufficient_privilege then null; end;
  begin
    perform public.crm_desk_preferences('support','personal',prefs || '{"workflow":"Hiring request"}');
    raise exception 'Foreign workflow accepted';
  exception when raise_exception then
    if sqlerrm <> 'Invalid settings' then raise; end if;
  end;
  result:=public.crm_desk_preferences('support','personal',prefs || '{"hours":12}');
  if (result->'personal'->>'hours') is distinct from '12' then raise exception 'Override failed'; end if;
  result:=public.crm_desk_preferences('support','personal',null);
  if result is distinct from jsonb_build_object('personal',null,'shared',prefs) then raise exception 'Reset failed'; end if;
end $$;

-- Reuse the disposable manager and employee identities to exercise department
-- assignment and the sales-only functions with the authenticated role.
reset role;
insert into auth.users(id,email) values ('a0000000-0000-4000-8000-000000000003','admin@prefs.invalid');
insert into public."Users"(id,email,role,"userStatus") values
 ('b0000000-0000-4000-8000-000000000003','admin@prefs.invalid','admin','ACTIVE');
insert into public."SupabaseIdentity"("authUserId","userId") values
 ('a0000000-0000-4000-8000-000000000003','b0000000-0000-4000-8000-000000000003');
set local role authenticated;
do $$
declare
  mgr text:='a0000000-0000-4000-8000-000000000001';
  administrator text:='a0000000-0000-4000-8000-000000000003';
  change jsonb:='{"op":"save","id":"b0000000-0000-4000-8000-000000000001","expected":["support"],"departments":["finance"]}';
begin
  perform set_config('request.jwt.claim.sub',administrator,true);
  begin
    perform public.crm_set_membership('{"email":"manager@prefs.invalid","department":"finance","mode":"grant"}');
    raise exception 'Second department accepted';
  exception when check_violation then null; end;
  begin
    perform public.crm_department_admin(change || '{"departments":["support","finance"]}');
    raise exception 'Multiple departments accepted';
  exception when check_violation then null; end;
  perform public.crm_department_admin(change);
  perform set_config('request.jwt.claim.sub',mgr,true);
  if app_private.can_access('support') or not app_private.can_access('finance') then
    raise exception 'Transfer did not replace prior access'; end if;
  begin
    perform public.crm_sales_report('finance','INR',7);
    raise exception 'Finance manager accessed sales';
  exception when insufficient_privilege then null; end;
  begin
    perform public.crm_sales_breakdown('{"team":"finance"}');
    raise exception 'Finance manager accessed sales breakdowns';
  exception when insufficient_privilege then null; end;
  begin
    perform public.crm_sales_report('sales','INR',7);
    raise exception 'Manager accessed a foreign department';
  exception when insufficient_privilege then null; end;
  perform set_config('request.jwt.claim.sub',administrator,true);
  perform public.crm_department_admin(change || '{"expected":["finance"],"departments":["sales"]}');
  perform set_config('request.jwt.claim.sub',mgr,true);
  perform public.crm_sales_report('sales','INR',7);
  if app_private.can_access('finance') then raise exception 'Finance access retained'; end if;
end $$;
rollback;
