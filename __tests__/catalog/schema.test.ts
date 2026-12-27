import catalog from "@/lib/supabase/catalog.json";
import { readFileSync } from "node:fs";
import { SQL, crm_Product_Source } from "@/lib/supabase/models";

it("generates the product source enum", () => {
  expect(Object.values(crm_Product_Source)).toEqual(["CRM", "EXTERNAL"]);
});

it("generates the source columns on products and categories", () => {
  expect(catalog.crm_Products.fields.source[0]).toBe("source");
  expect(catalog.crm_Products.fields.externalRef[0]).toBe("externalRef");
  expect(catalog.crm_ProductCategories.fields.source[0]).toBe("source");
  expect(catalog.crm_ProductCategories.fields.externalRef[0]).toBe("externalRef");
});

it("lets plugin-written rows have no creating user (Ruling 6)", () => {
  const schema = readFileSync("supabase/migrations/20261223165954_nextcrm_baseline.sql", "utf8");
  for (const model of ["crm_Products", "crm_ProductCategories"]) {
    const body = schema.split(`CREATE TABLE "${model}" (`)[1].split(");")[0];
    expect(body).toMatch(/"createdBy" UUID,/);
  }
});

it("ships a migration that is plain SQL", () => {
  const sql = readFileSync("supabase/history/20261014000000_catalog_external/migration.sql", "utf8");
  expect(sql.startsWith("-- CreateEnum")).toBe(true);
  expect(sql).not.toMatch(/Already up to date|Done in|npm notice/);
});
