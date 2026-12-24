jest.mock("@/lib/auth-server", () => ({ getSession: jest.fn() }));
jest.mock("@/lib/supabase/db", () => ({
  crmDb: {
    users: { findUnique: jest.fn() },
    crm_Report_Config: { create: jest.fn(), findMany: jest.fn(), findUnique: jest.fn(), delete: jest.fn(), update: jest.fn() },
  },
}));

import { crmDb } from "@/lib/supabase/db";
import { saveConfig, loadConfigs, deleteConfig, duplicateConfig, toggleShare } from "@/actions/reports/config";

describe("report config actions", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    const { getSession } = require("@/lib/auth-server");
    (getSession as jest.Mock).mockResolvedValue({ user: { id: "admin-1", email: "test@example.com" } });
    (crmDb.users.findUnique as jest.Mock).mockResolvedValue({ id: "admin-1", role: "admin" });
  });

  describe("saveConfig", () => {
    it("creates a new config", async () => {
      const mockConfig = { id: "config-1", name: "Q1 Sales", category: "sales", filters: {}, isShared: false, createdBy: "admin-1" };
      (crmDb.crm_Report_Config.create as jest.Mock).mockResolvedValue(mockConfig);
      const result = await saveConfig({ name: "Q1 Sales", category: "sales", filters: {}, isShared: false });
      expect(crmDb.crm_Report_Config.create).toHaveBeenCalledWith({ data: expect.objectContaining({ name: "Q1 Sales", category: "sales", createdBy: "admin-1" }) });
      expect(result).toEqual(mockConfig);
    });
  });

  describe("loadConfigs", () => {
    it("returns all configs in category for admin", async () => {
      const configs = [{ id: "1", name: "My Report" }, { id: "2", name: "Team Report" }];
      (crmDb.crm_Report_Config.findMany as jest.Mock).mockResolvedValue(configs);
      const result = await loadConfigs("sales");
      expect(crmDb.crm_Report_Config.findMany).toHaveBeenCalledWith({
        where: { category: "sales" },
        orderBy: { createdAt: "desc" },
      });
      expect(result).toEqual(configs);
    });
  });

  describe("deleteConfig", () => {
    it("deletes config (admin)", async () => {
      (crmDb.crm_Report_Config.findUnique as jest.Mock).mockResolvedValue({ id: "config-1", createdBy: "other-user" });
      (crmDb.crm_Report_Config.delete as jest.Mock).mockResolvedValue({});
      await deleteConfig("config-1");
      expect(crmDb.crm_Report_Config.delete).toHaveBeenCalledWith({ where: { id: "config-1" } });
    });
  });

  describe("toggleShare", () => {
    it("toggles isShared flag (admin)", async () => {
      (crmDb.crm_Report_Config.findUnique as jest.Mock).mockResolvedValue({ id: "config-1", createdBy: "other-user" });
      (crmDb.crm_Report_Config.update as jest.Mock).mockResolvedValue({ isShared: true });
      await toggleShare("config-1", true);
      expect(crmDb.crm_Report_Config.update).toHaveBeenCalledWith({ where: { id: "config-1" }, data: { isShared: true } });
    });
  });
});
