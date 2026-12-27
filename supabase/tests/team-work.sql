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
do $$
declare
 p jsonb:='{"department":"people","title":"Fixture A","workflow":"Interview coordination","description":"Initial interview scheduled","assignment":"claim","priority":"normal","externalRef":"HR-041","followUpAt":"2030-06-12T10:00:00Z","details":{"category":"Operations","stage":1,"contact":"HR","extra":"Recruiter","amount":1,"checks":[true,false,false]}}';
 k uuid;
begin
 k:=public.crm_save_work(p);
 if not exists(select from public."OperationsCase" where id=k and version=1 and "ownerId" is not null) then raise exception 'Missing owner or version'; end if;
 p:=p||jsonb_build_object('id',k,'version',1);
 perform public.crm_save_work(jsonb_set(jsonb_set(p,'{details,stage}','3'),'{details,checks}','[true,true,true]'));
 if not exists(select from public."OperationsCase" where id=k and status='resolved' and "followUpAt" is null and "resolvedAt" is not null) then raise exception 'Completion failed';end if;
 begin
   perform public.crm_save_work(p);
   raise exception 'Stale version accepted';
 exception when insufficient_privilege then null;end;
 begin
   perform public.crm_save_work(p||'{"department":"finance","workflow":"Payment reconciliation"}');
   raise exception 'Unauthorized access';
 exception when insufficient_privilege then null;end;
end $$;
reset role;
delete from public."OperationsMembership" where department='people' and "userId"='b0000000-0000-4000-8000-000000000002';
set local role authenticated;
do $$ begin
 if exists(select from public."OperationsCase" where department='people') then raise exception 'HR access after revocation';end if;
end $$;
rollback;
