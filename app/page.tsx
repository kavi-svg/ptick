
"use client";

import Link from "next/link";
import { useEffect, useSyncExternalStore } from "react";

const sections = [
  { title: "Explore", description: "Find practical videos for your next skill.", code: "01", href: "/explore", accent: "text-emerald-300", line: "border-emerald-400" },
  { title: "Community", description: "Ask questions and learn alongside others.", code: "02", href: "/community", accent: "text-rose-300", line: "border-rose-400" },
  { title: "Career", description: "Discover roles that match your interests.", code: "03", href: "/career", accent: "text-amber-300", line: "border-amber-400" },
  { title: "Zodiac Match", description: "Discover a playful learning style and a study rhythm.", code: "04", href: "/zodiac", accent: "text-violet-600", line: "border-violet-400" },
  { title: "Mock Test", description: "Check your knowledge with a short practice test.", code: "05", href: "/mock-test", accent: "text-amber-700", line: "border-amber-400" },
  { title: "Profile", description: "Keep your learning identity in one place.", code: "06", href: "/profile", accent: "text-sky-600", line: "border-sky-400" },
];

const navItems = [
  { label: "Dashboard", href: "/" },
  { label: "Explore", href: "/explore" },
  { label: "Community", href: "/community" },
  { label: "Career", href: "/career" },
  { label: "Zodiac", href: "/zodiac" },
  { label: "Mock Test", href: "/mock-test" },
  { label: "Profile", href: "/profile" },
];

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

let avatarSnapshotRaw: string | null | undefined;
let avatarSnapshot = "";

function subscribeToAvatar(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener("ptick-avatar-change", callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener("ptick-avatar-change", callback);
  };
}

function getAvatarSnapshot() {
  const raw = localStorage.getItem("ptick-avatar");
  if (raw === avatarSnapshotRaw) return avatarSnapshot;

  avatarSnapshotRaw = raw;
  avatarSnapshot = raw || "";
  return avatarSnapshot;
}

function getAvatarServerSnapshot() {
  return "";
}

interface LearningSession {
  id: string;
  title: string;
}

let sessionsSnapshotRaw: string | null | undefined;
let sessionsSnapshot: LearningSession[] = [];

function subscribeToSessions(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener("ptick-session-change", callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener("ptick-session-change", callback);
  };
}

function getSessionsSnapshot() {
  const raw = localStorage.getItem("ptick-learning-sessions");
  if (raw === sessionsSnapshotRaw) return sessionsSnapshot;

  sessionsSnapshotRaw = raw;
  sessionsSnapshot = raw ? (JSON.parse(raw) as LearningSession[]) : [];
  return sessionsSnapshot;
}

function getSessionsServerSnapshot() {
  return [] as LearningSession[];
}

type ThemeMode = "light" | "dark" | "system";

let themeSnapshotRaw: string | null | undefined;
let themeSnapshot: ThemeMode = "light";

function subscribeToTheme(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener("ptick-theme-change", callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener("ptick-theme-change", callback);
  };
}

function getThemeSnapshot() {
  const raw = localStorage.getItem("ptick-theme");
  if (raw === themeSnapshotRaw) return themeSnapshot;

  themeSnapshotRaw = raw;
  themeSnapshot = raw === "dark" || raw === "light" || raw === "system" ? raw : "light";
  return themeSnapshot;
}

function getThemeServerSnapshot() {
  return "light" as ThemeMode;
}

