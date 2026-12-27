import { Users } from "@/lib/supabase/models";

import { crmDb } from "./supabase/db";
import sendEmail from "./sendmail";

export async function newUserNotify(newUser: Users) {
  const admins = await crmDb.users.findMany({
    where: {
      role: "admin",
    },
  });

  admins.forEach(async (admin) => {
    await sendEmail({
      from: process.env.EMAIL_FROM,
      to: admin.email,
      subject: `New User Registration with PENDING state`,
      text: `New User Registered: ${newUser.name} \n\n Please login to ${process.env.NEXT_PUBLIC_APP_URL}/admin/users and activate them. \n\n Thank you \n\n ${process.env.NEXT_PUBLIC_APP_NAME}`,
    });

    console.log("Email sent to admin");
  });
}
