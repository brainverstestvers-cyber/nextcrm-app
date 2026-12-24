import Decimal from "decimal.js";
import catalog from "./catalog.json";

export type Args = Record<string, any>;
type Table = { table:string; fields: Record<string,string[]>; pk:string[]; keys: Record<string,string[]>; links:Record<string,(string|boolean)[]> };
export const tables:Record<string,Table> = catalog;
export const quote=(key:string)=>'"'+key.replaceAll('"','""')+'"';
export const list=(x:any):any[]=>Array.isArray(x)?x:[x];
export const entries=(o:Args={})=>Object.entries(o).filter(([,v])=>v!==undefined);
export function get<T>(map:Record<string,T>,key:string):T {
  if(!Object.hasOwn(map,key)) throw Error("Unknown CRM field "+key);
  return map[key];
}
export function hydrate(model:string,row:Args) {
  const {fields,links}=tables[model];
  for(const [k,v] of entries(row)){
    if(v==null)continue;
    if(links[k])for(const item of list(v))hydrate(String(links[k][0]),item);
    switch(fields[k]?.[1]){
      case "BigInt": row[k]=BigInt(v);break;
      case "Decimal": row[k]=new Decimal(v);break;
      case "DateTime": row[k]=v instanceof Date?v:new Date(/[Z+]|-\d\d:\d\d$/.test(v)?v:v+"Z");break;
    }
  }
  return row;
}

