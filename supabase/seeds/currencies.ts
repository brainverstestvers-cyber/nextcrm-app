import { CrmStore, ExchangeRateSource } from "../../lib/supabase/models";

const currencies = [
  { code: "INR", name: "Indian rupee", symbol: "₹", isEnabled: true, isDefault: true },
  { code: "EUR", name: "Euro", symbol: "€", isEnabled: true, isDefault: false },
  { code: "USD", name: "US Dollar", symbol: "$", isEnabled: true, isDefault: false },
  { code: "CZK", name: "Czech Koruna", symbol: "Kč", isEnabled: true, isDefault: false },
];

const rates = [
  { fromCurrency: "EUR", toCurrency: "USD", rate: 1.084, source: ExchangeRateSource.ECB },
  { fromCurrency: "EUR", toCurrency: "CZK", rate: 25.315, source: ExchangeRateSource.ECB },
  { fromCurrency: "USD", toCurrency: "EUR", rate: 0.92251, source: ExchangeRateSource.ECB },
  { fromCurrency: "USD", toCurrency: "CZK", rate: 23.35, source: ExchangeRateSource.ECB },
  { fromCurrency: "CZK", toCurrency: "EUR", rate: 0.0395, source: ExchangeRateSource.ECB },
  { fromCurrency: "CZK", toCurrency: "USD", rate: 0.04283, source: ExchangeRateSource.ECB },
];

export async function seedCurrencies(crmDb: CrmStore) {
  console.log("Seeding currencies...");

  const existing = await crmDb.currency.findFirst({where:{isDefault:true}});
  for (const currency of currencies) {
    await crmDb.currency.upsert({
      where: { code: currency.code },
      update: { name: currency.name, symbol: currency.symbol },
      create: {...currency,isDefault:!existing && currency.isDefault},
    });
  }

  for (const rate of rates) {
    await crmDb.exchangeRate.upsert({
      where: {
        fromCurrency_toCurrency: {
          fromCurrency: rate.fromCurrency,
          toCurrency: rate.toCurrency,
        },
      },
      update: { rate: rate.rate, source: rate.source },
      create: rate,
    });
  }

  await crmDb.crm_SystemSettings.upsert({
    where: { key: "ecb_auto_update" },
    update: {},
    create: { key: "ecb_auto_update", value: "false" },
  });

  await crmDb.crm_SystemSettings.upsert({
    where: { key: "default_currency" },
    update: {},
    create: { key: "default_currency", value: existing?.code ?? "INR" },
  });

  console.log("Currencies seeded.");
}
