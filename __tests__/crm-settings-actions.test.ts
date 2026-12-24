jest.mock("@/lib/auth-server", () => ({
  getSession: jest.fn().mockResolvedValue({ user: { id: "admin-1" } }),
}));

// Jest runs in node environment — mock SQL
jest.mock("@/lib/supabase/db", () => ({
  crmDb: {
    users: { findUnique: jest.fn().mockResolvedValue({ id: "admin-1", role: "admin" }) },
    crm_Industry_Type: {
      findMany: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
    crm_Contact_Types: {
      findMany: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
    crm_Lead_Sources: {
      findMany: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
    crm_Lead_Statuses: {
      findMany: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
    crm_Lead_Types: {
      findMany: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
    crm_Opportunities_Type: {
      findMany: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
    crm_Opportunities_Sales_Stages: {
      findMany: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
    $transaction: jest.fn(),
  },
}));

jest.mock("next/cache", () => ({ revalidatePath: jest.fn() }));

import { crmDb as crmDb } from "@/lib/supabase/db";
import {
  getConfigValues,
  createConfigValue,
  updateConfigValue,
  deleteConfigValue,
} from "../app/[locale]/(routes)/admin/crm-settings/_actions/crm-settings";

const mockSQL = crmDb as jest.Mocked<typeof crmDb>;

describe("getConfigValues", () => {
  it("returns contact types with usageCount", async () => {
    (mockSQL.crm_Contact_Types.findMany as jest.Mock).mockResolvedValue([
      { id: "1", name: "Customer", _count: { contacts: 5 } },
    ]);
    const result = await getConfigValues("contactType");
    expect(result).toEqual([{ id: "1", name: "Customer", usageCount: 5 }]);
  });

  it("returns lead statuses with usageCount", async () => {
    (mockSQL.crm_Lead_Statuses.findMany as jest.Mock).mockResolvedValue([
      { id: "2", name: "New", _count: { leads: 3 } },
    ]);
    const result = await getConfigValues("leadStatus");
    expect(result).toEqual([{ id: "2", name: "New", usageCount: 3 }]);
  });
});

describe("createConfigValue", () => {
  it("creates a new contact type", async () => {
    (mockSQL.crm_Contact_Types.create as jest.Mock).mockResolvedValue({});
    await createConfigValue("contactType", "Investor");
    expect(mockSQL.crm_Contact_Types.create).toHaveBeenCalledWith({
      data: { name: "Investor", v: 0 },
    });
  });

  it("rejects empty name", async () => {
    await expect(createConfigValue("contactType", "")).rejects.toThrow();
  });

  it("rejects name over 100 characters", async () => {
    await expect(createConfigValue("contactType", "x".repeat(101))).rejects.toThrow();
  });
});

describe("updateConfigValue", () => {
  it("updates the name of a config value", async () => {
    (mockSQL.crm_Contact_Types.update as jest.Mock).mockResolvedValue({});
    await updateConfigValue("contactType", "id-1", "New Name");
    expect(mockSQL.crm_Contact_Types.update).toHaveBeenCalledWith({
      where: { id: "id-1" },
      data: { name: "New Name" },
    });
  });

  it("rejects empty name", async () => {
    await expect(updateConfigValue("contactType", "id-1", "")).rejects.toThrow();
  });
});

// The rest of deleteConfigValue is tested on Postgres in __tests__/crm/settings-replacement-db.test.ts
describe("deleteConfigValue", () => {
  it("rejects if replacementId equals id", async () => {
    await expect(deleteConfigValue("contactType", "id-1", "id-1")).rejects.toThrow();
  });

  it("refuses to delete the last value", async () => {
    const values = { count: jest.fn().mockResolvedValue(1), delete: jest.fn() };
    (mockSQL.$transaction as jest.Mock).mockImplementation((run) => run({ crm_Contact_Types: values }));
    expect(await deleteConfigValue("contactType", "id-1")).toEqual({ error: "lastValue" });
    expect(values.delete).not.toHaveBeenCalled();
  });
});

describe("salesStage stage kinds", () => {
  it("creates a sales stage with a stage kind", async () => {
    (mockSQL.crm_Opportunities_Sales_Stages.create as jest.Mock).mockResolvedValue({});
    await createConfigValue("salesStage", "Qualified Lead", "qualified");
    expect(mockSQL.crm_Opportunities_Sales_Stages.create).toHaveBeenCalledWith({
      data: { name: "Qualified Lead", v: 0, stage_kind: "qualified" },
    });
  });

  it("ignores stageKind for non-salesStage types", async () => {
    (mockSQL.crm_Contact_Types.create as jest.Mock).mockResolvedValue({});
    await createConfigValue("contactType", "Investor", "qualified");
    expect(mockSQL.crm_Contact_Types.create).toHaveBeenCalledWith({
      data: { name: "Investor", v: 0 },
    });
  });

  it("updates a sales stage kind (null clears it)", async () => {
    (mockSQL.crm_Opportunities_Sales_Stages.update as jest.Mock).mockResolvedValue({});
    await updateConfigValue("salesStage", "id-1", "Qualified Lead", null);
    expect(mockSQL.crm_Opportunities_Sales_Stages.update).toHaveBeenCalledWith({
      where: { id: "id-1" },
      data: { name: "Qualified Lead", stage_kind: null },
    });
  });

  it("rejects an invalid stage kind", async () => {
    await expect(
      createConfigValue("salesStage", "X", "bogus" as any),
    ).rejects.toThrow();
  });
});
