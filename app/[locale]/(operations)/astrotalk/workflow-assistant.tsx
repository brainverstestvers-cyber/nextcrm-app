"use client";

import { useState } from "react";
import { Sparkles } from "lucide-react";
import { teamBrief } from "@/actions/astrotalk/assistant";
import { departmentTools, type Preferences, type Team } from "@/lib/astrotalk/copilot";
import { playbooks } from "@/lib/astrotalk/briefing";
import { desks } from "@/lib/astrotalk/desks";

type Props = {
  team: Team;
  workflow: string;
  stage: number;
  demo: boolean;
  preferences: Preferences;
  append: (text: string) => boolean;
};

export function WorkflowAssistant({team,workflow,stage,demo,preferences,append}: Props) {
  const [mode,select] = useState<"Specialist"|"Draft">("Specialist");
  const [answer,setAnswer] = useState("");
  const [notice,notify] = useState("");
  const [busy,setBusy] = useState(false);
  const tool = departmentTools[team];
  const local = mode==="Draft" ? tool.draft :
    playbooks[team][stage+1]+" "+tool.review;
  const text = answer || local;
  async function generate() {
    setBusy(true);
    notify("");
    try {
      const response = await teamBrief(team,{
        mode,workflow,language:preferences.language,hours:preferences.hours,
      });
      if(response) setAnswer(response);
      else notify("AI is not configured. You can still use the local guide.");
    } catch {
      notify("Could not generate a suggestion. Check your access and try again.");
    } finally { setBusy(false); }
  }

  return <details className="wide workflow-assistant">
    <summary><Sparkles aria-hidden/> AI assistant · {tool.title}</summary>
    <small>{workflow} · {desks[team].stages[stage]}</small>
    <div className="switches">
      {(["Specialist","Draft"] as const).map(option=>
        <button key={option} type="button" disabled={busy} aria-pressed={mode===option}
          onClick={()=>{select(option);setAnswer("");notify("");}}>
          {option==="Draft"?"Message draft":"Next steps"}
        </button>)}
    </div>
    <small>{answer?"AI suggestion":mode==="Draft"?"Local template":"Local guide"}</small>
    <p>{text}</p>
    <div className="actions">
      {!demo&&<button type="button" className="primary" disabled={busy} onClick={generate}>
        <Sparkles/>{busy?"Preparing…":"Generate with AI"}
      </button>}
      <button type="button" disabled={busy} onClick={()=>{
        notify(append(text)?"Added below. Review before saving.":"Already added or too long for this note.");
      }}>Add to note</button>
    </div>
    <small>{demo?"Demo uses local guidance only.":"AI uses department counts and workflow instructions only."} Nothing is sent to the recipient.</small>
    <div role="status">{notice}</div>
  </details>;
}
