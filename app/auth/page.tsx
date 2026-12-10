"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState, useSyncExternalStore } from "react";
import { supabase } from "@/lib/supabase/client";

interface Account {
  name: string;
  email: string;
}

let accountSnapshotRaw: string | null | undefined;
let accountSnapshot: Account | null = null;

function subscribeToAccount(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener("ptick-account-change", callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener("ptick-account-change", callback);
  };
}

function getAccountSnapshot() {
  const raw = localStorage.getItem("ptick-account");
  if (raw === accountSnapshotRaw) return accountSnapshot;

  accountSnapshotRaw = raw;
  accountSnapshot = raw ? (JSON.parse(raw) as Account) : null;
  return accountSnapshot;
}

function getAccountServerSnapshot() {
  return null;
}

export default function AuthPage() {
  const [mode, setMode] = useState<"signin" | "signup">("signup");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [supabaseAccount, setSupabaseAccount] = useState<Account | null>(null);

  useEffect(() => {
    if (!supabase) return;

    void supabase.auth.getSession().then(({ data }) => {
      const sessionUser = data.session?.user;
      if (sessionUser) {
        setSupabaseAccount({
          name:
            (sessionUser.user_metadata.name as string | undefined) ||
            sessionUser.email?.split("@")[0] ||
            "Learner",
          email: sessionUser.email || "",
        });
      } else {
        setSupabaseAccount(null);
      }
    });

    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      const sessionUser = session?.user;
      setSupabaseAccount(
        sessionUser
          ? {
              name:
                (sessionUser.user_metadata.name as string | undefined) ||
                sessionUser.email?.split("@")[0] ||
                "Learner",
              email: sessionUser.email || "",
            }
          : null,
      );
    });

    return () => data.subscription.unsubscribe();
  }, []);

  const localAccount = useSyncExternalStore(
    subscribeToAccount,
    getAccountSnapshot,
    getAccountServerSnapshot,
  );
  const signedInAccount = supabase ? supabaseAccount : localAccount;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedEmail) {
      setMessage("Enter your email.");
      return;
    }

    if (!password) {
      setMessage("Enter your password.");
      return;
    }

    if (!supabase) {
      setMessage("Supabase is not configured yet. Add the project URL and anon key, then restart the app.");
      return;
    }

    setIsSubmitting(true);

    if (mode === "signup") {
      const normalizedName = name.trim();

      if (!normalizedName) {
        setMessage("Enter your name.");
        return;
      }

      const { error } = await supabase.auth.signUp({
        email: normalizedEmail,
        password,
        options: { data: { name: normalizedName } },
      });

      setIsSubmitting(false);
      setMessage(error ? error.message : "Account created. Check your email if confirmation is enabled.");
      return;
    }

    const { error } = await supabase.auth.signInWithPassword({
      email: normalizedEmail,
      password,
    });

    setIsSubmitting(false);
    setMessage(error ? error.message : "Signed in successfully.");
  }

  async function signOut() {
    if (supabase) await supabase.auth.signOut();
    localStorage.removeItem("ptick-account");
    window.dispatchEvent(new Event("ptick-account-change"));
  }

  return (
    <main className="min-h-screen bg-[#f5f4ef] text-[#20201f] md:grid md:grid-cols-[minmax(280px,38%)_1fr]">
      <section className="hidden flex-col justify-between border-r border-[#24231f]/10 border-t-2 border-t-emerald-400/70 bg-white/35 p-10 md:flex">
        <Link href="/" className="relative inline-flex w-fit items-baseline pb-2 text-2xl font-black">
          pTick<span className="text-[#b9a7ff]">.</span>
          <span className="absolute bottom-[-2px] left-[8px] text-[14px] font-bold leading-none text-[#c9bbff]/65 animate-pulse">✓</span>
        </Link>
        <div>
          <p className="text-xs font-semibold uppercase text-emerald-300">One step forward</p>
          <h2 className="mt-4 max-w-sm text-4xl font-bold leading-tight">
            Make learning part of your routine.
          </h2>
        </div>
          <p className="text-xs text-[#77776f]">Track. Learn. Tick.</p>
      </section>

      <section className="flex min-h-screen items-center px-5 py-8 md:px-12 lg:px-20">
        <div className="w-full max-w-md">
          <Link href="/" className="text-sm text-[#77776f] hover:text-[#20201f] md:hidden">
            ← Dashboard
          </Link>

          {signedInAccount ? (
            <div className="mt-10 md:mt-0">
              <p className="text-xs font-semibold uppercase text-[#b9a7ff]">Signed in</p>
              <h1 className="mt-3 text-4xl font-bold">{signedInAccount.name}</h1>
              <p className="mt-2 text-sm text-[#77776f]">{signedInAccount.email}</p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link href="/community" className="rounded-md bg-[#f0d56d] px-5 py-3 text-sm font-bold text-[#17150c] hover:bg-[#ffe58a]">
                  Open Community
                </Link>
                <button type="button" onClick={signOut} className="rounded-md border border-[#24231f]/15 px-5 py-3 text-sm font-semibold text-[#57574f] hover:border-[#24231f]/30 hover:text-[#20201f]">
                  Sign out
                </button>
              </div>
            </div>
          ) : (
            <>
              <p className="text-xs font-semibold uppercase text-[#b9a7ff]">Your account</p>
              <h1 className="mt-3 animate-[fadeUp_.55s_ease-out_both] text-4xl font-bold">
                {mode === "signup" ? "Create an account" : "Welcome back"}
              </h1>

              <div className="mt-7 flex border-b border-white/10">
                <button type="button" onClick={() => { setMode("signup"); setMessage(""); }} className={`border-b-2 px-4 py-3 text-sm font-semibold ${mode === "signup" ? "border-emerald-500 text-[#20201f]" : "border-transparent text-[#77776f]"}`}>
                  Sign up
                </button>
                <button type="button" onClick={() => { setMode("signin"); setMessage(""); }} className={`border-b-2 px-4 py-3 text-sm font-semibold ${mode === "signin" ? "border-emerald-500 text-[#20201f]" : "border-transparent text-[#77776f]"}`}>
                  Sign in
                </button>
              </div>

              <form onSubmit={submit} className="mt-7 space-y-5">
                {mode === "signup" && (
                  <div>
                    <label htmlFor="name" className="mb-2 block text-xs font-semibold text-[#57574f]">Name</label>
                    <input id="name" value={name} onChange={(event) => setName(event.target.value)} className="w-full rounded-md border border-[#24231f]/15 bg-[#fbfaf7] px-4 py-3.5 text-sm text-[#20201f] outline-none placeholder:text-[#929189] focus:border-emerald-500" placeholder="Your name" />
                  </div>
                )}
                <div>
                  <label htmlFor="email" className="mb-2 block text-xs font-semibold text-[#57574f]">Email</label>
                  <input id="email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} className="w-full rounded-md border border-[#24231f]/15 bg-[#fbfaf7] px-4 py-3.5 text-sm text-[#20201f] outline-none placeholder:text-[#929189] focus:border-emerald-500" placeholder="you@example.com" />
                </div>
                <div>
                  <label htmlFor="password" className="mb-2 block text-xs font-semibold text-[#57574f]">Password</label>
                  <input id="password" type="password" value={password} onChange={(event) => setPassword(event.target.value)} className="w-full rounded-md border border-[#24231f]/15 bg-[#fbfaf7] px-4 py-3.5 text-sm text-[#20201f] outline-none placeholder:text-[#929189] focus:border-emerald-500" placeholder="At least 6 characters" />
                </div>
                {message && <p role="status" className="border-l-2 border-emerald-500 pl-3 text-sm text-[#57574f]">{message}</p>}
                <button type="submit" disabled={isSubmitting} className="w-full rounded-md bg-[#f0d56d] px-5 py-3.5 text-sm font-bold text-[#17150c] transition hover:bg-[#ffe58a] disabled:cursor-not-allowed disabled:opacity-60">
                  {isSubmitting ? "Please wait" : mode === "signup" ? "Create account" : "Sign in"}
                </button>
              </form>
            </>
          )}
        </div>
      </section>
    </main>
  );
}