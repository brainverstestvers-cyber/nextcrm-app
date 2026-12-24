import { activateOperationsAccount, signInOperations } from "../auth";
import { createClient } from "@/lib/supabase/server";

jest.mock("next/cache", () => ({ revalidatePath: jest.fn() }));
jest.mock("@/lib/supabase/server", () => ({ createClient: jest.fn() }));
const auth = { signInWithPassword: jest.fn(), signOut: jest.fn(), signUp: jest.fn() };
const rpc = jest.fn();
function form(values: Record<string, string>) {
  const data = new FormData();
  Object.entries(values).forEach(([key, value]) => data.set(key, value));
  return data;
}
beforeEach(() => {
  jest.resetAllMocks();
  process.env.NEXT_PUBLIC_APP_URL = "http://localhost:3000";
  (createClient as jest.Mock).mockResolvedValue({ auth, rpc });
  auth.signInWithPassword.mockResolvedValue({ error: null });
  auth.signUp.mockResolvedValue({ error: null });
  auth.signOut.mockResolvedValue({ error: null });
});
test("a Supabase account without active staff context is signed back out", async () => {
  rpc.mockResolvedValue({ data: null, error: null });
  const result = await signInOperations(form({ email: "staff@example.com", password: "test-only-password" }));
  expect(result.error).toContain("active internal employee");
  expect(auth.signOut).toHaveBeenCalled();
});
test("valid employee context permits sign-in", async () => {
  rpc.mockResolvedValue({ data: { id: "employee-id", role: "user" }, error: null });
  expect(await signInOperations(form({ email: "staff@example.com", password: "test-only-password" }))).toEqual({ error: null });
});
test("activation cannot send user-provided administrator metadata or redirect targets", async () => {
  await activateOperationsAccount(form({ email: "staff@example.com", password: "test-only-password", role: "admin", redirect: "https://example.invalid" }));
  expect(auth.signUp).toHaveBeenCalledWith({ email: "staff@example.com", password: "test-only-password", options: { emailRedirectTo: "http://localhost:3000/auth/callback" } });
});
test("invalid activation fields make no remote request", async () => {
  expect((await activateOperationsAccount(form({ email: "staff@example.com", password: "short" }))).error).toBeTruthy();
  expect(createClient).not.toHaveBeenCalled();
});
test("login errors do not disclose whether an employee profile exists", async () => {
  auth.signInWithPassword.mockResolvedValue({ error: { message: "User not found" } });
  const result = await signInOperations(form({ email: "unknown@example.com", password: "test-only-password" }));
  expect(result.error).not.toContain("User not found");
  expect(rpc).not.toHaveBeenCalled();
});
