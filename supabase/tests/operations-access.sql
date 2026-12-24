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

SET LOCAL ROLE authenticated;
SELECT set_config('request.jwt.claims','{"sub":"a0000000-0000-4000-8000-000000000001","role":"authenticated"}',true);
SELECT public.crm_create_case('{"title":"Finance fixture","description":"Finance-only test case for RLS","department":"finance","workflow":"Payout investigation","priority":"normal"}');

SELECT set_config('request.jwt.claims','{"sub":"a0000000-0000-4000-8000-000000000002","role":"authenticated"}',true);
SELECT set_config('test.case_id',public.crm_create_case('{"title":"Support fixture","description":"Support test case for native RPC","department":"support","workflow":"Wallet or recharge issue","priority":"high"}')::text,true);
DO $$
DECLARE denied boolean:=false; changed boolean:=false; missing_resolution boolean:=false; case_uuid uuid:=current_setting('test.case_id')::uuid;
BEGIN
  IF public.crm_staff_context()->>'role'<>'user' THEN RAISE EXCEPTION 'Wrong staff context'; END IF;
  IF EXISTS(SELECT 1 FROM public."OperationsCase" WHERE department='finance') THEN RAISE EXCEPTION 'Finance case leaked'; END IF;
  IF NOT EXISTS(SELECT 1 FROM public."OperationsCaseEvent" WHERE "caseId"=case_uuid AND "actorId"='b0000000-0000-4000-8000-000000000002') THEN RAISE EXCEPTION 'Missing case history'; END IF;
  BEGIN
    PERFORM public.crm_create_case('{"title":"Forbidden finance","description":"Must not be created outside department","department":"finance","workflow":"Payout investigation","priority":"normal"}');
  EXCEPTION WHEN insufficient_privilege THEN denied:=true; END;
  IF NOT denied THEN RAISE EXCEPTION 'Cross-department intake accepted'; END IF;
  denied:=false;
  BEGIN
    PERFORM public.crm_set_membership('{"email":"support@crm-test.invalid","department":"finance","mode":"grant"}');
  EXCEPTION WHEN insufficient_privilege THEN denied:=true; END;
  IF NOT denied THEN RAISE EXCEPTION 'Non-admin membership grant accepted'; END IF;
  denied:=false;
  BEGIN
    PERFORM public.crm_update_case(jsonb_build_object('id',case_uuid,'version',0,'department','finance','status','in_progress','resolution','Attempting a forbidden handoff'));
  EXCEPTION WHEN insufficient_privilege THEN denied:=true; END;
  IF NOT denied THEN RAISE EXCEPTION 'Forbidden handoff accepted'; END IF;
  BEGIN
    PERFORM public.crm_update_case(jsonb_build_object('id',case_uuid,'version',0,'department','support','status','resolved','resolution',''));
  EXCEPTION WHEN raise_exception THEN missing_resolution:=true; END;
  IF NOT missing_resolution THEN RAISE EXCEPTION 'Empty resolution accepted'; END IF;
  PERFORM public.crm_update_case(jsonb_build_object('id',case_uuid,'version',0,'department','support','status','in_progress','resolution','Checking ledger reference'));
  BEGIN
    PERFORM public.crm_update_case(jsonb_build_object('id',case_uuid,'version',0,'department','support','status','resolved','resolution','Stale update must fail'));
  EXCEPTION WHEN raise_exception THEN changed:=true; END;
  IF NOT changed THEN RAISE EXCEPTION 'Stale version accepted'; END IF;
  IF (SELECT count(*) FROM public."OperationsCaseEvent" WHERE "caseId"=case_uuid)<>2 THEN RAISE EXCEPTION 'Failed update wrote an event'; END IF;
  IF has_table_privilege('authenticated','public."OperationsCase"','UPDATE') THEN RAISE EXCEPTION 'Direct writes bypass RPC boundary'; END IF;
  perform public.crm_update_case(jsonb_build_object('id',case_uuid,'version',1,'department','support','status','in_progress','assignment','claim','followUpAt',now()-interval '1 hour'));
  if not exists(select 1 from public."OperationsCase" where id=case_uuid and "ownerId"=app_private.staff_id() and version=2) then raise exception 'Ownership lost'; end if;
  if not exists(select from jsonb_array_elements(public.crm_workload()) w where w->>'department'='support' and (w->>'mine')::int>=1 and (w->>'followups')::int>=1) then raise exception 'Follow-up missing'; end if;
  if public.crm_case_people(array[app_private.staff_id()])->>app_private.staff_id()::text is null then raise exception 'Owner missing'; end if;
  if exists(select from jsonb_array_elements(public.crm_workload()) w where w->>'department'='finance') then raise exception 'Report leaked'; end if;
  denied:=false;
  begin perform public.crm_add_employee('{"email":"staff@crm-test.invalid","name":"Test employee","department":"support"}');
  exception when insufficient_privilege then denied:=true; end;
  if not denied then raise exception 'Staff added employee'; end if;
