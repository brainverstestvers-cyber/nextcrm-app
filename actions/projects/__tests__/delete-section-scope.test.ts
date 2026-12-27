jest.mock("@/lib/auth-server", () => ({ getSession: jest.fn() }));
jest.mock("@/lib/supabase/db", () => ({
  crmDb: {
    users: { findUnique: jest.fn() },
    boards: { findFirst: jest.fn() },
    sections: { findUnique: jest.fn(), delete: jest.fn() },
    tasks: { deleteMany: jest.fn() },
  },
}));
jest.mock("next/cache", () => ({ revalidatePath: jest.fn() }));

import { crmDb } from "@/lib/supabase/db";
import { getSession } from "@/lib/auth-server";
import { deleteSection } from "@/actions/projects/delete-section";

const mockUser = (role: "user" | "manager" | "admin", id = "u1") => {
  (getSession as jest.Mock).mockResolvedValue({ user: { id } });
  (crmDb.users.findUnique as jest.Mock).mockResolvedValue({ id, role });
};

describe("deleteSection scope", () => {
  beforeEach(() => jest.clearAllMocks());

  it("unauthenticated returns Unauthorized", async () => {
    (getSession as jest.Mock).mockResolvedValue(null);
    const res = await deleteSection("s1");
    expect(res).toEqual({ error: "Unauthorized" });
    expect(crmDb.sections.delete).not.toHaveBeenCalled();
  });

  it("section's board out-of-scope returns Forbidden", async () => {
    mockUser("user", "u1");
    (crmDb.sections.findUnique as jest.Mock).mockResolvedValue({ board: "b1" });
    (crmDb.boards.findFirst as jest.Mock).mockResolvedValue(null);
    const res = await deleteSection("s1");
    expect(res).toEqual({ error: "Forbidden" });
    expect(crmDb.sections.delete).not.toHaveBeenCalled();
    expect(crmDb.tasks.deleteMany).not.toHaveBeenCalled();
  });

  it("in-scope owner deletes section and its tasks", async () => {
    mockUser("user", "u1");
    (crmDb.sections.findUnique as jest.Mock).mockResolvedValue({ board: "b1" });
    (crmDb.boards.findFirst as jest.Mock).mockResolvedValue({ id: "b1" });
    (crmDb.tasks.deleteMany as jest.Mock).mockResolvedValue({ count: 2 });
    (crmDb.sections.delete as jest.Mock).mockResolvedValue({ id: "s1" });
    const res = await deleteSection("s1");
    expect(res).toEqual({ success: true });
    expect(crmDb.tasks.deleteMany).toHaveBeenCalledWith({ where: { section: "s1" } });
    expect(crmDb.sections.delete).toHaveBeenCalledWith({ where: { id: "s1" } });
  });

  it("manager bare write scope deletes section", async () => {
    mockUser("manager", "m1");
    (crmDb.sections.findUnique as jest.Mock).mockResolvedValue({ board: "b1" });
    (crmDb.boards.findFirst as jest.Mock).mockResolvedValue({ id: "b1" });
    (crmDb.tasks.deleteMany as jest.Mock).mockResolvedValue({ count: 0 });
    (crmDb.sections.delete as jest.Mock).mockResolvedValue({ id: "s1" });
    const res = await deleteSection("s1");
    expect(res).toEqual({ success: true });
    const assertCall = (crmDb.boards.findFirst as jest.Mock).mock.calls[0][0];
    expect(assertCall.where.OR).toBeUndefined();
  });
});
