import { previewLogout } from "@/actions/astrotalk/demo";
import { teamIds } from "@/lib/astrotalk/desks";

export async function leavePreview() {
  await previewLogout();
  for (const key of ["astro-samples", "demo-hiring", ...teamIds.map(id => "work-" + id)]) {
    sessionStorage.removeItem(key);
  }
}
