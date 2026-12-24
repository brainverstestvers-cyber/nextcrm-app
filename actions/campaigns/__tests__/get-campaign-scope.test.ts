jest.mock("@/lib/auth-server", () => ({ getSession: jest.fn() }));
jest.mock("@/lib/supabase/db", () => ({
  crmDb: {
    users: { findUnique: jest.fn() },
    crm_campaigns: { findFirst: jest.fn(), findUnique: jest.fn() },
    $queryRaw: jest.fn(async () => [{ id: "c1", recipients: 3 }]),
  },
}));

import { crmDb } from "@/lib/supabase/db";
import { getSession } from "@/lib/auth-server";
import { getCampaign } from "@/actions/campaigns/get-campaign";
import { CAMPAIGN_NOT_DELETED } from "@/lib/authz/scopes/campaign-not-deleted";

const mockUser = (role: "user" | "manager" | "admin", id = "u1") => {
  (getSession as jest.Mock).mockResolvedValue({ user: { id } });
  (crmDb.users.findUnique as jest.Mock).mockResolvedValue({ id, role });
};

describe("getCampaign scope", () => {
  beforeEach(() => jest.clearAllMocks());

  it("unauthenticated returns null and does not query", async () => {
    (getSession as jest.Mock).mockResolvedValue(null);
    const res = await getCampaign("c1");
    expect(res).toBeNull();
    expect(crmDb.crm_campaigns.findFirst).not.toHaveBeenCalled();
    expect(crmDb.crm_campaigns.findUnique).not.toHaveBeenCalled();
  });

  it("user out-of-scope: returns null (assert miss)", async () => {
    mockUser("user", "u1");
    (crmDb.crm_campaigns.findFirst as jest.Mock).mockResolvedValue(null);
    const res = await getCampaign("c1");
    expect(res).toBeNull();
    expect(crmDb.crm_campaigns.findFirst).toHaveBeenCalledTimes(1);
    expect(crmDb.crm_campaigns.findUnique).not.toHaveBeenCalled();
  });

  it("user in-scope: assert passes, returns detail", async () => {
    mockUser("user", "u1");
    (crmDb.crm_campaigns.findFirst as jest.Mock).mockResolvedValue({ id: "c1" });
    const detail = { id: "c1", name: "Spring blast", status: "draft", sent_at: null, steps: [], sends: [] };
    (crmDb.crm_campaigns.findUnique as jest.Mock).mockResolvedValue(detail);
    const res = await getCampaign("c1");
    expect(res).toEqual({ ...detail, recipients: 3 });
    const assertCall = (crmDb.crm_campaigns.findFirst as jest.Mock).mock.calls[0][0];
    expect(assertCall.where.id).toBe("c1");
    expect(assertCall.where.created_by).toBe("u1");
    expect(assertCall.where.AND).toEqual([CAMPAIGN_NOT_DELETED]);
  });

  it("manager: assert where has no created_by, detail returned", async () => {
    mockUser("manager", "m1");
    (crmDb.crm_campaigns.findFirst as jest.Mock).mockResolvedValue({ id: "c1" });
    const detail = { id: "c1", steps: [], sends: [] };
    (crmDb.crm_campaigns.findUnique as jest.Mock).mockResolvedValue(detail);
    const res = await getCampaign("c1");
    expect(res).toEqual({ ...detail, recipients: 3 });
    const assertCall = (crmDb.crm_campaigns.findFirst as jest.Mock).mock.calls[0][0];
    expect(assertCall.where.created_by).toBeUndefined();
    expect(assertCall.where.AND).toEqual([CAMPAIGN_NOT_DELETED]);
  });
});
