import type { Book,Command } from "./consultations";

// Synthetic data only. This module never reads a staff identity or a production table.
export function sample():Book{
  const profiles=["Aanya Verma","Rohan Kapoor","Meera Joshi","Kavya Shah","Ishaan Rao","Neha Batra","Dev Patel","Siya Singh"].map((name,i)=>({
    id:crypto.randomUUID(),contactId:crypto.randomUUID(),name,isPrimary:true,relationship:"Self",dob:"199"+i+"-03-15",tob:"08:30",accuracy:"Exact" as const,place:["Mumbai","Jaipur","Delhi","Pune"][i%4],timezone:"Asia/Kolkata",latitude:null,longitude:null,lagna:"Aries",rashi:"Leo",nakshatra:"Magha",dasha:"Venus",doshas:"",nextDashaChangeDate:null
  }));
  const experts=["Anjali Sharma","Aditya Mehta","Riya Anand","Vikram Das"].map((name,i)=>({
    id:crypto.randomUUID(),userId:null,name,specialty:["Vedic astrology","Numerology","Tarot","Vastu"][i],languages:["Hindi, English","English, Punjabi","Hindi, Marathi","Hindi, Bengali"][i],commission:40+i*5,shift:(["Online","Online","Busy","Offline"] as const)[i]
  }));
  const sessions=Array.from({length:16},(_,i)=>{
    const time=new Date();time.setDate(time.getDate()-Math.max(0,i-4));time.setHours(9+i%6,30,0,0);
    return {id:crypto.randomUUID(),profileId:profiles[i%8].id,astrologerId:experts[i%4].id,startsAt:time.toISOString(),mode:["Video","Call","Chat"][i%3],category:["Career","Marriage","Family","Business","Education"][i%5],source:["App","Web","Referral"][i%3],status:i<4?"Scheduled":i===4?"In progress":"Completed",fee:650+150*(i%5),commission:experts[i%4].commission,summary:i>4?"Discussed the client’s priorities and next steps.":"",recommendations:i>4?"Follow up in two weeks.":"",followUpDate:i===5?new Date().toISOString().slice(0,10):null};
  });
  const orders=["Lakshmi puja","Rose quartz bracelet","Rudraksha mala","Navgraha puja"].map((title,i)=>({
    id:crypto.randomUUID(),sessionId:sessions[i+5].id,title,status:["Sankalp pending","In progress","Dispatched","Completed"][i],fee:1250+i*250,cost:480+i*110,sankalp:"",tracking:"",pandit:""
  }));
  return {profiles,experts,sessions,orders};
}

export function simulate(book:Book,c:Command){
  const next=structuredClone(book),id=crypto.randomUUID();
  switch(c.action){
    case "expert":next.experts.push({id,...c.data});break;
    case "shift":next.experts.find(a=>a.id===c.id)!.shift=c.shift;break;
    case "profile":next.profiles.push({...c.data,id,contactId:c.data.contactId||id,isPrimary:!c.data.contactId});break;
    case "primary":{
      const p=next.profiles.find(p=>p.id===c.id)!;
      next.profiles.filter(q=>q.contactId===p.contactId).forEach(q=>q.isPrimary=q.id===c.id);break;
    }
    case "book":next.sessions.unshift({id,...c.data,commission:next.experts.find(a=>a.id===c.data.astrologerId)!.commission,status:"Scheduled",summary:"",recommendations:"",followUpDate:null});break;
    case "session":Object.assign(next.sessions.find(s=>s.id===c.id)!,c);break;
    case "remedy":next.orders.push({id,...c.data,status:"Sankalp pending"});break;
    case "move":Object.assign(next.orders.find(o=>o.id===c.id)!,c);break;
    case "invoice":(c.kind==="remedy"?next.orders:next.sessions).find(s=>s.id===c.id)!.invoiceId=id;break;
  }
  sessionStorage.setItem("astro-samples",JSON.stringify(next));
  return next;
}
