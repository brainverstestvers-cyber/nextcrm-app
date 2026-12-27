import catalog from "@/lib/supabase/catalog.json";
import { readFileSync } from "node:fs";
import { SQL, crm_Order_Source, crm_Order_Status, NumberSeries_Reset } from "@/lib/supabase/models";

it("generates the order enums", () => {
  expect(Object.values(crm_Order_Status)).toEqual([
    "DRAFT", "PENDING_APPROVAL", "READY", "SENT", "CONFIRMED", "DELIVERED", "INVOICED", "PAID", "CANCELLED", "SYNC_FAILED",
  ]);
  expect(Object.values(crm_Order_Source)).toEqual(["CRM", "EXTERNAL"]);
  expect(Object.values(NumberSeries_Reset)).toEqual(["YEARLY", "NEVER"]);
});

it("generates the order columns", () => {
  expect(catalog.crm_Orders.fields.externalRef[0]).toBe("externalRef");
  expect(catalog.crm_Orders.fields.approvalRequestedAt[0]).toBe("approvalRequestedAt");
  expect(catalog.crm_OrderLines.fields.unitPriceOverridden[0]).toBe("unitPriceOverridden");
  expect(catalog.NumberSeries.fields.template[0]).toBe("template");
});

it("ships a plain-SQL migration with the default series", () => {
  const sql = readFileSync("supabase/history/20261012000000_orders/migration.sql", "utf8");
  expect(sql.startsWith("-- ")).toBe(true);
  expect(sql).not.toMatch(/Already up to date|Done in|npm notice/);
  expect(sql).toContain(`INSERT INTO "NumberSeries"`);
  expect(sql).toContain("ORD-{YYYY}-{####}");
});
