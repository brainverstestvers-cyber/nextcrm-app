-- Supabase Auth identities map to existing employee IDs, preserving legacy
-- ownership references when employees and historical data are imported.
CREATE SCHEMA IF NOT EXISTS app_private;
REVOKE ALL ON SCHEMA app_private FROM PUBLIC, anon;
GRANT USAGE ON SCHEMA app_private TO authenticated;
CREATE TABLE public."SupabaseIdentity" (
  "authUserId" uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  "userId" uuid NOT NULL UNIQUE REFERENCES public."Users"(id) ON DELETE CASCADE
);
ALTER TABLE public."SupabaseIdentity" ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public."SupabaseIdentity" FROM anon, authenticated;
ALTER TABLE public."OperationsCase" ADD COLUMN version integer NOT NULL DEFAULT 0;
ALTER TABLE public."OperationsCase" ALTER COLUMN id SET DEFAULT gen_random_uuid();
ALTER TABLE public."OperationsCaseEvent" ALTER COLUMN id SET DEFAULT gen_random_uuid();
ALTER TABLE public."OperationsCase" ADD CONSTRAINT operations_priority CHECK (priority IN ('normal','high','urgent'));
ALTER TABLE public."OperationsCase" ADD CONSTRAINT operations_status CHECK (status IN ('open','in_progress','waiting','resolved'));
CREATE TABLE public."OperationsAccessEvent" (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "actorId" uuid NOT NULL,
  "userId" uuid NOT NULL,
  department text NOT NULL,
  action text NOT NULL,
  "createdAt" timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public."OperationsAccessEvent" ENABLE ROW LEVEL SECURITY;
CREATE INDEX "OperationsAccessEvent_actorId_idx" ON public."OperationsAccessEvent"("actorId");

-- These private SECURITY DEFINER functions deliberately form a narrow
-- privilege boundary: no table writes are granted to Data API roles. Every
-- entry point verifies auth.uid() against an ACTIVE, non-banned staff record.
-- They use an empty search path and fully qualified object names. Public RPC
-- wrappers below are SECURITY INVOKER and expose only these checked actions.
CREATE FUNCTION app_private.staff_id() RETURNS uuid
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT u.id FROM public."SupabaseIdentity" i JOIN public."Users" u ON u.id=i."userId"
  WHERE i."authUserId"=(SELECT auth.uid()) AND u."userStatus"='ACTIVE'
    AND u.role::text IN ('user','manager','admin') AND NOT u.banned
$$;
CREATE FUNCTION app_private.is_admin() RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT EXISTS(SELECT 1 FROM public."Users" WHERE id=app_private.staff_id() AND role='admin')
$$;
CREATE FUNCTION app_private.can_access(dept text) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT app_private.staff_id() IS NOT NULL AND (app_private.is_admin() OR EXISTS(
    SELECT 1 FROM public."OperationsMembership" WHERE "userId"=app_private.staff_id() AND department=dept
  ))
$$;
CREATE FUNCTION app_private.workflows() RETURNS jsonb
LANGUAGE sql IMMUTABLE SET search_path = '' AS $$
  SELECT '{"support":["Consultation complaint","Wallet or recharge issue","Refund review"],"astrologers":["Partner screening","Onboarding","Profile or availability issue"],"quality":["Quality audit","Policy complaint","Compliance review"],"finance":["Payment reconciliation","Payout investigation","Refund approval request"],"store":["Order issue","Return review","Replacement request"],"sales":["Remedy enquiry","Purchase follow-up","Sales handoff"],"marketing":["Campaign request","Creative brief","Creator coordination"],"product":["Customer insight","Feature request","Experience review"],"engineering":["Platform incident","Bug investigation","Access request"],"data":["Report request","Data quality issue","Metric definition"],"people":["Hiring request","Interview coordination","Employee onboarding"],"leadership":["Cross-team blocker","Operating review","Business initiative"]}'::jsonb
$$;

GRANT SELECT ON public."OperationsCase", public."OperationsCaseEvent", public."OperationsMembership", public."OperationsAccessEvent" TO authenticated;
CREATE POLICY operations_case_read ON public."OperationsCase" FOR SELECT TO authenticated USING (app_private.can_access(department));
CREATE POLICY operations_event_read ON public."OperationsCaseEvent" FOR SELECT TO authenticated USING (EXISTS(
  SELECT 1 FROM public."OperationsCase" c WHERE c.id="caseId"
));
CREATE POLICY operations_membership_read ON public."OperationsMembership" FOR SELECT TO authenticated USING (
  "userId"=(SELECT app_private.staff_id()) OR (SELECT app_private.is_admin())
);
CREATE POLICY operations_access_event_read ON public."OperationsAccessEvent" FOR SELECT TO authenticated USING ((SELECT app_private.is_admin()));

CREATE FUNCTION app_private.staff_context() RETURNS jsonb
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT jsonb_build_object('id',u.id,'role',u.role,'email',u.email,'departments',
    COALESCE((SELECT jsonb_agg(m.department) FROM public."OperationsMembership" m WHERE m."userId"=u.id),'[]'::jsonb))
  FROM public."Users" u WHERE u.id=app_private.staff_id()
$$;

CREATE FUNCTION app_private.create_case(payload jsonb) RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE actor uuid:=app_private.staff_id(); case_id uuid:=gen_random_uuid(); dept text:=payload->>'department'; priority text:=payload->>'priority';
BEGIN
  IF actor IS NULL OR NOT app_private.can_access(dept) THEN RAISE EXCEPTION 'Department access required' USING ERRCODE='42501'; END IF;
  IF NOT COALESCE((app_private.workflows()->dept) ? (payload->>'workflow'),false)
    OR length(trim(COALESCE(payload->>'title',''))) NOT BETWEEN 5 AND 160
    OR length(trim(COALESCE(payload->>'description',''))) NOT BETWEEN 10 AND 4000
    OR priority IS NULL OR priority NOT IN ('normal','high','urgent')
    OR length(COALESCE(payload->>'externalRef',''))>120 THEN RAISE EXCEPTION 'Invalid case fields'; END IF;
  INSERT INTO public."OperationsCase"(id,title,description,department,workflow,priority,"externalRef","createdBy","updatedBy","updatedAt","dueAt")
  VALUES(case_id,trim(payload->>'title'),trim(payload->>'description'),dept,payload->>'workflow',priority,
    NULLIF(trim(payload->>'externalRef'),''),actor,actor,now(),now()+CASE priority WHEN 'urgent' THEN interval '4 hours' WHEN 'high' THEN interval '24 hours' ELSE interval '72 hours' END);
  INSERT INTO public."OperationsCaseEvent"("caseId","actorId",action) VALUES(case_id,actor,'Case created');
  RETURN case_id;
END;
$$;

CREATE FUNCTION app_private.update_case(payload jsonb) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE actor uuid:=app_private.staff_id(); current_case public."OperationsCase"; dept text:=payload->>'department'; new_status text:=payload->>'status'; note text:=trim(COALESCE(payload->>'resolution',''));
BEGIN
  IF actor IS NULL OR NOT app_private.can_access(dept) THEN RAISE EXCEPTION 'Destination access required' USING ERRCODE='42501'; END IF;
  SELECT * INTO current_case FROM public."OperationsCase" c WHERE c.id=(payload->>'id')::uuid AND app_private.can_access(c.department) FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Case unavailable' USING ERRCODE='42501'; END IF;
  IF NOT (app_private.workflows() ? dept) OR new_status IS NULL OR new_status NOT IN ('open','in_progress','waiting','resolved')
    OR length(note)>2000 OR (new_status='resolved' AND length(note)<10) THEN RAISE EXCEPTION 'Invalid update or missing resolution'; END IF;
  IF payload->>'version' IS NULL OR current_case.version<>(payload->>'version')::integer THEN RAISE EXCEPTION 'Case changed; reload'; END IF;
  UPDATE public."OperationsCase" SET department=dept,status=new_status,resolution=NULLIF(note,''),"updatedBy"=actor,"updatedAt"=now(),version=version+1 WHERE id=current_case.id;
  INSERT INTO public."OperationsCaseEvent"("caseId","actorId",action)
    VALUES(current_case.id,actor,format('%s → %s; %s → %s; Note: %s',current_case.status,new_status,current_case.department,dept,note));
END;
$$;

CREATE FUNCTION app_private.set_membership(payload jsonb) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE employee uuid; dept text:=payload->>'department'; mode text:=payload->>'mode';
BEGIN
  IF NOT app_private.is_admin() THEN RAISE EXCEPTION 'Administrator required' USING ERRCODE='42501'; END IF;
  IF NOT (app_private.workflows() ? dept) OR mode IS NULL OR mode NOT IN ('grant','revoke') THEN RAISE EXCEPTION 'Invalid membership'; END IF;
  SELECT id INTO employee FROM public."Users" WHERE lower(email)=lower(trim(payload->>'email')) AND "userStatus"='ACTIVE' AND role::text IN ('user','manager','admin') AND NOT banned;
  IF employee IS NULL THEN RAISE EXCEPTION 'Active internal employee required'; END IF;
  IF mode='grant' THEN
    INSERT INTO public."OperationsMembership"("userId",department) VALUES(employee,dept) ON CONFLICT DO NOTHING;
  ELSE
    DELETE FROM public."OperationsMembership" WHERE "userId"=employee AND department=dept;
  END IF;
  INSERT INTO public."OperationsAccessEvent"("actorId","userId",department,action) VALUES(app_private.staff_id(),employee,dept,mode);
END;
$$;

CREATE FUNCTION app_private.list_memberships() RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  IF NOT app_private.is_admin() THEN RAISE EXCEPTION 'Administrator required' USING ERRCODE='42501'; END IF;
  RETURN COALESCE((SELECT jsonb_agg(jsonb_build_object('userId',m."userId",'department',m.department,'email',u.email) ORDER BY m.department)
    FROM public."OperationsMembership" m JOIN public."Users" u ON u.id=m."userId"),'[]'::jsonb);
END;
$$;

CREATE FUNCTION public.crm_staff_context() RETURNS jsonb LANGUAGE sql STABLE SECURITY INVOKER SET search_path='' AS $$ SELECT app_private.staff_context() $$;
CREATE FUNCTION public.crm_create_case(payload jsonb) RETURNS uuid LANGUAGE sql SECURITY INVOKER SET search_path='' AS $$ SELECT app_private.create_case(payload) $$;
CREATE FUNCTION public.crm_update_case(payload jsonb) RETURNS void LANGUAGE sql SECURITY INVOKER SET search_path='' AS $$ SELECT app_private.update_case(payload) $$;
CREATE FUNCTION public.crm_set_membership(payload jsonb) RETURNS void LANGUAGE sql SECURITY INVOKER SET search_path='' AS $$ SELECT app_private.set_membership(payload) $$;
CREATE FUNCTION public.crm_list_memberships() RETURNS jsonb LANGUAGE sql STABLE SECURITY INVOKER SET search_path='' AS $$ SELECT app_private.list_memberships() $$;

REVOKE ALL ON ALL FUNCTIONS IN SCHEMA app_private FROM PUBLIC,anon;
GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA app_private TO authenticated;
REVOKE ALL ON FUNCTION public.crm_staff_context(),public.crm_create_case(jsonb),public.crm_update_case(jsonb),public.crm_set_membership(jsonb),public.crm_list_memberships() FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.crm_staff_context(),public.crm_create_case(jsonb),public.crm_update_case(jsonb),public.crm_set_membership(jsonb),public.crm_list_memberships() TO authenticated;
