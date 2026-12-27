jest.mock("@/lib/auth-server", () => ({ getSession: jest.fn() }));
jest.mock("@/lib/supabase/db", () => ({
  crmDb: {
    users: { findUnique: jest.fn() },
    crm_Accounts: { findFirst: jest.fn() },
    invoice_TaxRates: { findMany: jest.fn().mockResolvedValue([]) },
    invoices: { create: jest.fn() },
  },
}));

import { getSession } from "@/lib/auth-server";
import { crmDb } from "@/lib/supabase/db";
import { createInvoice } from "../create-invoice";

const gs = getSession as jest.MockedFunction<typeof getSession>;
const fu = crmDb.users.findUnique as jest.MockedFunction<typeof crmDb.users.findUnique>;
const fa = crmDb.crm_Accounts.findFirst as jest.MockedFunction<typeof crmDb.crm_Accounts.findFirst>;
const ci = crmDb.invoices.create as jest.MockedFunction<typeof crmDb.invoices.create>;

const ACCOUNT_ID = "11111111-1111-4111-8111-111111111111";
const validInput = {
  type: "INVOICE",
  accountId: ACCOUNT_ID,
  currency: "USD",
  lineItems: [
    { position: 0, description: "x", quantity: 1, unitPrice: 100, discountPercent: 0 },
  ],
};

beforeEach(() => jest.clearAllMocks());

describe("createInvoice account-scope", () => {
  it("throws when user has no access to accountId", async () => {
    gs.mockResolvedValue({ user: { id: "u" } } as any);
    fu.mockResolvedValue({ id: "u", role: "user" } as any);
    fa.mockResolvedValue(null);
    await expect(createInvoice(validInput)).rejects.toThrow(/forbidden/i);
    expect(ci).not.toHaveBeenCalled();
  });

  it("succeeds for user owning the account", async () => {
    gs.mockResolvedValue({ user: { id: "u" } } as any);
    fu.mockResolvedValue({ id: "u", role: "user" } as any);
    fa.mockResolvedValue({ id: ACCOUNT_ID } as any);
    ci.mockResolvedValue({ id: "new" } as any);
    await createInvoice(validInput);
    expect(ci).toHaveBeenCalledTimes(1);
  });

  it("manager can create against any account", async () => {
    gs.mockResolvedValue({ user: { id: "m" } } as any);
    fu.mockResolvedValue({ id: "m", role: "manager" } as any);
    fa.mockResolvedValue({ id: ACCOUNT_ID } as any);
    ci.mockResolvedValue({ id: "new" } as any);
    await createInvoice(validInput);
    expect(ci).toHaveBeenCalled();
  });
});
