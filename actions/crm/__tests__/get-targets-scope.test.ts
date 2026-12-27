jest.mock("@/lib/auth-server", () => ({ getSession: jest.fn() }));
jest.mock("@/lib/supabase/db", () => ({
  crmDb: {
    users: { findUnique: jest.fn() },
    crm_Targets: { findMany: jest.fn() },
  },
}));

import { crmDb } from "@/lib/supabase/db";
import { getSession } from "@/lib/auth-server";
import { getTargets } from "@/actions/crm/get-targets";

const mockUser = (role: "user" | "manager" | "admin", id = "u1") => {
  (getSession as jest.Mock).mockResolvedValue({ user: { id } });
  (crmDb.users.findUnique as jest.Mock).mockResolvedValue({ id, role });
};

describe("getTargets scope", () => {
  beforeEach(() => jest.clearAllMocks());

  it("unauthenticated returns [] and does not query", async () => {
    (getSession as jest.Mock).mockResolvedValue(null);
    const res = await getTargets();
    expect(res).toEqual([]);
    expect(crmDb.crm_Targets.findMany).not.toHaveBeenCalled();
  });

  it("user role: where = { deletedAt: null, created_by: u1 }", async () => {
    mockUser("user", "u1");
    (crmDb.crm_Targets.findMany as jest.Mock).mockResolvedValue([]);
    await getTargets();
    const call = (crmDb.crm_Targets.findMany as jest.Mock).mock.calls[0][0];
    expect(call.where).toMatchObject({ deletedAt: null, created_by: "u1" });
  });

  it("manager: where = { deletedAt: null }", async () => {
    mockUser("manager", "m1");
    (crmDb.crm_Targets.findMany as jest.Mock).mockResolvedValue([]);
    await getTargets();
    const call = (crmDb.crm_Targets.findMany as jest.Mock).mock.calls[0][0];
    expect(call.where).toEqual({ deletedAt: null });
  });

  it("returns rows from crmDb", async () => {
    mockUser("user", "u1");
    (crmDb.crm_Targets.findMany as jest.Mock).mockResolvedValue([{ id: "t1" }]);
    const res = await getTargets();
    expect(res).toEqual([{ id: "t1" }]);
  });
});
