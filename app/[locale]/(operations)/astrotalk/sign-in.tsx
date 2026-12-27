"use client";

import { useState, type FormEvent } from "react";
import Image from "next/image";
import { ArrowRight, Eye, EyeOff, LoaderCircle, LockKeyhole, Mail, ShieldCheck } from "lucide-react";
import { signInOperations, activateOperationsAccount } from "@/actions/astrotalk/auth";
import { previewLogin } from "@/actions/astrotalk/demo";
import { useHydrated } from "@/hooks/use-hydrated";
import { Brand } from "./brand";
import "./sign-in.css";

export function OperationsSignIn({ verificationError = false }: { verificationError?: boolean }) {
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState(
    verificationError ? "Verification link expired or already used. Try signing in." : ""
  );
  const [activate, setActivate] = useState(false);
  const [show, setShow] = useState(false);
  const ready = useHydrated();

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    setPending(true);
    setMessage("");
    try {
      const demo = String(fields.get("email")).toLowerCase().endsWith("@astrotalk.test");
      const result = await (activate
        ? activateOperationsAccount(fields)
        : demo ? previewLogin(fields) : signInOperations(fields));
      if (result.error) setMessage(result.error);
      else if (activate) setMessage("If your account is eligible, check your email to verify it, then sign in. CRM access requires a pre-provisioned employee profile.");
      else window.location.replace(window.location.pathname);
    } catch {
      setMessage("Unable to connect. Try again shortly.");
    } finally {
      setPending(false);
    }
  }

  function switchMode() {
    setActivate(!activate);
    setShow(false);
    setMessage("");
  }

  return (
    <main className="at at-login">
      <div className="at-sky">
        <Image src="/astrotalk-night-sky.webp" alt="" fill unoptimized preload />
        <Brand />
      </div>
      <section className="at-login-panel" aria-labelledby="at-heading">
        <div className="at-login-body">
          <h1 id="at-heading">
            {activate ? "Activate your account" : "Welcome back"}
            {!activate && (
              <svg className="at-stars" viewBox="0 0 44 42" aria-hidden="true">
                <path d="M16 8C18 20 20 23 31 25C20 27 18 30 16 42C14 30 12 27 1 25C12 23 14 20 16 8Z" />
                <path d="M33 0C34 7 36 9 43 10C36 11 34 13 33 20C32 13 30 11 23 10C30 9 32 7 33 0Z" />
              </svg>
            )}
          </h1>
          <p id="at-instructions">
            {activate
              ? "Use your registered work email and choose a password of at least 12 characters."
              : "Sign in to your Astrotalk workspace."}
          </p>
          <form method="post" onSubmit={submit} aria-describedby="at-instructions">
            <fieldset disabled={pending || !ready}>
              <label htmlFor="at-email">Work email</label>
              <div className="at-input">
                <Mail aria-hidden="true" />
                <input id="at-email" type="email" placeholder="you@astrotalk.com"
                  name="email" autoComplete="username" required />
              </div>
              <label htmlFor="at-password">Password</label>
              <div className="at-input">
                <LockKeyhole aria-hidden="true" />
                <input id="at-password" key={String(activate)} name="password"
                  placeholder={activate ? "Create a password" : "Enter your password"}
                  type={show ? "text" : "password"}
                  autoComplete={activate ? "new-password" : "current-password"}
                  required minLength={activate ? 12 : undefined} maxLength={256} />
                <button type="button" aria-label={show ? "Hide password" : "Show password"}
                  aria-controls="at-password" onClick={() => setShow(!show)}>
                  {show ? <EyeOff /> : <Eye />}
                </button>
              </div>
              <button type="submit" className="at-primary">
                {pending ? "Please wait…" : activate ? "Activate account" : "Sign in"}
                {pending ? <LoaderCircle className="at-pending" /> : <ArrowRight />}
              </button>
            </fieldset>
            {message && <p role="status">{message}</p>}
          </form>
          <button type="button" disabled={pending || !ready} className="at-toggle" onClick={switchMode}>
            {activate ? <span>Back to sign in</span> : <>First time? <span>Activate your employee account</span></>}
          </button>
        </div>
        <small className="at-access"><ShieldCheck aria-hidden="true" /> Astrotalk employees only</small>
      </section>
    </main>
  );
}
