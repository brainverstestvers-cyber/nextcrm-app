jest.mock("@/lib/auth-server", () => ({ getSession: jest.fn() }));
jest.mock("@/lib/supabase/db", () => ({
  crmDb: {
    users: { findUnique: jest.fn() },
    boards: { findFirst: jest.fn() },
    sections: { findUnique: jest.fn() },
    tasks: { findUnique: jest.fn(), update: jest.fn() },
  },
}));
jest.mock("next/cache", () => ({ revalidatePath: jest.fn() }));

import { crmDb } from "@/lib/supabase/db";
import { getSession } from "@/lib/auth-server";
import { updateKanbanPosition } from "@/actions/projects/update-kanban-position";

const mockUser = (role: "user" | "manager" | "admin", id = "u1") => {
  (getSession as jest.Mock).mockResolvedValue({ user: { id } });
  (crmDb.users.findUnique as jest.Mock).mockResolvedValue({ id, role });
};

const args = {
  resourceList: [{ id: "t1" }],
  destinationList: [{ id: "t2" }],
  resourceSectionId: "s1",
  destinationSectionId: "s2",
};

describe("updateKanbanPosition scope", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    // both sections sit on the tasks' board b1
    (crmDb.sections.findUnique as jest.Mock).mockResolvedValue({ board: "b1" });
  });

  it("unauthenticated returns Unauthorized", async () => {
    (getSession as jest.Mock).mockResolvedValue(null);
    const res = await updateKanbanPosition(args);
    expect(res).toEqual({ error: "Unauthorized" });
    expect(crmDb.tasks.update).not.toHaveBeenCalled();
  });

  it("assignee on every task can reorder even with out-of-scope board", async () => {
    mockUser("user", "u1");
    (crmDb.tasks.findUnique as jest.Mock).mockResolvedValue({
      user: "u1",
      assigned_section: { board: "b1", board_relation: { id: "b1" } },
    });
    (crmDb.tasks.update as jest.Mock).mockResolvedValue({});
    const res = await updateKanbanPosition(args);
    expect(res).toEqual({ success: true });
    expect(crmDb.boards.findFirst).not.toHaveBeenCalled();
    expect(crmDb.tasks.update).toHaveBeenCalled();
  });

  it("non-assignee user with board out-of-scope: Forbidden", async () => {
    mockUser("user", "u2");
    (crmDb.tasks.findUnique as jest.Mock).mockResolvedValue({
      user: "u1",
      assigned_section: { board: "b1", board_relation: { id: "b1" } },
    });
    (crmDb.boards.findFirst as jest.Mock).mockResolvedValue(null);
    const res = await updateKanbanPosition(args);
    expect(res).toEqual({ error: "Forbidden" });
    expect(crmDb.tasks.update).not.toHaveBeenCalled();
  });

  it("board owner reorders", async () => {
    mockUser("user", "u2");
    (crmDb.tasks.findUnique as jest.Mock).mockResolvedValue({
      user: "u1",
      assigned_section: { board: "b1", board_relation: { id: "b1" } },
    });
    (crmDb.boards.findFirst as jest.Mock).mockResolvedValue({ id: "b1" });
    (crmDb.tasks.update as jest.Mock).mockResolvedValue({});
    const res = await updateKanbanPosition(args);
    expect(res).toEqual({ success: true });
  });

  it("manager bare scope reorders", async () => {
    mockUser("manager", "m1");
    (crmDb.tasks.findUnique as jest.Mock).mockResolvedValue({
      user: "u1",
      assigned_section: { board: "b1", board_relation: { id: "b1" } },
    });
    (crmDb.boards.findFirst as jest.Mock).mockResolvedValue({ id: "b1" });
    (crmDb.tasks.update as jest.Mock).mockResolvedValue({});
    const res = await updateKanbanPosition(args);
    expect(res).toEqual({ success: true });
    const assertCall = (crmDb.boards.findFirst as jest.Mock).mock.calls[0][0];
    expect(assertCall.where.OR).toBeUndefined();
  });
});
