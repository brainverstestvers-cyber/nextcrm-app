jest.mock("@/lib/auth-server", () => ({ getSession: jest.fn() }));
jest.mock("@/lib/supabase/db", () => ({
  crmDb: {
    users: { findUnique: jest.fn() },
    crm_Accounts: { findFirst: jest.fn() },
    crm_Leads: { findMany: jest.fn() },
  },
}));

import { crmDb } from "@/lib/supabase/db";
import { getSession } from "@/lib/auth-server";
import { getLeadsByAccountId } from "@/actions/crm/get-leads-by-accountId";

const mockUser = (role: "user" | "manager" | "admin", id = "u1") => {
  (getSession as jest.Mock).mockResolvedValue({ user: { id } });
  (crmDb.users.findUnique as jest.Mock).mockResolvedValue({ id, role });
};

describe("getLeadsByAccountId scope", () => {
  beforeEach(() => jest.clearAllMocks());

  it("unauthenticated returns [] and does not query", async () => {
    (getSession as jest.Mock).mockResolvedValue(null);
    const res = await getLeadsByAccountId("a1");
    expect(res).toEqual([]);
    expect(crmDb.crm_Accounts.findFirst).not.toHaveBeenCalled();
    expect(crmDb.crm_Leads.findMany).not.toHaveBeenCalled();
  });

  it("returns [] when assertCanReadAccount misses (out-of-scope user)", async () => {
    mockUser("user", "u1");
    (crmDb.crm_Accounts.findFirst as jest.Mock).mockResolvedValue(null);
    const res = await getLeadsByAccountId("a1");
    expect(res).toEqual([]);
    expect(crmDb.crm_Leads.findMany).not.toHaveBeenCalled();
  });

  it("user with account access: scopes leads by accountsIDs + leadReadScopeWhere", async () => {
    mockUser("user", "u1");
    (crmDb.crm_Accounts.findFirst as jest.Mock).mockResolvedValue({ id: "a1" });
    (crmDb.crm_Leads.findMany as jest.Mock).mockResolvedValue([{ id: "l1" }]);
    const res = await getLeadsByAccountId("a1");
    expect(res).toEqual([{ id: "l1" }]);
    const call = (crmDb.crm_Leads.findMany as jest.Mock).mock.calls[0][0];
    expect(call.where.accountsIDs).toBe("a1");
    expect(call.where.deletedAt).toBeNull();
    expect(call.where.OR).toEqual([
      { assigned_to: "u1" },
      { createdBy: "u1" },
      {
        assigned_accounts: {
          OR: [
            { assigned_to: "u1" },
            { createdBy: "u1" },
            { watchers: { some: { user_id: "u1" } } },
          ],
        },
      },
    ]);
  });

  it("manager: where = { accountsIDs, deletedAt:null } (no OR)", async () => {
    mockUser("manager", "m1");
    (crmDb.crm_Accounts.findFirst as jest.Mock).mockResolvedValue({ id: "a1" });
    (crmDb.crm_Leads.findMany as jest.Mock).mockResolvedValue([]);
    await getLeadsByAccountId("a1");
    const call = (crmDb.crm_Leads.findMany as jest.Mock).mock.calls[0][0];
    expect(call.where).toEqual({ accountsIDs: "a1", deletedAt: null });
    expect(call.where.OR).toBeUndefined();
  });
});
