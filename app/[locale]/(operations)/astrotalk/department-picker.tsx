"use client";
import { useHydrated } from "@/hooks/use-hydrated";

import { useState } from "react";
import {
  ArrowUpRight, BadgeCheck, ChartColumn, Code2, Headphones, Inbox, LogOut,
  Megaphone, Orbit, PanelsTopLeft, ShoppingBag, Telescope, TrendingUp,
  Users, UserRoundCheck, Wallet, Waypoints,
} from "lucide-react";
import { signOutOperations } from "@/actions/astrotalk/auth";
import { desks, teamIds } from "@/lib/astrotalk/desks";
import { Brand } from "./brand";
import { leavePreview } from "./leave-preview";
import "./department-picker.css";

const icons = {
  people: Users, support: Headphones, astrologers: Orbit, quality: BadgeCheck,
  finance: Wallet, store: ShoppingBag, sales: TrendingUp, marketing: Megaphone,
  product: PanelsTopLeft, engineering: Code2, data: ChartColumn, leadership: Waypoints,
};

type Props = {
  allowed: string[];
  email: string;
  admin?: boolean;
  demo?: boolean;
  studio?: boolean;
};

export function DepartmentPicker({ allowed, email, admin, demo, studio }: Props) {
  const hydrated = useHydrated();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState(false);
  const teams = teamIds.filter(id => allowed.includes(id));
  async function logout() {
    setPending(true);
    try {
      if (demo) await leavePreview();
      else await signOutOperations();
      window.location.replace(window.location.pathname);
    } catch {
      setPending(false);
      setError(true);
    }
  }

  return <main className="at at-picker">
    <header>
      <Brand />
      <span>{email}</span>
      <button onClick={logout} disabled={pending || !hydrated}><LogOut aria-hidden /> Sign out</button>
    </header>
    <section>
      {error && <p role="alert">Sign out failed. Please try again.</p>}
      <small>{demo ? "Demo workspace" : admin ? "Administrator" : "Employee workspace"}</small>
      <h1>{teams.length ? "Choose your department" : "Department assignment needed"}</h1>
      <p>{teams.length ? "Select a team to open its workspace." : "Ask your administrator to assign exactly one department to your account."}</p>
      <nav aria-label="Your departments">
        {teams.map(id => {
          const Icon = icons[id];
          const team = desks[id];
          return <a key={id} data-team={id} href={"?department=" + id}>
            <span><Icon aria-hidden /></span>
            <ArrowUpRight aria-hidden />
            <h2>{id === "people" ? "Human resources (HR)" : team.name}</h2>
            <p>{team.title} · {id === "people" ? "Recruitment" : team.category}</p>
          </a>;
        })}
      </nav>
      {(admin || studio) && <footer>
        {(admin || (demo && studio)) && <a className="admin-link" href="?view=admin"><UserRoundCheck aria-hidden /> Admin panel</a>}
        {studio && <a href="?view=studio"><Telescope aria-hidden /> Consultation desk</a>}
        {admin && <a href="?view=active"><Inbox aria-hidden /> All cases</a>}
      </footer>}
    </section>
  </main>;
}
