alter table public."crm_Embeddings_Accounts" alter column id set default gen_random_uuid();
alter table public."crm_Embeddings_Contacts" alter column id set default gen_random_uuid();
alter table public."crm_Embeddings_Leads" alter column id set default gen_random_uuid();
alter table public."crm_Embeddings_Opportunities" alter column id set default gen_random_uuid();
alter table public."crm_Embeddings_Documents" alter column id set default gen_random_uuid();
alter table public."crm_Document_Chunks" alter column id set default gen_random_uuid();
