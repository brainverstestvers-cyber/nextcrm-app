"use client";

import {useState} from "react";
import {Check, LayoutGrid, RotateCcw, Sparkles} from "lucide-react";
import {departmentById,priorities} from "@/lib/astrotalk/departments";
import {desks} from "@/lib/astrotalk/desks";
import {
  defaults,departmentTools,filters,horizons,languages,modes,sortOptions,views,
  type DeskSettings,type Preferences,type Team,
} from "@/lib/astrotalk/copilot";

type Scope=keyof DeskSettings;
type Props={
  id:Team; settings:DeskSettings|null; manage:boolean; demo:boolean;
  save:(scope:Scope,value:Preferences|null)=>Promise<void>;
};
export function Customize({id,settings,manage,demo,save}:Props) {
  const [scope,choose]=useState<Scope>("personal");
  const initial=(s:Scope)=>settings?.[s]??settings?.shared??defaults(id);
  const [value,set]=useState(()=>initial(scope));
  const [busy,wait]=useState(false);
  const [message,notify]=useState("");
  const [error,report]=useState("");
  const shared=scope==="shared";
  const d=desks[id];
  function change(update:Partial<Preferences>){
    set({...value,...update});
    notify(""); report("");
  }
  async function commit(reset:boolean){
    if(busy||!settings)return;
    wait(true); report(""); notify("");
    try {
      await save(scope,reset?null:value);
      if(reset)set(shared?defaults(id):settings.shared??defaults(id));
      notify(reset?"Defaults restored.":shared?"Department defaults saved.":"Personal settings saved.");
    } catch {report("Could not save settings. Check your access and try again.")}
    finally {wait(false)}
  }
  return <div className="customize">
    <article>
      <header><div>
        <h2>{d.name}</h2>
        <small>{demo?"Demo changes stay in this browser tab.":"Your personal settings take precedence over department defaults."}</small>
      </div>
      {manage&&<div className="switches">
        {(["personal","shared"] as const).map(s=><button disabled={busy} key={s} aria-pressed={scope===s}
          onClick={()=>{choose(s);set(initial(s));notify("");report("")}}>
          {s==="personal"?"Just me":"Department defaults"}
        </button>)}
      </div>}</header>
      {shared&&<p>Changes apply when team members next open this department. Personal settings stay in place.</p>}
      {!settings&&<p role="alert">Settings storage is unavailable. You can still use the workspace.</p>}
      <form onSubmit={e=>{e.preventDefault();void commit(false)}}>
        <fieldset disabled={busy||!settings}>
          <h3 className="wide"><LayoutGrid/> Workspace</h3>
          <label>Open on<select value={value.view} onChange={e=>change({view:e.target.value as Preferences["view"]})}>
            {Object.entries(views).map(([v,t])=><option key={v} value={v}>{v==="board"?d.title:t}</option>)}
          </select></label>
          <label>Starting filter<select value={value.filter} onChange={e=>change({filter:e.target.value as Preferences["filter"]})}>
            {Object.entries(filters).map(([v,t])=><option key={v} value={v}>{t}</option>)}
          </select></label>
          <label>Board order<select value={value.sort} onChange={e=>change({sort:e.target.value as Preferences["sort"]})}>
            {Object.entries(sortOptions).map(([v,t])=><option key={v} value={v}>{t}</option>)}
          </select></label>
          <label>Due soon window<select value={value.hours} onChange={e=>change({hours:Number(e.target.value)})}>
            {horizons.map(h=><option key={h} value={h}>{h} hours</option>)}
          </select></label>
          <label>Default workflow<select value={value.workflow} onChange={e=>change({workflow:e.target.value})}>
            {departmentById(id)!.workflows.map(w=><option key={w}>{w}</option>)}
          </select></label>
          <label>New record priority<select value={value.priority} onChange={e=>change({priority:e.target.value as Preferences["priority"]})}>
            {priorities.map(p=><option key={p}>{p}</option>)}
          </select></label>
          <div className="checks wide">
            <label><input type="checkbox" checked={value.compact} onChange={e=>change({compact:e.target.checked})}/>Compact cards</label>
            <label><input type="checkbox" checked={value.showAmount} onChange={e=>change({showAmount:e.target.checked})}/>Show {d.amount} on cards</label>
          </div>
          <h3 className="wide"><Sparkles/> AI helper</h3>
          <label>Default tool<select value={value.mode} onChange={e=>change({mode:e.target.value as Preferences["mode"]})}>
            {modes.map(m=><option key={m} value={m}>{m==="Specialist"?departmentTools[id].title:m}</option>)}
          </select></label>
          <label>AI response language<select value={value.language} onChange={e=>change({language:e.target.value as Preferences["language"]})}>
            {languages.map(l=><option key={l}>{l}</option>)}
          </select></label>
          <div className="wide actions">
            <button className="primary" type="submit"><Check/>{busy?"Saving…":shared?"Save department defaults":"Save preferences"}</button>
            <button type="button" disabled={!settings?.[scope]} onClick={()=>void commit(true)}><RotateCcw/>{shared?"Restore original defaults":"Use department defaults"}</button>
          </div>
        </fieldset>
        {message&&<p role="status">{message}</p>}
        {error&&<p role="alert">{error}</p>}
      </form>
    </article>
    <article className="preview">
      <small>BOARD PREVIEW</small>
      <h2>{d.stages[0]}</h2>
      <div className={"work-card"+(value.compact?" compact":"")}>
        <span><small>{d.example[0]}</small><em className={value.priority}>{value.priority}</em></span>
        <b>{d.example[3][0]}</b>
        <small>{value.workflow}</small>
        {value.showAmount&&<small>{d.amount} · {d.example[2].toLocaleString("en-IN")}</small>}
        {!value.compact&&<small>You · 0/3 checks</small>}
      </div>
      <p>New records start with these defaults. Existing records and deadlines stay unchanged.</p>
      <small>ACTIVE SETTINGS</small>
      <h2>{settings?.personal?"Personal":settings?.shared?"Department":"Original"}</h2>
    </article>
  </div>;
}
