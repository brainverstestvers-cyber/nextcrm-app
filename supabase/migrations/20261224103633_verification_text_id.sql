-- Better Auth also uses opaque identifiers for verification records.
-- Existing UUID values retain their canonical textual representation.
alter table public."verification" alter column id type text using id::text;
