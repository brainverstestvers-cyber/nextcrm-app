import { createServerClient } from "@supabase/ssr";
import { type NextRequest, type NextResponse } from "next/server";

export async function refreshOperationsSession(request: NextRequest, localize: (request: NextRequest) => NextResponse) {
  let response = localize(request);
  const db = createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(items) {
        items.forEach(({ name, value }) => request.cookies.set(name, value));
        response = localize(request);
        items.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });
  // Validate the user with Supabase; never authorize from unverified cookie data.
  await db.auth.getUser();
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}
