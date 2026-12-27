-- A role is never taken from user-editable auth metadata. Only a verified
-- address matching exactly one pre-provisioned employee can be linked.
CREATE FUNCTION app_private.link_verified_staff() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE employee uuid;
BEGIN
  IF NEW.email_confirmed_at IS NULL OR NEW.email IS NULL THEN RETURN NEW; END IF;
  IF (SELECT count(*) FROM public."Users" WHERE lower(email)=lower(NEW.email))<>1 THEN RETURN NEW; END IF;
  SELECT id INTO employee FROM public."Users" WHERE lower(email)=lower(NEW.email);
  INSERT INTO public."SupabaseIdentity"("authUserId","userId") VALUES(NEW.id,employee)
    ON CONFLICT DO NOTHING;
  RETURN NEW;
END; $$;
REVOKE ALL ON FUNCTION app_private.link_verified_staff() FROM PUBLIC,anon,authenticated;
CREATE TRIGGER crm_link_verified_staff AFTER INSERT OR UPDATE OF email,email_confirmed_at ON auth.users
  FOR EACH ROW EXECUTE FUNCTION app_private.link_verified_staff();
