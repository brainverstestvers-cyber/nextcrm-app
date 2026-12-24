import { Inngest } from "inngest";

export const inngest = new Inngest({
  id: process.env.INNGEST_ID || "astrotalk-crm",
  name: process.env.INNGEST_APP_NAME || "Astrotalk CRM",
  eventKey: process.env.INNGEST_EVENT_KEY,
  signingKey: process.env.INNGEST_SIGNING_KEY,
});
