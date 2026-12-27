import { crmDb } from "@/lib/supabase/db";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { InvoiceSettingsForm } from "./_components/InvoiceSettingsForm";
import { requireRole } from "@/lib/authz";
import { getTranslations } from "next-intl/server";

export default async function InvoiceSettingsPage() {
  await requireRole(["admin"]);
  const t = await getTranslations("InvoicesAdminPage");
  const [settings, currencies, series, taxRates] = await Promise.all([
    crmDb.invoice_Settings.findFirst(),
    crmDb.currency.findMany({
      where: { isEnabled: true },
      orderBy: { code: "asc" },
    }),
    crmDb.invoice_Series.findMany({
      where: { active: true },
      orderBy: { name: "asc" },
    }),
    crmDb.invoice_TaxRates.findMany({
      where: { active: true },
      orderBy: { rate: "desc" },
    }),
  ]);

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>{t("title")}</CardTitle>
        </CardHeader>
        <CardContent>
          <InvoiceSettingsForm
            settings={settings ? JSON.parse(JSON.stringify(settings)) : null}
            currencies={JSON.parse(JSON.stringify(currencies))}
            series={JSON.parse(JSON.stringify(series))}
            taxRates={JSON.parse(JSON.stringify(taxRates))}
          />
        </CardContent>
      </Card>
    </div>
  );
}