export default function Home() {
  const themeMode = useSyncExternalStore(
    subscribeToTheme,
    getThemeSnapshot,
    getThemeServerSnapshot,
  );

  useEffect(() => {
    const resolvedTheme =
      themeMode === "system"
        ? window.matchMedia("(prefers-color-scheme: dark)").matches
          ? "dark"
          : "light"
        : themeMode;

    document.documentElement.dataset.theme = resolvedTheme;
    localStorage.setItem("ptick-theme", themeMode);
  }, [themeMode]);

  function setTheme(mode: ThemeMode) {
    localStorage.setItem("ptick-theme", mode);
    window.dispatchEvent(new Event("ptick-theme-change"));
  }

  const account = useSyncExternalStore(
    subscribeToAccount,
    getAccountSnapshot,
    getAccountServerSnapshot,
  );
  const learningSessions = useSyncExternalStore(
    subscribeToSessions,
    getSessionsSnapshot,
    getSessionsServerSnapshot,
  );
  const avatar = useSyncExternalStore(
    subscribeToAvatar,
    getAvatarSnapshot,
    getAvatarServerSnapshot,
  );

  function signOut() {
    localStorage.removeItem("ptick-account");
    window.dispatchEvent(new Event("ptick-account-change"));
  }

  return (
    <main className="min-h-screen bg-[#f5f4ef] text-[#20201f] md:flex">
      <aside className="border-b border-[#24231f]/10 bg-[#fbfaf6] px-5 py-5 md:min-h-screen md:w-60 md:border-b-0 md:border-r md:px-6 md:py-7">
        <Link href="/" className="relative inline-flex w-fit items-baseline pb-2 text-2xl font-black">
          pTick<span className="text-[#b9a7ff]">.</span>
          <span className="absolute bottom-[-2px] left-[8px] text-[14px] font-bold leading-none text-[#c9bbff]/65 animate-pulse">✓</span>
        </Link>
        <p className="mt-1 text-xs font-medium text-[#77776f]">be progressive</p>

        <nav className="mt-6 flex gap-1 overflow-x-auto md:mt-10 md:flex-col md:overflow-visible">
          {navItems.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              className={`shrink-0 border-l-2 px-3 py-2.5 text-sm transition ${
                item.label === "Dashboard"
                  ? "border-[#6756a8] bg-[#6756a8]/8 text-[#2d2940]"
                  : "border-transparent text-[#77776f] hover:border-[#24231f]/15 hover:text-[#20201f]"
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="mt-10 hidden border-t border-[#24231f]/10 pt-5 md:block">
          <p className="text-[11px] uppercase text-[#929189]">Current focus</p>
          <p className="mt-2 text-sm leading-5 text-[#57574f]">Build consistency,<br />one session at a time.</p>
        </div>
      </aside>

      <section className="flex-1 px-5 py-7 md:px-10 md:py-9 xl:px-14">
        <header className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase text-[#6756a8]">Your learning space</p>
            <h1 className="mt-2 animate-[fadeUp_.55s_ease-out_both] text-3xl font-bold tracking-normal md:text-4xl">Welcome back</h1>
          </div>
          {account ? (
            <details className="relative">
              <summary className="flex cursor-pointer list-none items-center gap-2 rounded-md border border-[#24231f]/15 px-2 py-1.5 text-sm font-semibold text-[#57574f] transition hover:border-[#24231f]/30 hover:text-[#20201f]">
                {avatar ? (
                  <img
                    src={avatar}
                    alt=""
                    className="h-8 w-8 rounded-md object-cover"
                  />
                ) : (
                  <span className="flex h-8 w-8 items-center justify-center rounded-md bg-sky-400 text-sm font-black text-[#11191c]">
                    {account.name.charAt(0).toUpperCase()}
                  </span>
                )}
                <span className="hidden max-w-28 truncate sm:inline">{account.name}</span>
                <span className="text-[#929189]">⌄</span>
              </summary>
              <div className="absolute right-0 z-20 mt-2 w-52 rounded-md border border-[#24231f]/10 bg-[#fffdf8] p-2 shadow-xl shadow-[#4c493f]/10">
                <p className="truncate px-3 py-2 text-xs text-[#77776f]">{account.email}</p>
                <Link href="/profile" className="block rounded-md px-3 py-2 text-sm text-[#57574f] hover:bg-[#24231f]/5 hover:text-[#20201f]">
                  Profile
                </Link>
                <div className="mt-1 border-t border-[#24231f]/10 px-2 py-2">
                  <p className="px-1 pb-2 text-xs font-semibold uppercase text-[#929189]">Appearance</p>
                  <div className="grid grid-cols-3 gap-1">
                    {(["light", "dark", "system"] as ThemeMode[]).map((mode) => (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => setTheme(mode)}
                        className={`rounded-md px-2 py-1.5 text-xs font-semibold capitalize ${
                          themeMode === mode
                            ? "bg-[#6756a8] text-white"
                            : "bg-[#24231f]/5 text-[#77776f] hover:text-[#20201f]"
                        }`}
                      >
                        {mode}
                      </button>
                    ))}
                  </div>
                </div>
                <button type="button" onClick={signOut} className="mt-1 w-full rounded-md border-t border-[#24231f]/10 px-3 py-2 text-left text-sm text-rose-700 hover:bg-rose-400/10">
                  Sign out
                </button>
              </div>
            </details>
          ) : (
            <div className="flex items-center gap-2">
              <details className="relative">
                <summary className="cursor-pointer list-none rounded-md border border-[#24231f]/15 px-3 py-2 text-sm font-semibold text-[#57574f]">Appearance</summary>
                <div className="absolute right-0 z-20 mt-2 w-44 rounded-md border border-[#24231f]/10 bg-[#fffdf8] p-2 shadow-xl shadow-[#4c493f]/10">
                  <div className="grid grid-cols-3 gap-1">
                    {(["light", "dark", "system"] as ThemeMode[]).map((mode) => (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => setTheme(mode)}
                        className={`rounded-md px-2 py-1.5 text-xs font-semibold capitalize ${
                          themeMode === mode
                            ? "bg-[#6756a8] text-white"
                            : "bg-[#24231f]/5 text-[#77776f]"
                        }`}
                      >
                        {mode}
                      </button>
                    ))}
                  </div>
                </div>
              </details>
              <Link
                href="/auth"
                className="rounded-md border border-[#24231f]/15 px-4 py-2 text-sm font-semibold text-[#57574f] transition hover:border-[#24231f]/30 hover:text-[#20201f]"
              >
                Sign in
              </Link>
            </div>
          )}
        </header>

        <div className="mt-7 flex gap-4 overflow-x-auto pb-1 md:mt-8" aria-label="Learning spaces">
          {[
            { label: "Your week", mark: String(learningSessions.length), colors: "bg-emerald-100 text-emerald-700", href: "/profile" },
            { label: "Explore", mark: "▶", colors: "bg-amber-100 text-amber-700", href: "/explore" },
            { label: "Community", mark: "◉", colors: "bg-rose-100 text-rose-700", href: "/community" },
            { label: "Zodiac", mark: "♎", colors: "bg-violet-100 text-violet-700", href: "/zodiac" },
            { label: "Career", mark: "↗", colors: "bg-sky-100 text-sky-700", href: "/career" },
          ].map(({ label, mark, colors, href }) => (
            <Link
              key={label}
              href={href}
              aria-label={label === "Your week" ? `${mark} learning sessions this week` : `Go to ${label}`}
              className="group shrink-0 rounded-md text-center focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#6756a8]"
            >
              <div className={`mx-auto flex h-14 w-14 items-center justify-center rounded-full border-2 border-white shadow-md ring-2 ring-[#6756a8]/20 transition group-hover:scale-105 group-focus-visible:ring-4 ${colors}`}>
                <span aria-hidden="true" className="text-lg font-black">{mark}</span>
              </div>
              <p className="mt-2 w-16 truncate text-[11px] font-semibold text-[#686860]">{label}</p>
            </Link>
          ))}
        </div>

        <div className="mt-8 grid gap-px overflow-hidden rounded-lg border border-[#24231f]/10 bg-[#24231f]/10 md:grid-cols-[1fr_260px]">
          <div className="animate-[fadeUp_.65s_ease-out_.08s_both] border-t-2 border-t-[#e5ae43] bg-[#fffdf7] px-6 py-8 md:px-9 md:py-10">
            <p className="text-xs font-semibold uppercase text-[#9a6818]">Today&apos;s intention</p>
            <h2 className="mt-4 max-w-xl text-3xl font-bold leading-tight md:text-5xl">
              Learn what you love.<br />Build what you dream.
            </h2>
            <p className="mt-5 max-w-lg text-sm leading-6 text-[#686860]">
              A practical place to explore skills, save useful ideas, and move from watching to doing.
            </p>
            <Link
              href="/explore"
              className="mt-7 inline-flex rounded-md bg-[#20201f] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#3a3934]"
            >
              Explore videos
            </Link>
          </div>
          <div className="flex flex-col justify-between border-t-2 border-t-emerald-500/80 bg-[#edf5ee] px-6 py-7">
            <div>
              <p className="text-xs uppercase text-[#4b7560]">This week</p>
              <p className="mt-3 text-5xl font-bold text-[#315945]">{learningSessions.length}</p>
              <p className="mt-1 text-sm text-[#6d746d]">learning sessions</p>
            </div>
            <div className="mt-10 border-t border-white/8 pt-5">
              <p className="text-sm font-semibold">Ready for a small win?</p>
              <p className="mt-1 text-xs leading-5 text-[#686860]">Start with one 20-minute lesson.</p>
            </div>
          </div>
        </div>

        <section className="mt-10">
          <div className="flex items-end justify-between border-b border-white/8 pb-4">
            <div>
              <p className="text-xs font-semibold uppercase text-[#929189]">Workspace</p>
              <h2 className="mt-2 text-xl font-bold">Your space</h2>
            </div>
          </div>

          <div className="grid sm:grid-cols-2">
            {sections.map((section) => (
              <Link
                key={section.title}
                href={section.href}
                className={`group flex min-h-36 items-start justify-between border-b border-white/8 border-l-2 ${section.line} py-6 pl-5 pr-4 transition sm:odd:border-r sm:odd:pr-8 sm:odd:pl-5 sm:even:pl-8`}
              >
                <div>
                  <p className="text-xs font-mono text-[#929189]">{section.code}</p>
                  <h3 className={`mt-5 text-lg font-bold ${section.accent} group-hover:brightness-125`}>{section.title}</h3>
                  <p className="mt-2 max-w-xs text-sm leading-6 text-[#686860]">{section.description}</p>
                </div>
                <span className={`mt-1 text-xl text-[#929189] transition group-hover:translate-x-1 ${section.accent}`}>→</span>
              </Link>
            ))}
          </div>
        </section>

        <footer className="mb-20 mt-12 border-t border-[#24231f]/10 pt-5 text-xs text-[#929189] md:mb-0">
          be progressive © 2026 pTick
        </footer>
      </section>

      <nav className="fixed inset-x-0 bottom-0 z-30 flex justify-around border-t border-[#24231f]/10 bg-[#fffdf8]/95 px-2 py-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))] shadow-[0_-8px_30px_rgba(71,68,56,0.08)] backdrop-blur md:hidden" aria-label="Mobile navigation">
        {[
          ["Home", "/", "⌂"],
          ["Explore", "/explore", "▶"],
          ["Community", "/community", "◉"],
          ["Zodiac", "/zodiac", "♎"],
          ["Mock Test", "/mock-test", "✓"],
          ["Profile", "/profile", "○"],
        ].map(([label, href, icon]) => (
          <Link key={label} href={href} className="flex min-w-14 flex-col items-center gap-1 rounded-md px-2 py-1 text-[10px] font-semibold text-[#77776f]">
            <span className="text-base leading-none text-[#57574f]">{icon}</span>
            {label}
          </Link>
        ))}
      </nav>
    </main>
  );
}
