import {attach,staffAction,maxResume} from "@/lib/supabase/hiring";
import {z} from "zod";

export async function POST(request:Request){
 const configured=new URL(process.env.NEXT_PUBLIC_APP_URL!).origin;
 if(request.headers.get("origin")!==configured)return new Response(null,{status:403});
 const length=Number(request.headers.get("content-length"));
 const id=z.string().uuid().safeParse(new URL(request.url).searchParams.get("id"));
 if(!length||length>maxResume||!id.success)return new Response(null,{status:400});
 try{
  const data=await staffAction<{resumeKey:string|null}>("document",{id:id.data});
  if(!data||data.resumeKey)return new Response(null,{status:404});
  await attach(id.data,Buffer.from(await request.arrayBuffer()),true);
  return new Response(null,{status:204});
 }catch{return new Response(null,{status:400})}
}
