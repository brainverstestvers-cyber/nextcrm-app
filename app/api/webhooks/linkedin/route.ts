import {createHmac,timingSafeEqual} from "node:crypto";
import {extractApplication} from "@/lib/astrotalk/recruitment";
import {attach,ingest,intakeClient,maxResume} from "@/lib/supabase/hiring";

export const runtime="nodejs";
function config(req:Request){
 const id=process.env.LINKEDIN_APPLICATION_ID,secret=process.env.LINKEDIN_CLIENT_SECRET;
 const params=new URL(req.url).searchParams;
 if(!id||!secret||(params.has("applicationId")&&params.get("applicationId")!==id))return null;
 return {params,secret};
}
const mac=(secret:string,text:string)=>createHmac("sha256",secret).update(text,"utf8").digest("hex");
export async function GET(req:Request){
 const settings=config(req);
 if(!settings)return new Response(null,{status:503});
 const challengeCode=settings.params.get("challengeCode");
 if(!challengeCode||challengeCode.length>200||!settings.params.has("applicationId"))return new Response(null,{status:400});
 return Response.json({challengeCode,challengeResponse:mac(settings.secret,challengeCode)},{headers:{"Cache-Control":"no-store"}});
}
async function limited(body:ReadableStream<Uint8Array>|null,max:number){
 if(!body)throw Error("No body");
 const reader=body.getReader(),chunks:Uint8Array[]=[];let size=0;
 for(;;){const item=await reader.read();if(item.done)break;
   size+=item.value.length;
   if(size>max){await reader.cancel();throw Error("Too large")}
   chunks.push(item.value)
 }
 return Buffer.concat(chunks);
}
export async function POST(req:Request){
 const settings=config(req);
 if(!settings)return new Response(null,{status:503});
 const signature=Buffer.from(req.headers.get("x-li-signature")||"");
 let raw:string;
 try{raw=(await limited(req.body,1024*1024)).toString("utf8")}catch{return new Response(null,{status:413})}
 const expected=Buffer.from("hmacsha256="+mac(settings.secret,raw));
 if(expected.length!==signature.length||!timingSafeEqual(expected,signature))return new Response(null,{status:401});
 let event;
 try{event=extractApplication(JSON.parse(raw))}catch{return new Response(null,{status:400})}
 const {applicant,code,media}=event;
 try{
   await ingest(code,[applicant]);
   if(media){
     const {data,error}=await intakeClient().from("RecruitingApplicant").select("id,resumeKey").eq("applicationId",applicant.applicationId).maybeSingle();
     if(error)throw error;
     if(data&&!data.resumeKey){
       const url=new URL(media);
       if(url.protocol!=="https:"||url.username||url.password||url.port||!/(^|\.)(licdn\.com|linkedin\.com)$/.test(url.hostname))
        return new Response(null,{status:422});
       const response=await fetch(url,{cache:"no-store",redirect:"error",signal:AbortSignal.timeout(7000)});
       if(!response.ok)throw Error("Media unavailable");
       await attach(data.id,await limited(response.body,maxResume));
     }
   }
   return Response.json({accepted:true});
 }catch{return new Response(null,{status:503,headers:{"Retry-After":"60"}})}
}
