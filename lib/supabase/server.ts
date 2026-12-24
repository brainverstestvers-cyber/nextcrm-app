import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import type { Database } from "./database.types";

export async function createClient() {
  const store = await cookies();
  return createServerClient<Database>(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, {
    cookies: {
      getAll: () => store.getAll(),
      setAll(items) {
        // Server Components cannot set cookies; the proxy refreshes sessions.
        // Server Actions and Route Handlers can persist these cookies.
        try { items.forEach(({ name, value, options }) => store.set(name, value, options)); } catch { /* read-only render */ }
      },
    },
  });
}
