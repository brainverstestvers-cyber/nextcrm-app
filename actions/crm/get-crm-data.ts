import { cache } from "react";
import { crmDb } from "@/lib/supabase/db";
import { serializeDecimalsList } from "@/lib/serialize-decimals";
import {
  requireAuthenticated,
  accountReadScopeWhere,
  campaignReadScopeWhere,
  contactReadScopeWhere,
  contractReadScopeWhere,
  leadReadScopeWhere,
  opportunityReadScopeWhere,
} from "@/lib/authz";

// Entity lists are scoped to the caller (GHSA-q96c-2vj9-8v7f): a `user` gets
// only records they own, created or reach via an account in their scope.
export const getAllCrmData = cache(async () => {
  const user = await requireAuthenticated({ partner: true });
  const [
    accounts,
    opportunities,
    leads,
    contacts,
    contracts,
    saleTypes,
    saleStages,
    campaigns,
    industries,
    contactTypes,
    leadSources,
    leadStatuses,
    leadTypes,
    currencies,
    exchangeRates,
    productCategories,
  ] = await Promise.all([
    crmDb.crm_Accounts.findMany({ where: accountReadScopeWhere(user) }),
    crmDb.crm_Opportunities.findMany({ where: opportunityReadScopeWhere(user) }),
    crmDb.crm_Leads.findMany({ where: leadReadScopeWhere(user) }),
    crmDb.crm_Contacts.findMany({ where: contactReadScopeWhere(user) }),
    crmDb.crm_Contracts.findMany({ where: contractReadScopeWhere(user) }),
    crmDb.crm_Opportunities_Type.findMany({}),
    crmDb.crm_Opportunities_Sales_Stages.findMany({}),
    crmDb.crm_campaigns.findMany({ where: campaignReadScopeWhere(user) }),
    crmDb.crm_Industry_Type.findMany({}),
    crmDb.crm_Contact_Types.findMany({ orderBy: { name: "asc" } }),
    crmDb.crm_Lead_Sources.findMany({ orderBy: { name: "asc" } }),
    crmDb.crm_Lead_Statuses.findMany({ orderBy: { name: "asc" } }),
    crmDb.crm_Lead_Types.findMany({ orderBy: { name: "asc" } }),
    crmDb.currency.findMany({ where: { isEnabled: true }, orderBy: { code: "asc" } }),
    crmDb.exchangeRate.findMany(),
    crmDb.crm_ProductCategories.findMany({
      where: { isActive: true },
      orderBy: { order: "asc" },
    }),
  ]);

  const data = {
    accounts,
    opportunities: serializeDecimalsList(opportunities),
    leads,
    contacts,
    contracts: serializeDecimalsList(contracts),
    saleTypes,
    saleStages,
    campaigns,
    industries,
    contactTypes,
    leadSources,
    leadStatuses,
    leadTypes,
    currencies,
    productCategories,
    exchangeRates: exchangeRates.map((r: { fromCurrency: string; toCurrency: string; rate: unknown }) => ({
      fromCurrency: r.fromCurrency,
      toCurrency: r.toCurrency,
      rate: Number(r.rate),
    })),
  };

  return data;
});
