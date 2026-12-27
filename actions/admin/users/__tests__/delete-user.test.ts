jest.mock("@/lib/auth-server", () => ({ getSession: jest.fn() }));
jest.mock("@/lib/supabase/db", () => ({
  crmDb: {
    users: { findUnique: jest.fn(), delete: jest.fn().mockResolvedValue({ id: "x" }) },
  },
}));
jest.mock("next/cache", () => ({ revalidatePath: jest.fn() }));

import { getSession } from "@/lib/auth-server";
import { crmDb } from "@/lib/supabase/db";
import { deleteUser } from "../delete-user";

const gs = getSession as jest.MockedFunction<typeof getSession>;
const fu = crmDb.users.findUnique as jest.MockedFunction<typeof crmDb.users.findUnique>;
const del = crmDb.users.delete as jest.MockedFunction<typeof crmDb.users.delete>;

beforeEach(() => {
  jest.clearAllMocks();
  gs.mockResolvedValue({ user: { id: "a" } } as any);
  fu.mockResolvedValue({ id: "a", role: "admin" } as any);
});

describe("deleteUser", () => {
  it("refuses to delete the acting admin", async () => {
    const res = await deleteUser("a");
    expect(res).toEqual({ error: "Cannot delete yourself" });
    expect(del).not.toHaveBeenCalled();
  });

  it("deletes another user", async () => {
    const res = await deleteUser("target");
    expect(res).toMatchObject({ data: expect.anything() });
    expect(del).toHaveBeenCalledWith(expect.objectContaining({ where: { id: "target" } }));
  });
});
