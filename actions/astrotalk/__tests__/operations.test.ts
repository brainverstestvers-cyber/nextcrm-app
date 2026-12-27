import { createOperationsCase, updateOperationsCase, setOperationsMembership } from "../operations";
import { createClient } from "@/lib/supabase/server";

jest.mock("next/cache", () => ({ revalidatePath: jest.fn() }));
jest.mock("@/lib/supabase/server", () => ({ createClient: jest.fn() }));
const rpc = jest.fn();
function form(values: Record<string, string>) {
  const result = new FormData();
  Object.entries(values).forEach(([key, value]) => result.set(key, value));
  return result;
}
const intake = { title: "Recharge not credited", description: "Review the external payment reference", department: "support", workflow: "Wallet or recharge issue", priority: "high", externalRef: "pay-test" };
beforeEach(() => {
  jest.resetAllMocks();
  (createClient as jest.Mock).mockResolvedValue({ rpc });
  rpc.mockResolvedValue({ data: null, error: null });
});

test("intake uses a single atomic Supabase RPC", async () => {
  await createOperationsCase(form(intake));
  expect(rpc).toHaveBeenCalledWith("crm_create_case", { payload: intake });
});
test("does not report success when database authorization rejects intake", async () => {
  rpc.mockResolvedValue({ error: { code: "42501" } });
  await expect(createOperationsCase(form(intake))).rejects.toThrow("Case could not be created");
});
test("does not submit incomplete intake", async () => {
  await expect(createOperationsCase(form({ ...intake, description: "" }))).rejects.toThrow();
  expect(rpc).not.toHaveBeenCalled();
});
test("submits the version needed for concurrency control", async () => {
  const update = { id: "22222222-2222-4222-8222-222222222222", version: "3", status: "in_progress", department: "support", resolution: "Reviewing payment reference" };
  await updateOperationsCase(form(update));
  expect(rpc).toHaveBeenCalledWith("crm_update_case", { payload: { ...update, version: 3 } });
});
test("blocks closure without a resolution before making a request", async () => {
  await expect(updateOperationsCase(form({ id: "22222222-2222-4222-8222-222222222222", version: "0", status: "resolved", department: "support", resolution: "" }))).rejects.toThrow("resolution");
  expect(rpc).not.toHaveBeenCalled();
});
test("propagates denied membership changes as a user-facing failure", async () => {
  rpc.mockResolvedValue({ error: { code: "42501" } });
  await expect(setOperationsMembership(form({ email: "staff@example.com", department: "finance", mode: "grant" }))).rejects.toThrow("Administrator");
});
