"use client";
import { previewLogin } from "@/actions/astrotalk/demo";


import { Brand } from "./brand";
import { ArrowRight, Eye, EyeOff, LockKeyhole, Mail } from "lucide-react";
import { useState, type FormEvent } from "react";
import { useHydrated } from "@/hooks/use-hydrated";
import { signInOperations, activateOperationsAccount } from "@/actions/astrotalk/auth";

export function OperationsSignIn({verificationError=false}:{verificationError?:boolean}) {
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState(verificationError?"Verification link expired or already used. Try signing in.":"");
  const [activate, setActivate] = useState(false);
  const [show,setShow] = useState(false);
  const ready = useHydrated();
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    setPending(true);
    setMessage("");
    try {
      const result = await (activate ? activateOperationsAccount(fields) : String(fields.get("email")).toLowerCase().endsWith("@astrotalk.test") ? previewLogin(fields) : signInOperations(fields));
      if (result.error) setMessage(result.error);
      else if (activate) setMessage("If your account is eligible, check your email to verify it, then sign in. CRM access requires a pre-provisioned employee profile.");
      else window.location.replace(window.location.pathname);
    } catch { setMessage("Unable to connect. Try again shortly."); }
    finally { setPending(false); }
  }
  return <main className="at at-login">
    <section className="at-sky">
      <Brand/>
      <svg className="at-orbit" viewBox="-250 -250 500 500" aria-hidden>
        <defs>
          <linearGradient id="solar" x2="0.25" y2="1"><stop stopColor="#fff6ae"/><stop offset="1" stopColor="#ffaa16"/></linearGradient>
          <radialGradient id="sunlight"><stop stopColor="#ffbb38" stopOpacity=".55"/><stop offset="1" stopColor="#ffbb38" stopOpacity="0"/></radialGradient>
        </defs>
        <circle r="156" fill="url(#sunlight)"/>
        {Array.from({length:110},(_,i)=>
          <circle key={i} cx={(i*113)%490-245} cy={(i*i*3+37*i)%487-243}
            r={i%3===0?1.25:.7} fill="#fff3ce" opacity={.18+(i%5)*.1}/>)}
        <g stroke="#ffe599" strokeWidth=".8" opacity=".5" fill="none">
          <path d="M-230 -146l44 7 26 -29 42 2 18 -42 28 20"/>
          <path d="M115 203l13 -39 42 9 38 -32 13 -46"/>
          {Array.from({length:12},(_,i)=><path key={i} transform={"rotate("+i*30+")"} d="M0 -195V-235"/>)}
        </g>
        {Array.from({length:12},(_,i)=>
          <text key={i} transform={"rotate("+(15+i*30)+")"} y="-207" textAnchor="middle"
            fill="#ffe7aa" fontSize="21" fontFamily="Segoe UI Symbol, sans-serif">{String.fromCodePoint(0x2648+i)+"\ufe0e"}</text>)}
        {[103,136,184,195,235].map(r=><circle key={r} r={r} stroke="#ffdb75" strokeOpacity=".38" fill="none" strokeDasharray={r===195?"1 7":undefined}/>)}
        {Array.from({length:72},(_,i)=><path key={i} transform={"rotate("+i*5+")"} d={"M0 -76 V-"+(i%6===0?123:i%2?85:97)} stroke="#ffdc71" strokeWidth="1.5"/>)}
        <circle r="66" fill="url(#solar)"/>
        <g transform="rotate(-29)"><ellipse rx="237" ry="43" fill="none" stroke="#ffe798" strokeOpacity=".85"/><circle cx="218" cy="17" r="9" fill="#ffda58"/></g>
        {[[90,-159],[-105,154],[-184,-70],[158,109],[19,-175],[-160,-168],[170,173]].map(([x,y])=><path key={x} transform={"translate("+x+" "+y+")"} d="M0 -15 Q1 0 12 0 Q1 1 0 15 Q-1 1 -12 0 Q-1 0 0 -15" fill="#ffe48b"/>)}
      </svg>
      <div className="at-sky-label">Employee workspace</div>
    </section>
    <section className="at-login-body">
      <Brand/>
      <h1>{activate?"Activate your account":"Welcome back"}</h1>
      <p>{activate?"Use your registered work email and choose a password of at least 12 characters.":"Sign in to your Astrotalk workspace."}</p>
      <form method="post" onSubmit={submit}><fieldset disabled={pending || !ready}>
        <label htmlFor="at-email">Work email</label>
        <div className="at-input"><Mail/><input id="at-email" type="email" placeholder="you@astrotalk.com" name="email" autoComplete="username" required /></div>
        <label htmlFor="at-password">Password</label>
        <div className="at-input"><LockKeyhole/><input id="at-password" key={String(activate)} placeholder={activate?"Create a password":"Enter your password"} type={show?"text":"password"} name="password" autoComplete={activate?"new-password":"current-password"} required minLength={activate?12:undefined} maxLength={256} />
        <button type="button" aria-label={show?"Hide password":"Show password"} onClick={()=>setShow(!show)}>{show?<EyeOff/>:<Eye/>}</button></div>
        <button className="at-primary">{pending?"Please wait…":activate?"Activate account":"Sign in"}<ArrowRight/></button>
      </fieldset>{message&&<p role="status">{message}</p>}</form>
      <button type="button" disabled={pending||!ready} className="at-toggle" onClick={()=>{setActivate(!activate);setShow(false);setMessage("");}}>{activate?"Back to sign in":"First time? Activate your employee account"}</button>
    </section>
  </main>;
}
