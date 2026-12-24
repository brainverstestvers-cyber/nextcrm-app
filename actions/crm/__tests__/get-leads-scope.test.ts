jest.mock("react", () => ({
  ...jest.requireActual("react"),
  cache: <T extends (...a: unknown[]) => unknown>(fn: T) => fn,
}));
jest.mock("@/lib/auth-server", () => ({ getSession: jest.fn() }));
jest.mock("@/lib/supabase/db", () => ({
  crmDb: {
    users: { findUnique: jest.fn() },
    crm_Leads: { findMany: jest.fn() },
  },
}));

import { crmDb } from "@/lib/supabase/db";
import { getSession } from "@/lib/auth-server";
import { getLeads } from "@/actions/crm/get-leads";

const mockUser = (role: "user" | "manager" | "admin", id = "u1") => {
  (getSession as jest.Mock).mockResolvedValue({ user: { id } });
  (crmDb.users.findUnique as jest.Mock).mockResolvedValue({ id, role });
};

describe("getLeads scope", () => {
  beforeEach(() => jest.clearAllMocks());

  it("unauthenticated returns [] and does not query", async () => {
    (getSession as jest.Mock).mockResolvedValue(null);
    const res = await getLeads();
    expect(res).toEqual([]);
    expect(crmDb.crm_Leads.findMany).not.toHaveBeenCalled();
  });

  it("user role: where includes deletedAt:null and OR with assigned/created/linked-account", async () => {
    mockUser("user", "u1");
    (crmDb.crm_Leads.findMany as jest.Mock).mockResolvedValue([]);
    await getLeads();
    const call = (crmDb.crm_Leads.findMany as jest.Mock).mock.calls[0][0];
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

  it("user role: returns lead rows from findMany", async () => {
    mockUser("user", "u1");
    const rows = [{ id: "l1" }];
    (crmDb.crm_Leads.findMany as jest.Mock).mockResolvedValue(rows);
    const res = await getLeads();
    expect(res).toEqual(rows);
  });

  it("manager: where = { deletedAt: null } (no OR)", async () => {
    mockUser("manager", "m1");
    (crmDb.crm_Leads.findMany as jest.Mock).mockResolvedValue([]);
    await getLeads();
    const call = (crmDb.crm_Leads.findMany as jest.Mock).mock.calls[0][0];
    expect(call.where).toEqual({ deletedAt: null });
    expect(call.where.OR).toBeUndefined();
  });
});
