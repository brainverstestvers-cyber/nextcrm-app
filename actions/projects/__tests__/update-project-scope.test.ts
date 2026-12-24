jest.mock("@/lib/auth-server", () => ({ getSession: jest.fn() }));
jest.mock("@/lib/supabase/db", () => ({
  crmDb: {
    users: { findUnique: jest.fn() },
    boards: { findFirst: jest.fn(), update: jest.fn() },
  },
}));
jest.mock("next/cache", () => ({ revalidatePath: jest.fn() }));

import { crmDb } from "@/lib/supabase/db";
import { getSession } from "@/lib/auth-server";
import { updateProject } from "@/actions/projects/update-project";

const mockUser = (role: "user" | "manager" | "admin", id = "u1") => {
  (getSession as jest.Mock).mockResolvedValue({ user: { id } });
  (crmDb.users.findUnique as jest.Mock).mockResolvedValue({ id, role });
};

const args = { id: "b1", title: "t", description: "d", visibility: "private" };

describe("updateProject scope", () => {
  beforeEach(() => jest.clearAllMocks());

  it("unauthenticated returns Unauthorized", async () => {
    (getSession as jest.Mock).mockResolvedValue(null);
    const res = await updateProject(args);
    expect(res).toEqual({ error: "Unauthorized" });
    expect(crmDb.boards.update).not.toHaveBeenCalled();
  });

  it("user out-of-scope: returns error, no update", async () => {
    mockUser("user", "u1");
    (crmDb.boards.findFirst as jest.Mock).mockResolvedValue(null);
    const res = await updateProject(args);
    expect(res).toEqual({ error: "Forbidden" });
    expect(crmDb.boards.update).not.toHaveBeenCalled();
  });

  it("user owner: assert passes, updates board", async () => {
    mockUser("user", "u1");
    (crmDb.boards.findFirst as jest.Mock).mockResolvedValue({ id: "b1" });
    (crmDb.boards.update as jest.Mock).mockResolvedValue({ id: "b1" });
    const res = await updateProject(args);
    expect(res).toEqual({ success: true });
    expect(crmDb.boards.update).toHaveBeenCalled();
  });

  it("manager: bare write scope", async () => {
    mockUser("manager", "m1");
    (crmDb.boards.findFirst as jest.Mock).mockResolvedValue({ id: "b1" });
    (crmDb.boards.update as jest.Mock).mockResolvedValue({ id: "b1" });
    const res = await updateProject(args);
    expect(res).toEqual({ success: true });
    const assertCall = (crmDb.boards.findFirst as jest.Mock).mock.calls[0][0];
    expect(assertCall.where.OR).toBeUndefined();
  });
});
