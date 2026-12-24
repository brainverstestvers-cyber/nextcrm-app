jest.mock("@/lib/auth-server", () => ({ getSession: jest.fn() }));
jest.mock("@/inngest/client", () => ({ inngest: { send: jest.fn() } }));
jest.mock("@/lib/supabase/db", () => ({
  crmDb: {
    users: { findUnique: jest.fn() },
    crm_Contacts: { updateMany: jest.fn(), findUnique: jest.fn().mockResolvedValue({ id: "c1", website: null }) },
  },
}));

import { NextRequest } from "next/server";
import { getSession } from "@/lib/auth-server";
import { crmDb } from "@/lib/supabase/db";
import { PATCH } from "../route";

const mockedGetSession = getSession as jest.MockedFunction<typeof getSession>;
const mockedFindUnique = crmDb.users.findUnique as jest.MockedFunction<
  typeof crmDb.users.findUnique
>;
const mockedUpdateMany = crmDb.crm_Contacts.updateMany as jest.MockedFunction<
  typeof crmDb.crm_Contacts.updateMany
>;

function makeReq(body: unknown) {
  return new NextRequest("http://localhost/api/crm/contacts/c1", {
    method: "PATCH",
    body: JSON.stringify(body),
    headers: { "content-type": "application/json" },
  });
}

beforeEach(() => jest.clearAllMocks());

describe("PATCH /api/crm/contacts/[id]", () => {
  it("returns 401 when unauthenticated", async () => {
    mockedGetSession.mockResolvedValue(null as any);
    const res = await PATCH(makeReq({ enrichmentFields: { website: "x" } }), {
      params: Promise.resolve({ id: "c1" }),
    });
    expect(res.status).toBe(401);
    expect(mockedUpdateMany).not.toHaveBeenCalled();
  });

  it("returns 404 when user is not allowed to write the contact (count 0)", async () => {
    mockedGetSession.mockResolvedValue({ user: { id: "victim" } } as any);
    mockedFindUnique.mockResolvedValue({ id: "victim", role: "user" } as any);
    mockedUpdateMany.mockResolvedValue({ count: 0 } as any);

    const res = await PATCH(makeReq({ enrichmentFields: { website: "x" } }), {
      params: Promise.resolve({ id: "c1" }),
    });
    expect(res.status).toBe(404);
  });

  it("succeeds when scoped update affects a row (user owns contact)", async () => {
    mockedGetSession.mockResolvedValue({ user: { id: "u1" } } as any);
    mockedFindUnique.mockResolvedValue({ id: "u1", role: "user" } as any);
    mockedUpdateMany.mockResolvedValue({ count: 1 } as any);

    const res = await PATCH(makeReq({ enrichmentFields: { website: "x" } }), {
      params: Promise.resolve({ id: "c1" }),
    });
    expect(res.status).toBe(200);
    await expect(res.json()).resolves.toMatchObject({ success: true, id: "c1" });
  });

  it("manager can write any contact", async () => {
    mockedGetSession.mockResolvedValue({ user: { id: "m1" } } as any);
    mockedFindUnique.mockResolvedValue({ id: "m1", role: "manager" } as any);
    mockedUpdateMany.mockResolvedValue({ count: 1 } as any);

    const res = await PATCH(makeReq({ enrichmentFields: { website: "x" } }), {
      params: Promise.resolve({ id: "c1" }),
    });
    expect(res.status).toBe(200);
  });
});
