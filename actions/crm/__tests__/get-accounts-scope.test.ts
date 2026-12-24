jest.mock("@/lib/auth-server", () => ({ getSession: jest.fn() }));
jest.mock("@/lib/supabase/db", () => ({
  crmDb: {
    users: { findUnique: jest.fn() },
    crm_Accounts: { findMany: jest.fn() },
  },
}));

import { crmDb } from "@/lib/supabase/db";
import { getSession } from "@/lib/auth-server";
import { getAccounts } from "@/actions/crm/get-accounts";

const mockUser = (role: "user" | "manager" | "admin", id = "u1") => {
  (getSession as jest.Mock).mockResolvedValue({ user: { id } });
  (crmDb.users.findUnique as jest.Mock).mockResolvedValue({ id, role });
};

describe("getAccounts (rich-shape, page-level)", () => {
  beforeEach(() => jest.clearAllMocks());

  it("user role: where merges deletedAt:null + creator/assigned/watcher OR", async () => {
    mockUser("user", "u1");
    (crmDb.crm_Accounts.findMany as jest.Mock).mockResolvedValue([]);
    await getAccounts();
    const call = (crmDb.crm_Accounts.findMany as jest.Mock).mock.calls[0][0];
    expect(call.where).toEqual({
      deletedAt: null,
      OR: [
        { assigned_to: "u1" },
        { createdBy: "u1" },
        { watchers: { some: { user_id: "u1" } } },
      ],
    });
  });

  it("manager role: where = { deletedAt: null } (no OR)", async () => {
    mockUser("manager", "m1");
    (crmDb.crm_Accounts.findMany as jest.Mock).mockResolvedValue([]);
    await getAccounts();
    const call = (crmDb.crm_Accounts.findMany as jest.Mock).mock.calls[0][0];
    expect(call.where).toEqual({ deletedAt: null });
  });

  it("admin role: where = { deletedAt: null } (no OR)", async () => {
    mockUser("admin", "a1");
    (crmDb.crm_Accounts.findMany as jest.Mock).mockResolvedValue([]);
    await getAccounts();
    const call = (crmDb.crm_Accounts.findMany as jest.Mock).mock.calls[0][0];
    expect(call.where).toEqual({ deletedAt: null });
  });

  it("preserves the rich include shape used by AccountsView (assigned_to_user, contacts, watchers)", async () => {
    mockUser("admin", "a1");
    (crmDb.crm_Accounts.findMany as jest.Mock).mockResolvedValue([]);
    await getAccounts();
    const call = (crmDb.crm_Accounts.findMany as jest.Mock).mock.calls[0][0];
    expect(call.include).toMatchObject({
      assigned_to_user: { select: { name: true } },
      contacts: { select: { first_name: true, last_name: true } },
      watchers: expect.objectContaining({
        include: expect.objectContaining({
          user: expect.objectContaining({
            select: expect.objectContaining({
              id: true,
              name: true,
              email: true,
              avatar: true,
            }),
          }),
        }),
      }),
    });
  });
});
