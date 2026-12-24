import { readdir, readFile } from "node:fs/promises";
import { Client } from "pg";
import dotenv from "dotenv";

dotenv.config({path:".env"});
if (!process.env.DATABASE_URL) throw Error("DATABASE_URL is required");
const db = new Client({connectionString:process.env.DATABASE_URL});
await db.connect();
try {
  await db.query("begin");
  await db.query("select pg_advisory_xact_lock(hashtext('astrotalk:migrations'))");
  await db.query("create schema if not exists extensions; create schema if not exists supabase_migrations; create table if not exists supabase_migrations.schema_migrations(version text primary key, statements text[], name text)");
  // The pgvector CI container has no GoTrue service. Only mirror its SQL dependencies there.
  if(!(await db.query("select to_regclass('auth.users') present")).rows[0].present){
    if(!["localhost","127.0.0.1","postgres","[::1]"].includes(new URL(process.env.DATABASE_URL).hostname))
      throw Error("Expected a Supabase database");
    await db.query("create schema if not exists auth; create table auth.users(id uuid primary key,email text,email_confirmed_at timestamptz,deleted_at timestamptz); create function auth.uid() returns uuid language sql stable as 'select null::uuid'");
    await db.query("create schema if not exists storage; create table if not exists storage.objects(bucket_id text, name text, owner_id text); create table if not exists storage.buckets(id text, name text, public boolean, file_size_limit bigint, allowed_mime_types text[])");
    for(const role of ["anon","authenticated","service_role"])if(!(await db.query("select 1 from pg_roles where rolname=$1",[role])).rowCount)await db.query("create role "+role+" nologin");
  }
  for(const file of (await readdir("supabase/migrations")).sort()){
    if(!file.endsWith(".sql"))continue;
    const [version,...parts]=file.slice(0,-4).split("_"),name=parts.join("_");
    if((await db.query("select 1 from supabase_migrations.schema_migrations where version=$1 or name=$2",[version,name])).rowCount)continue;
    if(name==="nextcrm_baseline"&&(await db.query('select to_regclass(\'public."Users"\') present')).rows[0].present)throw Error("Existing CRM detected. Verify and register the baseline before continuing.");
    await db.query(await readFile("supabase/migrations/"+file,"utf8"));
    await db.query("insert into supabase_migrations.schema_migrations(version,name) values($1,$2)",[version,name]);
    console.log("Applied",name);
  }
  await db.query("commit");
} catch(error) {
  await db.query("rollback");
  throw error;
} finally { await db.end(); }
