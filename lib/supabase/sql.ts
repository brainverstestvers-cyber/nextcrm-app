import DecimalJS from "decimal.js";
import type { Rows } from "./models";

// Only template literals supply SQL syntax. All user values become pg parameters.
class Fragment {
  constructor(readonly strings: readonly string[], readonly values: unknown[]) {}
  get text() { return this.strings.map((s,i)=>i ? "$"+i+s : s).join(""); }
  get sql() { return this.strings.join("?"); }
}
export namespace SQL {
  export type Sql = Fragment;
  export function sql(strings: TemplateStringsArray,...args: unknown[]) {
    const parts = [strings[0]], values: unknown[] = [];
    args.forEach((v,i)=>{
      if(v instanceof Fragment) {
        parts[parts.length-1]+=v.strings[0];
        values.push(...v.values);
        parts.push(...v.strings.slice(1));
      } else {
        values.push(v);
        parts.push("");
      }
      parts[parts.length-1]+=strings[i+1];
    });
    return new Fragment(parts,values);
  }
  export const empty = sql``;
  export const DbNull = null;
  export const Decimal = DecimalJS;
  export type Decimal = DecimalJS;
  export type JsonValue = string | number | boolean | null | JsonValue[] | { [k:string]: JsonValue | undefined };
  export type InputJsonValue = JsonValue;
  export type ModelName = keyof Rows;
  export type Filter = Record<string,unknown>;
  export type crm_PriceListRulesCreateManyInput = { [K in keyof Rows["crm_PriceListRules"]]?: Rows["crm_PriceListRules"][K] | (DecimalJS extends Rows["crm_PriceListRules"][K] ? string | number : never) };
}
