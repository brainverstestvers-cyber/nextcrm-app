-- The private intake worker authenticates either a verified staff request or a
-- signed LinkedIn push. No browser can create jobs or bypass the HR check.
create table public."RecruitingJob" (
 id uuid primary key default gen_random_uuid(), code text not null unique check(length(code) between 2 and 100),
 title text not null, requirements text not null, openings int not null check(openings between 1 and 999),
 "createdBy" uuid not null references public."Users"(id), active boolean not null default true,
 "createdAt" timestamptz not null default now()
);
create table public."RecruitingApplicant" (
 id uuid primary key default gen_random_uuid(), "jobId" uuid not null references public."RecruitingJob"(id),
 "caseId" uuid not null unique references public."OperationsCase"(id),
 name text not null, email text not null, source text not null,
 "applicationId" text unique, "profileUrl" text, "resumeKey" text, "resumeName" text,
 "appliedAt" timestamptz not null, unique("jobId",email)
);
alter table public."RecruitingJob" enable row level security;
alter table public."RecruitingApplicant" enable row level security;
revoke all on public."RecruitingJob", public."RecruitingApplicant" from public,anon,authenticated;
grant select,insert,update on public."RecruitingJob", public."RecruitingApplicant" to service_role;
create function public.crm_recruit(job_code text, applicants jsonb) returns jsonb
language plpgsql security invoker set search_path='' as $$
declare
 job public."RecruitingJob"; a jsonb; cid uuid; aid uuid; inserted int:=0;
begin
 select * into job from public."RecruitingJob" where code=job_code and active for update;
 if not found then raise exception 'No open requisition';end if;
 if jsonb_array_length(applicants)>250 then raise exception 'Import batch is too large';end if;
 for a in select * from jsonb_array_elements(applicants) loop
   if exists(select from public."RecruitingApplicant" where ("jobId"=job.id and email=lower(a->>'email')) or "applicationId"=a->>'applicationId') then continue;end if;
   cid:=gen_random_uuid();aid:=gen_random_uuid();
   insert into public."OperationsCase"(id,title,description,department,workflow,priority,"externalRef","createdBy","updatedBy","updatedAt","dueAt",details)
   values(cid,left((a->>'name')||' · '||job.title,160),'Review the application and plan the next interview.','people','Hiring request','normal',
     left(job.code,100)||'-'||left(aid::text,8),job."createdBy",job."createdBy",now(),now()+interval '72 hours',
     jsonb_build_object('category','Other','amount',1,'stage',0,'extra',left(job.title,140),'contact','','checks','[false,false,false]'::jsonb));
   insert into public."OperationsCaseEvent"("caseId","actorId",action) values(cid,job."createdBy",'Application received via '||(a->>'source'));
   insert into public."RecruitingApplicant"(id,"jobId","caseId",name,email,source,"applicationId","profileUrl","appliedAt")
    values(aid,job.id,cid,a->>'name',lower(a->>'email'),a->>'source',a->>'applicationId',a->>'profileUrl',(a->>'appliedAt')::timestamptz);
   inserted:=inserted+1;
 end loop;
 return jsonb_build_object('created',inserted,'duplicates',jsonb_array_length(applicants)-inserted);
end $$;
revoke all on function public.crm_recruit(text,jsonb) from public,anon,authenticated;
grant execute on function public.crm_recruit(text,jsonb) to service_role;
-- This function only reads stage information for applications. No case notes are returned.
create function public.crm_recruiting_list() returns jsonb
language sql stable security invoker set search_path='' as $$
 select jsonb_build_object('jobs',coalesce((select jsonb_agg(to_jsonb(j) order by "createdAt" desc) from public."RecruitingJob" j),'[]'),
 'applicants',coalesce((select jsonb_agg((to_jsonb(a)-'resumeKey') || jsonb_build_object('stage',c.details->'stage') order by a."appliedAt" desc)
 from public."RecruitingApplicant" a join public."OperationsCase" c on c.id=a."caseId" and c.department='people'),'[]'))
$$;
revoke all on function public.crm_recruiting_list() from public,anon,authenticated;
grant execute on function public.crm_recruiting_list() to service_role;
