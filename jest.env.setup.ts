import { config } from "dotenv";

config({path:".env",quiet:true});
// Match inert CI storage values when the local developer uses Supabase Storage.
process.env.MINIO_ENDPOINT ||= "http://127.0.0.1:9000";
process.env.MINIO_ACCESS_KEY ||= "test";
process.env.MINIO_SECRET_KEY ||= "test";
process.env.MINIO_BUCKET ||= "test";
process.env.OPENAI_API_KEY ||= "sk-test-placeholder";

