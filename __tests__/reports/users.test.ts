jest.mock("@/lib/auth-server", () => ({
  getSession: jest.fn().mockResolvedValue({ user: { id: "admin-1" } }),
}));
jest.mock("@/lib/supabase/db", () => ({
  crmDb: {
    users: {
      findMany: jest.fn(),
      count: jest.fn(),
      findUnique: jest.fn().mockResolvedValue({ id: "admin-1", role: "admin" }),
    },
  },
}));

import { crmDb } from "@/lib/supabase/db";
import { getSession } from "@/lib/auth-server";
import { getActiveUsersByYear, getActiveUsersLifetime, getUserGrowth, getUsersByRole } from "@/actions/reports/users";
import type { ReportFilters } from "@/actions/reports/types";

const baseFilters: ReportFilters = { dateFrom: new Date("2025-01-01"), dateTo: new Date("2025-12-31") };

describe("users report actions", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (getSession as jest.Mock).mockResolvedValue({ user: { id: "admin-1" } });
    (crmDb.users.findUnique as jest.Mock).mockResolvedValue({ id: "admin-1", role: "admin" });
  });

  describe("getActiveUsersByYear", () => {
    it("returns active user count grouped by year", async () => {
      (crmDb.users.findMany as jest.Mock).mockResolvedValue([
        { created_on: new Date("2023-05-10"), userStatus: "ACTIVE" },
        { created_on: new Date("2024-03-15"), userStatus: "ACTIVE" },
        { created_on: new Date("2024-08-20"), userStatus: "ACTIVE" },
        { created_on: new Date("2025-01-05"), userStatus: "ACTIVE" },
      ]);
      const result = await getActiveUsersByYear();
      expect(result).toEqual([
        { name: "2023", Number: 1 },
        { name: "2024", Number: 2 },
        { name: "2025", Number: 1 },
      ]);
    });
  });

  describe("getActiveUsersLifetime", () => {
    it("returns total count of active users", async () => {
      (crmDb.users.count as jest.Mock).mockResolvedValue(42);
      const result = await getActiveUsersLifetime();
      expect(result).toBe(42);
    });
  });

  describe("getUserGrowth", () => {
    it("groups all users by creation month in date range", async () => {
      (crmDb.users.findMany as jest.Mock).mockResolvedValue([
        { created_on: new Date("2025-01-10") },
        { created_on: new Date("2025-01-20") },
        { created_on: new Date("2025-03-15") },
      ]);
      const result = await getUserGrowth(baseFilters);
      expect(result).toEqual([
        { name: "2025-01", Number: 2 },
        { name: "2025-03", Number: 1 },
      ]);
    });
  });

  describe("getUsersByRole", () => {
    it("groups users by role", async () => {
      (crmDb.users.findMany as jest.Mock).mockResolvedValue([
        { role: "admin" },
        { role: "member" },
        { role: "viewer" },
        { role: "member" },
      ]);
      const result = await getUsersByRole(baseFilters);
      expect(result).toEqual([
        { name: "Admin", Number: 1 },
        { name: "Member", Number: 2 },
        { name: "Viewer", Number: 1 },
      ]);
    });
  });
});
