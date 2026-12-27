jest.mock("@/lib/auth-server", () => ({ getSession: jest.fn() }));
jest.mock("@/lib/supabase/db", () => ({
  crmDb: {
    users: { findUnique: jest.fn() },
    invoice_TaxRates: {
      findMany: jest.fn(),
      create: jest.fn(),
    },
  },
}));

import { NextRequest } from "next/server";
import { getSession } from "@/lib/auth-server";
import { crmDb } from "@/lib/supabase/db";
import { GET, POST } from "../route";

const mockedGetSession = getSession as jest.MockedFunction<typeof getSession>;
const mockedFindUser = crmDb.users.findUnique as jest.MockedFunction<
  typeof crmDb.users.findUnique
>;
const mockedFindMany = crmDb.invoice_TaxRates.findMany as jest.MockedFunction<
  typeof crmDb.invoice_TaxRates.findMany
>;
const mockedCreate = crmDb.invoice_TaxRates.create as jest.MockedFunction<
  typeof crmDb.invoice_TaxRates.create
>;

beforeEach(() => jest.clearAllMocks());

function makePost(body: unknown) {
  return new NextRequest("http://localhost/api/admin/invoices/tax-rates", {
    method: "POST",
    body: JSON.stringify(body),
    headers: { "content-type": "application/json" },
  });
}

describe("GET /api/admin/invoices/tax-rates", () => {
  it("returns 401 when unauthenticated", async () => {
    mockedGetSession.mockResolvedValue(null as any);
    const res = await GET();
    expect(res.status).toBe(401);
    expect(mockedFindMany).not.toHaveBeenCalled();
  });

  it("returns 403 for non-admin", async () => {
    mockedGetSession.mockResolvedValue({ user: { id: "u1" } } as any);
    mockedFindUser.mockResolvedValue({ id: "u1", role: "user" } as any);
    const res = await GET();
    expect(res.status).toBe(403);
  });

  it("returns 200 for admin", async () => {
    mockedGetSession.mockResolvedValue({ user: { id: "a1" } } as any);
    mockedFindUser.mockResolvedValue({ id: "a1", role: "admin" } as any);
    mockedFindMany.mockResolvedValue([] as any);
    const res = await GET();
    expect(res.status).toBe(200);
    expect(mockedFindMany).toHaveBeenCalled();
  });
});

describe("POST /api/admin/invoices/tax-rates", () => {
  const body = { name: "VAT", rate: 0.2 };

  it("returns 401 when unauthenticated", async () => {
    mockedGetSession.mockResolvedValue(null as any);
    const res = await POST(makePost(body));
    expect(res.status).toBe(401);
    expect(mockedCreate).not.toHaveBeenCalled();
  });

  it("returns 403 for non-admin", async () => {
    mockedGetSession.mockResolvedValue({ user: { id: "u1" } } as any);
    mockedFindUser.mockResolvedValue({ id: "u1", role: "user" } as any);
    const res = await POST(makePost(body));
    expect(res.status).toBe(403);
    expect(mockedCreate).not.toHaveBeenCalled();
  });

  it("creates for admin", async () => {
    mockedGetSession.mockResolvedValue({ user: { id: "a1" } } as any);
    mockedFindUser.mockResolvedValue({ id: "a1", role: "admin" } as any);
    mockedCreate.mockResolvedValue({ id: "tr1" } as any);
    const res = await POST(makePost(body));
    expect(res.status).toBe(201);
    expect(mockedCreate).toHaveBeenCalled();
  });
});
