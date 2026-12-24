// The approval lock is tested on Postgres in __tests__/campaigns/approval-lock.test.ts.
jest.mock("@/lib/campaigns/approval-lock", () => ({
  assertCampaignEditable: jest.fn(),
  assertTemplateEditable: jest.fn(),
  assertTargetListEditable: jest.fn(),
  CampaignLockedError: class CampaignLockedError extends Error {},
}));
jest.mock("@/lib/auth-server", () => ({ getSession: jest.fn() }));
jest.mock("@/lib/supabase/db", () => ({
  crmDb: {
    users: { findUnique: jest.fn() },
    crm_campaign_templates: { findFirst: jest.fn(), update: jest.fn() },
  },
}));

import { crmDb } from "@/lib/supabase/db";
import { getSession } from "@/lib/auth-server";
import { updateTemplate } from "@/actions/campaigns/templates/update-template";

const mockUser = (role: "user" | "manager" | "admin", id = "u1") => {
  (getSession as jest.Mock).mockResolvedValue({ user: { id } });
  (crmDb.users.findUnique as jest.Mock).mockResolvedValue({ id, role });
};

describe("updateTemplate scope", () => {
  beforeEach(() => jest.clearAllMocks());

  it("unauthenticated returns Unauthorized, no update", async () => {
    (getSession as jest.Mock).mockResolvedValue(null);
    const res = await updateTemplate("t1", { name: "x" });
    expect(res).toEqual({ error: "Unauthorized" });
    expect(crmDb.crm_campaign_templates.update).not.toHaveBeenCalled();
  });

  it("user out-of-scope: returns Not found, no update", async () => {
    mockUser("user", "u1");
    (crmDb.crm_campaign_templates.findFirst as jest.Mock).mockResolvedValue(null);
    const res = await updateTemplate("t1", { name: "x" });
    expect(res).toEqual({ error: "Not found" });
    expect(crmDb.crm_campaign_templates.update).not.toHaveBeenCalled();
  });

  it("user in-scope owner: updates", async () => {
    mockUser("user", "u1");
    (crmDb.crm_campaign_templates.findFirst as jest.Mock).mockResolvedValue({ id: "t1" });
    (crmDb.crm_campaign_templates.update as jest.Mock).mockResolvedValue({ id: "t1" });
    await updateTemplate("t1", { name: "x" });
    expect(crmDb.crm_campaign_templates.update).toHaveBeenCalledTimes(1);
  });

  it("manager: updates", async () => {
    mockUser("manager", "m1");
    (crmDb.crm_campaign_templates.findFirst as jest.Mock).mockResolvedValue({ id: "t1" });
    (crmDb.crm_campaign_templates.update as jest.Mock).mockResolvedValue({ id: "t1" });
    await updateTemplate("t1", { name: "x" });
    expect(crmDb.crm_campaign_templates.update).toHaveBeenCalledTimes(1);
  });
});
