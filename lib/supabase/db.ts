import { pool, storeBase } from "./base";
import { createStore } from "./store";
import { withPluginRules } from "../plugins/write-hooks";
import { withDocumentFileRoutes } from "../documents/file-key";

export const crmDb = createStore(pool, withPluginRules(storeBase), withDocumentFileRoutes);
export type DbClient = typeof crmDb;
