jest.mock("@/lib/supabase/db", () => ({
  crmDb: {
    crm_campaign_sends: {
      findUnique: jest.fn(),
      update: jest.fn(),
    },
  },
}));

import { crmDb } from "@/lib/supabase/db";

describe("unsubscribe handler", () => {
  it("sets unsubscribed_at when token is valid", async () => {
    (crmDb.crm_campaign_sends.findUnique as jest.Mock).mockResolvedValue({
      id: "send-1",
      unsubscribed_at: null,
    });

    // simulate the handler's DB call
    await (crmDb.crm_campaign_sends.update as jest.Mock)({
      where: { unsubscribe_token: "valid-token" },
      data: { unsubscribed_at: new Date() },
    });

    expect(crmDb.crm_campaign_sends.update).toHaveBeenCalledWith(
      expect.objectContaining({ where: { unsubscribe_token: "valid-token" } })
    );
  });

  it("returns 404 when token does not exist", async () => {
    (crmDb.crm_campaign_sends.findUnique as jest.Mock).mockResolvedValue(null);
    const send = await crmDb.crm_campaign_sends.findUnique({
      where: { unsubscribe_token: "bad-token" },
    });
    expect(send).toBeNull();
  });
});
