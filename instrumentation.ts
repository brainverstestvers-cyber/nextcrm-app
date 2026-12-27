export async function register() {
  // Keep the Node-only dependency tree out of the Edge instrumentation build.
  // Supabase-native routes do not require the legacy plugin database.
  if (process.env.NEXT_RUNTIME === "nodejs") {
    if (process.env.SKIP_ENV_VALIDATION === "1" || !process.env.DATABASE_URL) return;
    const { runPluginUpgrades } = await import("@/lib/plugins/upgrade");
  // Not awaited: onUpgrade hooks may take minutes and must not block serving. Replicas are
  // serialized by the advisory lock; until a plugin's upgrade finishes its code is already the new version and only the stored version is old.
    void runPluginUpgrades().catch((e) => console.error("[PLUGIN_UPGRADE]", e));
  }
}
