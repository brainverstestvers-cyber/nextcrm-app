import { AuthorizationError } from "../errors";

jest.mock("@/lib/supabase/db", () => ({
  crmDb: {
    crm_Contact_Enrichment: { findUnique: jest.fn() },
  },
}));

import { crmDb } from "@/lib/supabase/db";
import {
  assertCanCancelContactEnrichment,
} from "../scopes/crm";

const findContactE = crmDb.crm_Contact_Enrichment.findUnique as jest.MockedFunction<
  typeof crmDb.crm_Contact_Enrichment.findUnique
>;

beforeEach(() => jest.clearAllMocks());

describe("assertCanCancelContactEnrichment", () => {
  it("throws when enrichment not found", async () => {
    findContactE.mockResolvedValue(null);
    await expect(
      assertCanCancelContactEnrichment({ id: "u", role: "user" }, "e1"),
    ).rejects.toBeInstanceOf(AuthorizationError);
  });

  it("user: passes when triggeredBy matches", async () => {
    findContactE.mockResolvedValue({ id: "e1", triggeredBy: "u1" } as any);
    await expect(
      assertCanCancelContactEnrichment({ id: "u1", role: "user" }, "e1"),
    ).resolves.toBeUndefined();
  });

  it("user: throws when triggeredBy is someone else", async () => {
    findContactE.mockResolvedValue({ id: "e1", triggeredBy: "other" } as any);
    await expect(
      assertCanCancelContactEnrichment({ id: "u1", role: "user" }, "e1"),
    ).rejects.toBeInstanceOf(AuthorizationError);
  });

  it("manager: passes regardless of triggeredBy", async () => {
    findContactE.mockResolvedValue({ id: "e1", triggeredBy: "other" } as any);
    await expect(
      assertCanCancelContactEnrichment({ id: "m1", role: "manager" }, "e1"),
    ).resolves.toBeUndefined();
  });

  it("admin: passes regardless of triggeredBy", async () => {
    findContactE.mockResolvedValue({ id: "e1", triggeredBy: null } as any);
    await expect(
      assertCanCancelContactEnrichment({ id: "a1", role: "admin" }, "e1"),
    ).resolves.toBeUndefined();
  });
});
