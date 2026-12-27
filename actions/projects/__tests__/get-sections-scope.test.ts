jest.mock("@/lib/auth-server", () => ({ getSession: jest.fn() }));
jest.mock("@/lib/supabase/db", () => ({
  crmDb: {
    users: { findUnique: jest.fn() },
    sections: { findMany: jest.fn() },
  },
}));

import { crmDb } from "@/lib/supabase/db";
import { getSession } from "@/lib/auth-server";
import { getSections } from "@/actions/projects/get-sections";

const mockUser = (role: "user" | "manager" | "admin", id = "u1") => {
  (getSession as jest.Mock).mockResolvedValue({ user: { id } });
  (crmDb.users.findUnique as jest.Mock).mockResolvedValue({ id, role });
};

describe("getSections scope", () => {
  beforeEach(() => jest.clearAllMocks());

  it("unauthenticated returns []", async () => {
    (getSession as jest.Mock).mockResolvedValue(null);
    const res = await getSections();
    expect(res).toEqual([]);
    expect(crmDb.sections.findMany).not.toHaveBeenCalled();
  });

  it("user role: where joins through board_relation read scope", async () => {
    mockUser("user", "u1");
    (crmDb.sections.findMany as jest.Mock).mockResolvedValue([]);
    await getSections();
    const call = (crmDb.sections.findMany as jest.Mock).mock.calls[0][0];
    expect(call.where.board_relation).toBeDefined();
    expect(Array.isArray(call.where.board_relation.OR)).toBe(true);
  });

  it("user role: returns rows", async () => {
    mockUser("user", "u1");
    (crmDb.sections.findMany as jest.Mock).mockResolvedValue([{ id: "s1" }]);
    const res = await getSections();
    expect(res).toEqual([{ id: "s1" }]);
  });

  it("manager: where uses bare board_relation (no OR)", async () => {
    mockUser("manager", "m1");
    (crmDb.sections.findMany as jest.Mock).mockResolvedValue([]);
    await getSections();
    const call = (crmDb.sections.findMany as jest.Mock).mock.calls[0][0];
    expect(call.where.board_relation.OR).toBeUndefined();
    expect(call.where.board_relation.deletedAt).toBeNull();
  });
});
