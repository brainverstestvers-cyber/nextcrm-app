-- Live authorization/atomicity smoke test. All fixtures roll back.
BEGIN;
INSERT INTO auth.users(id,email) VALUES
 ('a0000000-0000-4000-8000-000000000001','admin@crm-test.invalid'),
 ('a0000000-0000-4000-8000-000000000002','support@crm-test.invalid'),
 ('a0000000-0000-4000-8000-000000000003','inactive@crm-test.invalid');
INSERT INTO public."Users"(id,email,role,"userStatus") VALUES
 ('b0000000-0000-4000-8000-000000000001','admin@crm-test.invalid','admin','ACTIVE'),
 ('b0000000-0000-4000-8000-000000000002','support@crm-test.invalid','user','ACTIVE'),
 ('b0000000-0000-4000-8000-000000000003','inactive@crm-test.invalid','user','INACTIVE');
INSERT INTO public."SupabaseIdentity"("authUserId","userId") VALUES
 ('a0000000-0000-4000-8000-000000000001','b0000000-0000-4000-8000-000000000001'),
 ('a0000000-0000-4000-8000-000000000002','b0000000-0000-4000-8000-000000000002'),
 ('a0000000-0000-4000-8000-000000000003','b0000000-0000-4000-8000-000000000003');
INSERT INTO public."OperationsMembership"("userId",department) VALUES('b0000000-0000-4000-8000-000000000002','support');


set local role authenticated;
select set_config('request.jwt.claims','{"sub":"a0000000-0000-4000-8000-000000000001","role":"authenticated"}',true);
do $$
declare employee jsonb;
begin
 begin
  perform public.crm_department_admin('{"op":"create","name":"Sample","email":"panel@crm-test.invalid","departments":["people","support"]}');
  raise exception 'Multiple teams accepted';
 exception when check_violation then null; end;
 select e into employee from jsonb_array_elements(public.crm_department_admin('{"op":"create","name":"Sample","email":"panel@crm-test.invalid","departments":["people"]}')->'employees') e where e->>'email'='panel@crm-test.invalid';
 if employee is null or employee->'departments'<>'["people"]'::jsonb then raise exception 'Expected one team'; end if;
 perform public.crm_department_admin(jsonb_build_object('op','save','id',employee->>'id','expected',employee->'departments','departments','[]'::jsonb));
 if exists(select from jsonb_array_elements(public.crm_department_admin('{"op":"list"}')->'employees') e where e->>'email'='panel@crm-test.invalid' and e->'departments'<>'[]'::jsonb) then raise exception 'Failed to revoke'; end if;
 begin
  perform public.crm_department_admin(jsonb_build_object('op','save','id',employee->>'id','expected',employee->'departments','departments','[]'::jsonb));
  raise exception 'Stale update accepted';
 exception when serialization_failure then null; end;
end $$;
select set_config('request.jwt.claims','{"sub":"a0000000-0000-4000-8000-000000000002","role":"authenticated"}',true);
do $$begin
 begin perform public.crm_department_admin('{"op":"list"}');raise exception 'Non-admin accessed directory';
 exception when insufficient_privilege then null;end;
 begin perform public.crm_department_admin('{"op":"save","id":"b0000000-0000-4000-8000-000000000002","expected":["support"],"departments":["finance"]}');raise exception 'Non-admin granted own access';
 exception when insufficient_privilege then null;end;
end $$;
rollback;