END;
$$;

SELECT set_config('request.jwt.claims','{"sub":"a0000000-0000-4000-8000-000000000001","role":"authenticated"}',true);
SELECT public.crm_set_membership('{"email":"support@crm-test.invalid","department":"finance","mode":"grant"}');
DO $$ BEGIN
  IF NOT EXISTS(SELECT 1 FROM public."OperationsAccessEvent" WHERE department='finance' AND action='grant') THEN RAISE EXCEPTION 'Membership grant not audited'; END IF;
  perform public.crm_add_employee('{"email":"staff@crm-test.invalid","name":"Test employee","department":"support","role":"admin"}');
  if not exists(select from jsonb_array_elements(public.crm_list_memberships()) m where m->>'email'='staff@crm-test.invalid' and m->>'department'='support') then raise exception 'Provisioning failed'; end if;
  perform public.crm_set_membership('{"email":"support@crm-test.invalid","department":"support","mode":"revoke"}');
  if not exists(select from public."OperationsCase" where id=current_setting('test.case_id')::uuid and "ownerId" is null and version=3) then raise exception 'Case stranded'; end if;
  perform public.crm_update_case(jsonb_build_object('id',current_setting('test.case_id'),'version',3,'department','finance','status','in_progress','resolution','Review transaction for double charge'));
  perform public.crm_update_case(jsonb_build_object('id',current_setting('test.case_id'),'version',4,'department','finance','status','resolved','resolution','Ledger verified and support informed'));
  if not exists(select from public."OperationsCase" where id=current_setting('test.case_id')::uuid and "resolvedAt" is not null and "followUpAt" is null and department='finance') then raise exception 'Handoff or closure failed'; end if;
END; $$;

SELECT set_config('request.jwt.claims','{"sub":"a0000000-0000-4000-8000-000000000003","role":"authenticated"}',true);
DO $$ BEGIN
  IF public.crm_staff_context() IS NOT NULL THEN RAISE EXCEPTION 'Inactive employee accepted'; END IF;
  IF EXISTS(SELECT 1 FROM public."OperationsCase") THEN RAISE EXCEPTION 'Inactive employee saw cases'; END IF;
END; $$;
RESET ROLE;
-- Verified email ownership is required for automatic identity linking, and
-- user-editable metadata cannot assign administrator permissions.
INSERT INTO public."Users"(id,email,role,"userStatus") VALUES('b0000000-0000-4000-8000-000000000004','link@crm-test.invalid','user','ACTIVE');
INSERT INTO auth.users(id,email,raw_user_meta_data) VALUES('a0000000-0000-4000-8000-000000000004','link@crm-test.invalid','{"role":"admin"}');
DO $$ BEGIN
  IF EXISTS(SELECT 1 FROM public."SupabaseIdentity" WHERE "authUserId"='a0000000-0000-4000-8000-000000000004') THEN RAISE EXCEPTION 'Unverified email linked'; END IF;
END; $$;
UPDATE auth.users SET email_confirmed_at=now() WHERE id='a0000000-0000-4000-8000-000000000004';
SET LOCAL ROLE authenticated;
SELECT set_config('request.jwt.claims','{"sub":"a0000000-0000-4000-8000-000000000004","role":"authenticated"}',true);
DO $$ BEGIN
  IF public.crm_staff_context()->>'role' IS DISTINCT FROM 'user' THEN RAISE EXCEPTION 'Verified linking failed or metadata escalated role'; END IF;
END; $$;
RESET ROLE;
ROLLBACK;
SELECT 'passed: scoped reads, atomic history, forbidden writes/handoffs, membership authorization, stale versions, inactive staff, audit events, verified linking and metadata isolation; fixtures rolled back' AS result;
