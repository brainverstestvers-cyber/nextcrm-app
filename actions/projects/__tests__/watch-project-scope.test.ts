jest.mock("@/lib/auth-server", () => ({ getSession: jest.fn() }));
jest.mock("@/lib/supabase/db", () => ({
  crmDb: {
    users: { findUnique: jest.fn() },
    boards: { findFirst: jest.fn(), update: jest.fn() },
  },
}));
jest.mock("@/lib/junction-helpers", () => ({
  junctionTableHelpers: {
    addWatcher: jest.fn(() => ({ create: { user_id: "x" } })),
    removeBoardWatcher: jest.fn(() => ({ delete: { id: "x" } })),
  },
}));
jest.mock("next/cache", () => ({ revalidatePath: jest.fn() }));

import { crmDb } from "@/lib/supabase/db";
import { getSession } from "@/lib/auth-server";
import { watchProject, unwatchProject } from "@/actions/projects/watch-project";

const mockUser = (role: "user" | "manager" | "admin", id = "u1") => {
  (getSession as jest.Mock).mockResolvedValue({ user: { id } });
  (crmDb.users.findUnique as jest.Mock).mockResolvedValue({ id, role });
};

describe("watchProject scope", () => {
  beforeEach(() => jest.clearAllMocks());

  it("unauthenticated returns Unauthorized", async () => {
    (getSession as jest.Mock).mockResolvedValue(null);
    const res = await watchProject("b1");
    expect(res).toEqual({ error: "Unauthorized" });
    expect(crmDb.boards.update).not.toHaveBeenCalled();
  });

  it("user out-of-scope: returns error, no update", async () => {
    mockUser("user", "u1");
    (crmDb.boards.findFirst as jest.Mock).mockResolvedValue(null);
    const res = await watchProject("b1");
    expect(res).toEqual({ error: "Forbidden" });
    expect(crmDb.boards.update).not.toHaveBeenCalled();
  });

  it("user in-scope (read): adds watcher", async () => {
    mockUser("user", "u1");
    (crmDb.boards.findFirst as jest.Mock).mockResolvedValue({ id: "b1" });
    (crmDb.boards.update as jest.Mock).mockResolvedValue({ id: "b1" });
    const res = await watchProject("b1");
    expect(res).toEqual({ success: true });
    expect(crmDb.boards.update).toHaveBeenCalled();
  });

  it("manager: bare read scope", async () => {
    mockUser("manager", "m1");
    (crmDb.boards.findFirst as jest.Mock).mockResolvedValue({ id: "b1" });
    (crmDb.boards.update as jest.Mock).mockResolvedValue({ id: "b1" });
    const res = await watchProject("b1");
    expect(res).toEqual({ success: true });
    const assertCall = (crmDb.boards.findFirst as jest.Mock).mock.calls[0][0];
    expect(assertCall.where.OR).toBeUndefined();
  });
});

describe("unwatchProject scope", () => {
  beforeEach(() => jest.clearAllMocks());

  it("unauthenticated returns Unauthorized", async () => {
    (getSession as jest.Mock).mockResolvedValue(null);
    const res = await unwatchProject("b1");
    expect(res).toEqual({ error: "Unauthorized" });
    expect(crmDb.boards.update).not.toHaveBeenCalled();
  });

  it("user out-of-scope: returns error, no update", async () => {
    mockUser("user", "u1");
    (crmDb.boards.findFirst as jest.Mock).mockResolvedValue(null);
    const res = await unwatchProject("b1");
    expect(res).toEqual({ error: "Forbidden" });
    expect(crmDb.boards.update).not.toHaveBeenCalled();
  });

  it("user in-scope (read): removes watcher", async () => {
    mockUser("user", "u1");
    (crmDb.boards.findFirst as jest.Mock).mockResolvedValue({ id: "b1" });
    (crmDb.boards.update as jest.Mock).mockResolvedValue({ id: "b1" });
    const res = await unwatchProject("b1");
    expect(res).toEqual({ success: true });
    expect(crmDb.boards.update).toHaveBeenCalled();
  });

  it("manager: bare read scope", async () => {
    mockUser("manager", "m1");
    (crmDb.boards.findFirst as jest.Mock).mockResolvedValue({ id: "b1" });
    (crmDb.boards.update as jest.Mock).mockResolvedValue({ id: "b1" });
    const res = await unwatchProject("b1");
    expect(res).toEqual({ success: true });
    const assertCall = (crmDb.boards.findFirst as jest.Mock).mock.calls[0][0];
    expect(assertCall.where.OR).toBeUndefined();
  });
});
