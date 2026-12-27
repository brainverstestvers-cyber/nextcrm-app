"use client";

import { useState, type ReactNode, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useHydrated } from "@/hooks/use-hydrated";
import { addEmployee, createOperationsCase, setOperationsMembership, updateOperationsCase } from "@/actions/astrotalk/operations";
import { departments, priorities, statuses } from "@/lib/astrotalk/departments";
import type { CaseRecord } from "@/lib/supabase/operations";

const guidance: Record<typeof departments[number]["id"], [string,string]> = {
  support: ["Consultation or recharge ID","Record the channel, reported issue and promised callback."],
  astrologers: ["Astrologer ID","Note the language, screening outcome and next interview or training date."],
  quality: ["Audit or complaint ID","Note the policy category, evidence reference and reviewer decision."],
  finance: ["Transaction or payout ID","Record the amount, ledger discrepancy and approval reference. Closing a case does not transfer money."],
  store: ["Astromall order ID","Record delivery date, issue, evidence reference and pickup or replacement status."],
  sales: ["Lead or recommendation ID","Confirm permission to contact, then record the enquiry and preferred callback time."],
  marketing: ["Campaign ID","Describe the audience, channel, creative request and launch date."],
  product: ["Feedback or issue ID","Describe the affected journey, frequency and expected experience."],
  engineering: ["Incident or issue ID","List the app version, reproduction steps, impact and workaround."],
  data: ["Report ID","Define the metric, date range, segments and decision it will inform."],
  people: ["Requisition or employee ID","Record the role, interview stage and next action. Keep personal documents out of notes."],
  leadership: ["Initiative ID","Name the teams involved, decision needed and delivery risk."],
};

function ActionForm({ action, children, label, onDone, error }: {
  action: (data: FormData) => Promise<void>; children: ReactNode; label:string; onDone?:()=>void; error:string;
}) {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);
  const ready = useHydrated();
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const date = data.get("followUpAt");
    if (date) data.set("followUpAt",new Date(date+"+05:30").toISOString());
    setPending(true);
    setMessage("");
    try {
      await action(data);
      router.refresh();
      if (onDone) onDone();
      else { form.reset(); setMessage("Changes saved."); }
    } catch { setMessage(error); }
    finally { setPending(false); }
  }
  return <form method="post" onSubmit={submit}>
    <fieldset disabled={pending || !ready}>{children}
      <button className="at-primary" type="submit">{pending ? "Saving…" : label}</button>
    </fieldset>
    {message && <p role="status">{message}</p>}
  </form>;
}

const options = departments.map(item=><option key={item.id} value={item.id}>{item.name}</option>);

export function CaseCreateForm({ allowed, initial, onDone }: { allowed:string[]; initial:string; onDone:()=>void }) {
  const available = departments.filter(d=>allowed.includes(d.id));
  const [selected, setSelected] = useState(initial);
  const department = available.find(item=>item.id===selected) ?? available[0];
  if (!department) return <p>Ask an administrator for department access.</p>;
  const [reference,helper] = guidance[department.id];
  return <ActionForm action={createOperationsCase} label="Create case" onDone={onDone} error="Could not create this case. Check your department access and try again.">
    <label>Department<select name="department" value={department.id} onChange={e=>setSelected(e.target.value)}>{available.map(item=><option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
    <label>Workflow<select key={department.id} name="workflow">{department.workflows.map(item=><option key={item}>{item}</option>)}</select></label>
    <label>Title<input name="title" required minLength={5} maxLength={160} /></label>
    <label>{reference}<input key={department.id} name="externalRef" maxLength={120} placeholder="Optional reference" /></label>
    <label>Issue and next action<small>{helper}</small><textarea name="description" required minLength={10} maxLength={4000} rows={4} /></label>
    <label>Priority<select name="priority">{priorities.map((p,i)=><option key={p} value={p}>{p} · {[72,24,4][i]} hours</option>)}</select></label>
    <small>Use IDs for sensitive records. Leave out private consultations and payment credentials.</small>
  </ActionForm>;
}

export function CaseUpdateForm({record,allowed,onDone}: {record: CaseRecord; allowed:string[]; onDone:()=>void}) {
  const [status,setStatus] = useState(record.status);
  const [target,setTarget] = useState(record.department);
  const transfer = target !== record.department;
  const noteRequired = transfer || status==="resolved";
  const follow = record.followUpAt ? new Date(Date.parse(record.followUpAt)+330*60000).toISOString().slice(0,16) : "";
  return <ActionForm action={updateOperationsCase} label={transfer?"Hand off case":"Save changes"} onDone={onDone} error="The case may have changed or been claimed. Refresh before trying again.">
    <input type="hidden" name="id" value={record.id} />
    <input type="hidden" name="version" value={record.version} />
    <label>Status<select name="status" value={status} onChange={e=>setStatus(e.target.value)}>{statuses.map(item=><option key={item} value={item}>{item.replaceAll("_"," ")}</option>)}</select></label>
    <label>Owning department<select name="department" value={target} onChange={e=>setTarget(e.target.value)}>{departments.filter(d=>allowed.includes(d.id)).map(d=><option key={d.id} value={d.id}>{d.name}</option>)}</select></label>
    {transfer ? <small>The receiving team will see this case and its history in their unassigned queue.</small> :
      <label>Owner<select name="assignment"><option value="keep">Keep current owner</option><option value="claim">Assign to me</option><option value="release">Return to team queue</option></select></label>}
    {status!=="resolved" && <label>Next follow-up (IST)<input type="datetime-local" name="followUpAt" defaultValue={follow} /></label>}
    <label>{transfer?"Handoff note":status==="resolved"?"Resolution":"Progress note"}<textarea name="resolution" required={noteRequired} minLength={noteRequired?10:undefined} maxLength={2000} rows={3} placeholder={noteRequired?"Explain the decision or next step (10+ characters)":"Add an update to the case history"} /></label>
  </ActionForm>;
}

export function StaffForms() {
  return <div className="at-columns">
    <article><h2>Add employee</h2><p>Create staff access. The employee can then activate with a verified work email.</p>
    <ActionForm action={addEmployee} label="Add employee" error="Check the email. For existing employees, use Change access.">
      <label>Full name<input name="name" minLength={2} maxLength={80} required /></label>
      <label>Work email<input name="email" type="email" required /></label>
      <label>First department<select name="department">{options}</select></label>
    </ActionForm></article>
    <article><h2>Change access</h2><p>Grant another department or revoke membership. Revoking access releases active assignments.</p>
    <ActionForm action={setOperationsMembership} label="Save access" error="Check that the address belongs to an active employee.">
      <label>Employee email<input name="email" type="email" required /></label>
      <label>Department<select name="department">{options}</select></label>
      <label>Access change<select name="mode"><option value="grant">Grant access</option><option value="revoke">Revoke access</option></select></label>
    </ActionForm></article>
  </div>;
}
