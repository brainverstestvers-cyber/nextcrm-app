begin;
insert into public."Users"(id,email,role,"userStatus") values ('b0000000-0000-4000-8000-000000000099','intake@crm-test.invalid','user','ACTIVE');
set local role service_role;
insert into public."RecruitingJob"(code,title,requirements,openings,"createdBy") values ('AT-DEMO-SQL','Support','Customer care',1,'b0000000-0000-4000-8000-000000000099');
do $$
declare app jsonb:='[{"name":"Demo Candidate","email":"candidate@test.invalid","source":"LinkedIn Apply Connect","appliedAt":"2026-01-01T00:00:00Z","applicationId":"urn:test:1"}]';
begin
 if (public.crm_recruit('AT-DEMO-SQL',app)->>'created')::int<>1 then raise exception 'Insert failed';end if;
 if (public.crm_recruit('AT-DEMO-SQL',app)->>'duplicates')::int<>1 then raise exception 'Duplicate check failed';end if;
 if not exists(select from public."RecruitingApplicant" a join public."OperationsCase" c on c.id=a."caseId" where a."applicationId"='urn:test:1' and c.department='people') then raise exception 'Missing HR record';end if;
 if not (public.crm_recruiting_list() ? 'applicants') then raise exception 'List missing';end if;
 if has_function_privilege('authenticated','public.crm_recruiting_list()','execute') or has_table_privilege('anon','public."RecruitingApplicant"','select') then raise exception 'Leaked recruiting data';end if;
end $$;
rollback;
