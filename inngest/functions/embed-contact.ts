import { inngest } from "@/inngest/client";
import { crmDb } from "@/lib/supabase/db";
import {
  buildEmbeddingText,
  computeContentHash,
  generateEmbedding,
  toVectorLiteral,
} from "@/inngest/lib/embedding-utils";

export const embedContact = inngest.createFunction(
  { id: "embed-contact", name: "Embed Contact", triggers: [{ event: "crm/contact.saved" }] },
  async ({ event }) => {
    const { record_id } = event.data as { record_id: string };

    const contact = await crmDb.crm_Contacts.findUnique({
      where: { id: record_id },
      select: { id: true, first_name: true, last_name: true, position: true, email: true },
    });
    if (!contact) return { skipped: "record not found" };

    const text = buildEmbeddingText([
      contact.first_name,
      contact.last_name,
      contact.position,
      contact.email,
    ]);
    if (!text) return { skipped: "no embeddable text" };

    const newHash = computeContentHash(text);

    const existing = await crmDb.crm_Embeddings_Contacts.findUnique({
      where: { contact_id: record_id },
      select: { content_hash: true },
    });
    if (existing?.content_hash === newHash) return { skipped: "hash unchanged" };

    const embedding = await generateEmbedding(text);
    const vector = toVectorLiteral(embedding);

    await crmDb.$executeRaw`
      INSERT INTO "crm_Embeddings_Contacts" ("id", "contact_id", "embedding", "content_hash", "embedded_at")
      VALUES (gen_random_uuid(), ${record_id}::uuid, ${vector}::vector, ${newHash}, NOW())
      ON CONFLICT ("contact_id")
      DO UPDATE SET "embedding" = EXCLUDED."embedding",
                    "content_hash" = EXCLUDED."content_hash",
                    "embedded_at" = NOW()
    `;

    return { embedded: true, contact_id: record_id };
  }
);
