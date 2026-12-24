-- Staff use the existing verified identity and membership on every call.
create function app_private.recruiting_action(op text,payload jsonb) returns jsonb
language plpgsql security definer set search_path='' as $$
declare actor uuid:=app_private.staff_id(); candidate uuid; object_key text; attachment text;
begin
 if actor is null or not coalesce(app_private.can_access('people'),false) then raise insufficient_privilege; end if;
 case op
  when 'list' then return public.crm_recruiting_list();
  when 'new_job' then
   if length(trim(coalesce(payload->>'title',''))) not between 2 and 120 or length(trim(coalesce(payload->>'requirements',''))) not between 5 and 3000
     or coalesce(payload->>'code','') !~ '^[A-Za-z0-9_:.-]{2,100}$' then raise exception 'Invalid job'; end if;
   insert into public."RecruitingJob"(code,title,requirements,openings,"createdBy") values(payload->>'code',payload->>'title',payload->>'requirements',(payload->>'openings')::int,actor);
  when 'toggle' then
   update public."RecruitingJob" set active=(payload->>'active')::boolean where id=(payload->>'id')::uuid;
  when 'import' then
   if jsonb_typeof(payload->'applicants') is distinct from 'array' or length(payload::text)>500000
     or exists(select from jsonb_array_elements(payload->'applicants') item where
       coalesce(item->>'source','') not in ('LinkedIn Recruiter','Referral','Manual')
       or item ? 'applicationId' or length(trim(coalesce(item->>'name',''))) not between 1 and 120
       or length(coalesce(item->>'email','')) not between 3 and 255 or position('@' in item->>'email')=0
       or (item->>'profileUrl' is not null and item->>'profileUrl' !~* '^https://([a-z]+[.])?linkedin[.]com/'))
     then raise exception 'Invalid import'; end if;
   return public.crm_recruit(payload->>'code',payload->'applicants');
  when 'document' then
   candidate:=(payload->>'id')::uuid;
   return (select jsonb_build_object('id',id,'resumeKey',"resumeKey",'resumeName',"resumeName")
     from public."RecruitingApplicant" where id=candidate);
  when 'link' then
   candidate:=(payload->>'id')::uuid;object_key:=payload->>'key';attachment:=payload->>'name';
   if object_key is null or attachment not in ('resume.pdf','resume.docx') or split_part(object_key,'/',1)<>candidate::text
     or object_key !~ '^[a-f0-9-]{36}/[a-f0-9-]{36}-resume[.](pdf|docx)$'
     or not exists(select from storage.objects where bucket_id='hr-resumes' and name=object_key and owner_id=auth.uid()::text)
     then raise insufficient_privilege;end if;
   update public."RecruitingApplicant" set "resumeKey"=object_key,"resumeName"=attachment where id=candidate and "resumeKey" is null;
   if not found then raise exception 'Resume already attached'; end if;
  else raise exception 'Invalid action';
 end case;
 return 'true'::jsonb;
end $$;
create function public.crm_hr_action(op text,payload jsonb) returns jsonb language sql security invoker set search_path=''
 as $$select app_private.recruiting_action(op,payload)$$;
revoke all on function app_private.recruiting_action(text,jsonb),public.crm_hr_action(text,jsonb) from public,anon;
grant execute on function app_private.recruiting_action(text,jsonb),public.crm_hr_action(text,jsonb) to authenticated;

-- Buckets and files are created via the Storage API. The download API additionally
-- checks the HR session before signing a short-lived URL.
create policy hr_bucket_read on storage.buckets for select to authenticated
 using(id='hr-resumes' and not public and app_private.can_access('people'));
create policy hr_bucket_create on storage.buckets for insert to authenticated
 with check(id='hr-resumes' and name='hr-resumes' and not public and app_private.can_access('people')
 and file_size_limit between 1 and 5242880 and allowed_mime_types is not null
 and allowed_mime_types <@ array['application/pdf','application/vnd.openxmlformats-officedocument.wordprocessingml.document']::text[]);
create policy hr_files_read on storage.objects for select to authenticated
 using(bucket_id='hr-resumes' and app_private.can_access('people'));
create policy hr_files_create on storage.objects for insert to authenticated
 with check(bucket_id='hr-resumes' and app_private.can_access('people')
 and name ~ '^[a-f0-9-]{36}/[a-f0-9-]{36}-resume[.](pdf|docx)$');
