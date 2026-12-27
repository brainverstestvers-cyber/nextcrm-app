import catalog from "@/lib/supabase/catalog.json";
import { readFileSync } from "node:fs";
import { SQL, crm_PriceList_Source, crm_PriceRule_Base, crm_PriceRule_Compute, crm_PriceRule_Target } from "@/lib/supabase/models";

it("generates the pricing enums", () => {
  expect(Object.values(crm_PriceList_Source)).toEqual(["CRM", "EXTERNAL"]);
  expect(Object.values(crm_PriceRule_Target)).toEqual(["ALL", "CATEGORY", "PRODUCT"]);
  expect(Object.values(crm_PriceRule_Compute)).toEqual(["FIXED", "PERCENTAGE", "FORMULA"]);
  expect(Object.values(crm_PriceRule_Base)).toEqual(["LIST_PRICE", "COST", "PRICE_LIST"]);
});

it("generates the pricing columns", () => {
  expect(catalog.crm_PriceLists.fields.externalRef[0]).toBe("externalRef");
  expect(catalog.crm_PriceListRules.fields.priceRound[0]).toBe("priceRound");
  expect(catalog.crm_PriceListRules.fields.basePriceListId[0]).toBe("basePriceListId");
  expect(catalog.crm_Accounts.fields.pricelist_id[0]).toBe("pricelist_id");
  expect(catalog.crm_ProductCategories.fields.parentId[0]).toBe("parentId");
});

it("ships a migration that is plain SQL", () => {
  const sql = readFileSync("supabase/history/20261011000000_price_lists/migration.sql", "utf8");
  expect(sql.startsWith("-- CreateEnum")).toBe(true);
});
