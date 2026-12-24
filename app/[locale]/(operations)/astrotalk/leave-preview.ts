import { previewLogout } from "@/actions/astrotalk/demo";
import { teamIds } from "@/lib/astrotalk/desks";

export async function leavePreview() {
  await previewLogout();
  for (const team of teamIds) for (const span of [7,30,90]) sessionStorage.removeItem("sales-goal-"+team+"-"+span);
  for (const key of ["astro-samples", "demo-hiring", ...teamIds.map(id => "work-" + id)]) {
    sessionStorage.removeItem(key);
  }
}
