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


delete from public."OperationsMembership" where "userId"='b0000000-0000-4000-8000-000000000002' and department='support';
insert into public."OperationsMembership"("userId",department) values ('b0000000-0000-4000-8000-000000000002','people');
set local role authenticated;
select set_config('request.jwt.claims','{"sub":"a0000000-0000-4000-8000-000000000002","role":"authenticated"}',true);

select public.crm_hr_action('new_job','{"code":"HR-ROLLBACK","title":"Talent specialist","requirements":"People team","openings":2}');
select public.crm_hr_action('import','{"code":"HR-ROLLBACK","applicants":[{"name":"Sample","email":"sample@hr.invalid","source":"Manual","appliedAt":"2026-10-22T01:00:00Z"}]}');
do $$begin
 if not exists(select from jsonb_array_elements(public.crm_hr_action('list','{}')->'applicants') a where a->>'email'='sample@hr.invalid') then raise exception 'Application missing';end if;
end $$;
reset role;
delete from public."OperationsMembership" where department='people' and "userId"='b0000000-0000-4000-8000-000000000002';
set local role authenticated;
do $$begin
 begin perform public.crm_hr_action('list','{}');raise exception 'Support accessed HR';exception when insufficient_privilege then null;end;
end $$;
rollback;
