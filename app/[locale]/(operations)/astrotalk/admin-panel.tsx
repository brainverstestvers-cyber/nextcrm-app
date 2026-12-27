"use client";

import { useState, type FormEvent } from "react";
import { ArrowLeft, Check, Search, UserPlus, ShieldCheck } from "lucide-react";
import { manageAccess, type Directory } from "@/actions/astrotalk/access";
import { desks, teamIds } from "@/lib/astrotalk/desks";
import { useHydrated } from "@/hooks/use-hydrated";
import { Brand } from "./brand";
import "./department-picker.css";
import "./admin-panel.css";

export function AdminPanel({ initial, demo = false }: { initial: Directory; demo?: boolean }) {
  const [data, setData] = useState(initial);
  const [query, search] = useState("");
  const [filter, setFilter] = useState("");
  const [selected, select] = useState(initial.employees[0]?.id || "");
  const [teams, setTeams] = useState<Array<keyof typeof desks>>(initial.employees[0]?.departments || []);
  const [message, setMessage] = useState("");
  const [saving, setBusy] = useState(false);
  const hydrated = useHydrated();
  const busy = !hydrated || saving;
  const employee = data.employees.find(e => e.id === selected);
  const visible = data.employees.filter(e =>
    (e.name + " " + e.email).toLowerCase().includes(query.trim().toLowerCase()) &&
    (!filter || (filter === "none" ? !e.departments.length : e.departments.some(id => id === filter))));
  const previous = employee?.departments ?? [];
  const removed = previous.filter(id => !teams.includes(id));
  const added = teams.filter(id => !previous.includes(id));

  function open(id: string) {
    select(id);
    setTeams(data.employees.find(e => e.id === id)?.departments || []);
    setMessage("");
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const email = employee?.email ?? String(form.get("email")).trim().toLowerCase();
    if (removed.length && !window.confirm("Revoke " + removed.map(id => desks[id].name).join(", ") +
      " for " + email + "? Active assignments will return to the team queue.")) return;
    setBusy(true);
    setMessage("");
    try {
      const next = await manageAccess(employee
        ? { op: "save", id: employee.id, departments: teams, expected: previous }
        : { op: "create", name: String(form.get("name")), email, departments: teams });
      const saved = next.employees.find(e => e.email === email);
      setData(next);
      select(saved?.id || "");
      setTeams(saved?.departments ?? []);
      search("");
      setFilter("");
      setMessage(employee ? "Access saved for " + email + "." : "Employee added. They can activate their account with their work email.");
    } catch {
      setMessage("Changes were not saved. Check the employee details and reload to see the latest permissions.");
    } finally {
      setBusy(false);
    }
  }

  return <main className="at at-picker at-admin">
    <header><Brand /><a href="?"><ArrowLeft />Department selection</a></header>
    <section>
      <small>{demo ? "Demo administrator" : "Administrator"}</small>
      <div className="at-row">
        <h1>Admin panel</h1>
        {!demo && <button className="at-primary" disabled={busy} onClick={() => open("")}><UserPlus />Add employee</button>}
      </div>
      <p>{demo ? "Changes apply to sample logins in this browser for one hour. Sign out and use the employee’s demo email to check their access." :
        "Assign one department per employee or manager. Administrators can access all departments."}</p>
      <div className="access-layout">
        <article>
          <h2>Employees ({visible.length})</h2>
          <div className="at-input"><Search /><input disabled={busy} type="search" aria-label="Find employee" placeholder="Search by name or email" value={query} onChange={e => search(e.target.value)} /></div>
          <select aria-label="Filter by department" disabled={busy} value={filter} onChange={e => setFilter(e.target.value)}>
            <option value="">All employees</option><option value="none">No department access</option>
            {teamIds.map(id => <option key={id} value={id}>{desks[id].name}</option>)}
          </select>
          <div className="staff-list">
            {!visible.length && <p>No employees found.</p>}
            {visible.map(e => <button key={e.id} disabled={busy} aria-pressed={selected === e.id} onClick={() => open(e.id)}>
              <strong>{e.name}</strong><small>{e.email}</small>
              <small>{e.departments.length > 1 ? "Access paused · select one department" : e.departments.length ? desks[e.departments[0]].name : "No department"}{!e.active && " · Awaiting activation"}</small>
            </button>)}
          </div>
        </article>
        <article>
          <form onSubmit={save} key={selected}>
            {employee ? <><h2>{employee.name}</h2><p>{employee.email}</p></> : <>
              <h2>Add employee</h2>
              <label>Full name<input disabled={busy} name="name" required minLength={2} maxLength={80} /></label>
              <label>Work email<input disabled={busy} name="email" type="email" required maxLength={254} /></label>
            </>}
            <fieldset disabled={busy}>
              <legend>Assigned department</legend>
              {teams.length>1&&<p role="alert">Access is paused. Choose one of the existing teams or assign a new department.</p>}
              {teamIds.map(id => <label key={id}>
                <input type="radio" name="department" value={id} checked={teams.length===1&&teams[0]===id}
                  onChange={() => setTeams([id])} />
                {desks[id].name}{previous.length>1&&previous.includes(id)?" (previous)":""}
              </label>)}
            </fieldset>
            {removed.length > 0 && <p>Revoking access returns active assignments to the team queue.</p>}
            {!teams.length && <p>{employee ? "This employee will have no department access." : "Choose a department."}</p>}
            <div className="access-buttons">
              <button className="at-primary" disabled={busy || teams.length>1 || (!added.length && !removed.length)}>
                <Check />{saving ? "Saving…" : employee ? "Save access" : "Create employee"}
              </button>
              <button type="button" disabled={busy} onClick={() => open(selected)}>Reset changes</button>
              {employee && <button type="button" disabled={busy} onClick={() => setTeams([])}>Clear all</button>}
            </div>
            {message && <p role="status">{message}</p>}
          </form>
        </article>
      </div>
      {!demo && <article>
        <h2><ShieldCheck /> Recent access changes</h2>
        {!data.events.length && <p>No changes recorded yet.</p>}
        {data.events.map((entry,i) => <p className="access-event" key={i}>
          <strong>{entry.email}</strong> · {entry.action === "grant" ? "Granted" : "Revoked"} {desks[entry.department as keyof typeof desks]?.name ?? entry.department}
          <small>{entry.actor} · {new Date(entry.at).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })} IST</small>
        </p>)}
      </article>}
    </section>
  </main>;
}
