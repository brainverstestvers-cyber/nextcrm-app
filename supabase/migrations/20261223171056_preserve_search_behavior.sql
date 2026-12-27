-- Preserve the database behavior that a model-only schema export omits.
CREATE INDEX IF NOT EXISTS crm_embeddings_accounts_hnsw ON public."crm_Embeddings_Accounts" USING hnsw (embedding extensions.vector_cosine_ops);
CREATE INDEX IF NOT EXISTS crm_embeddings_contacts_hnsw ON public."crm_Embeddings_Contacts" USING hnsw (embedding extensions.vector_cosine_ops);
CREATE INDEX IF NOT EXISTS crm_embeddings_leads_hnsw ON public."crm_Embeddings_Leads" USING hnsw (embedding extensions.vector_cosine_ops);
CREATE INDEX IF NOT EXISTS crm_embeddings_opportunities_hnsw ON public."crm_Embeddings_Opportunities" USING hnsw (embedding extensions.vector_cosine_ops);
CREATE INDEX IF NOT EXISTS invoices_search_vector_idx ON public."Invoices" USING gin(search_vector);
CREATE FUNCTION app_private.invoices_search_vector_update() RETURNS trigger LANGUAGE plpgsql SECURITY INVOKER SET search_path='' AS $$
DECLARE line_text text;
BEGIN
  SELECT string_agg(description,' ') INTO line_text FROM public."Invoice_LineItems" WHERE "invoiceId"=NEW.id;
  NEW.search_vector:=setweight(to_tsvector('simple',coalesce(NEW.number,'')),'A') ||
    setweight(to_tsvector('simple',coalesce(NEW."billingSnapshot"->>'name','')),'B') ||
    setweight(to_tsvector('simple',coalesce(NEW."billingSnapshot"->>'vat_id','')),'B') ||
    setweight(to_tsvector('simple',coalesce(line_text,'')),'C');
  RETURN NEW;
END; $$;
CREATE TRIGGER invoices_search_vector_trg BEFORE INSERT OR UPDATE ON public."Invoices" FOR EACH ROW EXECUTE FUNCTION app_private.invoices_search_vector_update();
CREATE FUNCTION app_private.invoices_search_vector_from_line_item() RETURNS trigger LANGUAGE plpgsql SECURITY INVOKER SET search_path='' AS $$
DECLARE target_id uuid;
BEGIN
  target_id:=coalesce(NEW."invoiceId",OLD."invoiceId");
  UPDATE public."Invoices" SET "updatedAt"="updatedAt" WHERE id=target_id;
  RETURN NULL;
END; $$;
CREATE TRIGGER invoices_search_vector_line_items_trg AFTER INSERT OR UPDATE OR DELETE ON public."Invoice_LineItems" FOR EACH ROW EXECUTE FUNCTION app_private.invoices_search_vector_from_line_item();
REVOKE ALL ON FUNCTION app_private.invoices_search_vector_update(),app_private.invoices_search_vector_from_line_item() FROM PUBLIC,anon,authenticated;
