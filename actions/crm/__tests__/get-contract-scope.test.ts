jest.mock("@/lib/auth-server", () => ({ getSession: jest.fn() }));
jest.mock("@/lib/supabase/db", () => ({
  crmDb: {
    users: { findUnique: jest.fn() },
    crm_Contracts: { findFirst: jest.fn(), findUnique: jest.fn() },
  },
}));

import { crmDb } from "@/lib/supabase/db";
import { getSession } from "@/lib/auth-server";
import { getContract } from "@/actions/crm/get-contract";

// A uuid: the reader returns null for any other id before it queries.
const ID = "11111111-1111-1111-1111-111111111111";

const mockUser = (role: "user" | "manager" | "admin", id = "u1") => {
  (getSession as jest.Mock).mockResolvedValue({ user: { id } });
  (crmDb.users.findUnique as jest.Mock).mockResolvedValue({ id, role });
};

describe("getContract scope", () => {
  beforeEach(() => jest.clearAllMocks());

  it("unauthenticated returns null and does not query contract", async () => {
    (getSession as jest.Mock).mockResolvedValue(null);
    const res = await getContract(ID);
    expect(res).toBeNull();
    expect(crmDb.crm_Contracts.findFirst).not.toHaveBeenCalled();
    expect(crmDb.crm_Contracts.findUnique).not.toHaveBeenCalled();
  });

  it("user out-of-scope returns null (assert miss)", async () => {
    mockUser("user", "u1");
    (crmDb.crm_Contracts.findFirst as jest.Mock).mockResolvedValue(null);
    const res = await getContract(ID);
    expect(res).toBeNull();
    expect(crmDb.crm_Contracts.findFirst).toHaveBeenCalledTimes(1);
    expect(crmDb.crm_Contracts.findUnique).not.toHaveBeenCalled();
  });

  it("user in-scope returns contract detail", async () => {
    mockUser("user", "u1");
    (crmDb.crm_Contracts.findFirst as jest.Mock).mockResolvedValue({ id: ID });
    (crmDb.crm_Contracts.findUnique as jest.Mock).mockResolvedValue({ id: ID, title: "X" });
    const res = await getContract(ID);
    expect(res).toEqual({ id: ID, title: "X" });
    expect(crmDb.crm_Contracts.findUnique).toHaveBeenCalledTimes(1);
  });

  it("manager returns contract detail (no OR in assert where)", async () => {
    mockUser("manager", "m1");
    (crmDb.crm_Contracts.findFirst as jest.Mock).mockResolvedValue({ id: ID });
    (crmDb.crm_Contracts.findUnique as jest.Mock).mockResolvedValue({ id: ID, title: "X" });
    const res = await getContract(ID);
    expect(res).toEqual({ id: ID, title: "X" });
    const assertCall = (crmDb.crm_Contracts.findFirst as jest.Mock).mock.calls[0][0];
    expect(assertCall.where.OR).toBeUndefined();
  });
});