export class Query {
  values:unknown[]=[];
  serial=0;
  bind(value:any,kind?:string) {
    this.values.push(kind==="Json" && value!=null ? JSON.stringify(value) : Decimal.isDecimal(value)?value.toString():value);
    return "$"+this.values.length;
  }
  source(m:string,a:string){return "public."+quote(get(tables,m).table)+" AS "+a}
  col(m:string,a:string,k:string){return (a?a+".":"")+quote(get(tables[m].fields,k)[0])}
  link(m:string,a:string,k:string){
    const [type,local,remote,many]=get(tables[m].links,k);
    const b="j"+(++this.serial), n=String(type);
    return {n,b,many,on:this.col(n,b,String(remote))+"="+this.col(m,a,String(local))};
  }
  predicate(col:string,kind:string,v:any):string {
    const eq=(x:any,negative=false)=>x===null?col+(negative?" IS NOT NULL":" IS NULL"):col+(negative?" <> ":" = ")+this.bind(x,kind);
    if(!v||typeof v!=="object"||Array.isArray(v)||v instanceof Date||Decimal.isDecimal(v))return eq(v);
    if(v.path)col="("+col+" #> "+this.bind(v.path)+"::text[])";
    if(v.mode==="insensitive"&&kind!=="String")throw Error("Invalid case filter");
    const parts=entries(v).map(([op,x])=>{
      switch(op){
        case "mode":case "path":return "TRUE";
        case "equals": return v.mode==="insensitive"&&x!=null?"lower("+col+")=lower("+this.bind(x)+")":eq(x);
        case "not":return x===null?eq(null,true):"NOT ("+this.predicate(col,kind,x)+")";
        case "in":case "notIn": {
          if (!x.length) return op==="in" ? "FALSE" : "TRUE";
          const fold = (sql:string) => v.mode==="insensitive" ? "lower("+sql+")" : sql;
          return fold(col)+(op==="in"?" IN (":" NOT IN (")+x.map((y:any)=>fold(this.bind(y,kind))).join()+")";
        }
        case "lt":case "lte":case "gt":case "gte":return col+({lt:"<",lte:"<=",gt:">",gte:">="}[op])+this.bind(x,kind);
        case "contains":case "startsWith":case "endsWith":return col+(v.mode==="insensitive"?" ILIKE ":" LIKE ")+this.bind((op==="startsWith"?"":"%")+x+(op==="endsWith"?"":"%"));
        case "has":return this.bind(x)+"=ANY("+col+")";
        case "hasEvery":case "hasSome":return col+(op==="hasSome"?" && ":" @> ")+this.bind(x);
        case "isEmpty":return "cardinality("+col+")"+(x?"=0":">0");
        case "array_contains":return col+" @> "+this.bind(x,"Json");
        default:throw Error("Unknown CRM filter "+op);
      }
    });
    return "("+ (parts.join(" AND ")||"TRUE") +")";
  }
  where(m:string,a:string,w:Args={}):string {
    const parts=entries(w).map(([key,v]):string=>{
      if(["AND","OR","NOT"].includes(key)){
        const all=list(v).map(x=>(key==="NOT"?"NOT ":"")+this.where(m,a,x));
        return "("+ (all.join(key==="OR"?" OR ":" AND ")||(key==="OR"?"FALSE":"TRUE"))+")";
      }
      const t=tables[m];
      if(Object.hasOwn(t.keys,key))return this.where(m,a,v);
      if(Object.hasOwn(t.links,key)){
        const {n,b,on}=this.link(m,a,key);
        const tests=v&&Object.keys(v).some(k=>["some","none","every","is","isNot"].includes(k))?v:{is:v};
        return "("+ (entries(tests).map(([op,value])=>{
          const negative=["none","every","isNot"].includes(op)!==(value===null);
          return (negative?"NOT ":"")+"EXISTS (SELECT 1 FROM "+this.source(n,b)+" WHERE "+on+" AND "+(op==="every"?"NOT ":"")+this.where(n,b,value||{})+")";
        }).join(" AND ")||"TRUE")+")";
      }
      return this.predicate(this.col(m,a,key),t.fields[key][1],v);
    });
    return "("+(parts.join(" AND ")||"TRUE")+")";
  }
  order(m:string,a:string,o:any):string{
    return list(o||[]).flatMap(item=>entries(item).map(([k,v])=>{
      if(tables[m].links[k]){
        const {n,b,on}=this.link(m,a,k);
        const [field,dir]=entries(v)[0];
        return "(SELECT "+(field==="_count"?"count(*)":this.col(n,b,field))+" FROM "+this.source(n,b)+" WHERE "+on+" LIMIT 1)"+(dir==="desc"?" DESC":" ASC");
      }
      return this.col(m,a,k)+((v.sort||v)==="desc"?" DESC":" ASC")+(v.nulls?(v.nulls==="first"?" NULLS FIRST":" NULLS LAST"):"");
    })).join();
  }
  projection(m:string,a:string,args:Args):string{
    const t=tables[m],fields=args.select||{...Object.fromEntries(Object.keys(t.fields).filter(k=>!args.omit?.[k]).map(k=>[k,true])),...args.include};
    return entries(fields).filter(([,v])=>v).map(([k,v])=>{
      const alias=" AS "+quote(k);
      if(k==="_count"){
        const counts=entries(v.select||Object.fromEntries(Object.keys(t.links).map(l=>[l,true]))).filter(([,opt])=>opt).map(([l,opt])=>{
          const {n,b,on}=this.link(m,a,l);
          return "(SELECT count(*)::int FROM "+this.source(n,b)+" WHERE "+on+" AND "+this.where(n,b,opt.where)+") AS "+quote(l);
        });
        return "(SELECT row_to_json(c) FROM (SELECT "+counts.join()+") c)"+alias;
      }
      if(Object.hasOwn(t.links,k)){
        const {n,b,on,many}=this.link(m,a,k);
        const sub=this.select(n,b,many?v:{...v,take:1},on);
        return "(SELECT "+(many?"coalesce(json_agg(r),'[]'::json)":"row_to_json(r)")+" FROM ("+sub+") r)"+alias;
      }
      return this.col(m,a,k)+(["Decimal","BigInt"].includes(t.fields[k][1])?"::text":"")+alias;
    }).join();
  }
  select(m:string,a:string,args:Args,on="TRUE"):string {
    let order=this.order(m,a,args.orderBy);
    const from=" FROM "+this.source(m,a)+" WHERE "+on+" AND "+this.where(m,a,args.where);
    const cols=this.projection(m,a,args);
    let offset="";
    if(args.cursor){
      const keys=tables[m].pk.map(k=>this.col(m,a,k));
      order=[order,...keys].filter(Boolean).join();
      offset=" OFFSET ("+this.bind(args.skip||0)+"::bigint + coalesce((SELECT rn FROM (SELECT "+keys.join()+",row_number() OVER (ORDER BY "+order+")-1 rn"+from+") "+a+" WHERE "+this.where(m,a,args.cursor)+"),9223372036854775800))";
    } else if(args.skip)offset=" OFFSET "+this.bind(args.skip);
    const distinct=args.distinct?"DISTINCT ON ("+list(args.distinct).map(k=>this.col(m,a,k)).join()+") ":"";
    return "SELECT "+distinct+cols+from+(order?" ORDER BY "+order:"")+(args.take!=null?" LIMIT "+this.bind(args.take):"")+offset;
  }
}
