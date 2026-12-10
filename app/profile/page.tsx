"use client";

import Link from "next/link";
import { ChangeEvent, useEffect, useSyncExternalStore } from "react";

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

export default function ProfilePage() {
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
  const avatar = useSyncExternalStore(
    subscribeToAvatar,
    getAvatarSnapshot,
    getAvatarServerSnapshot,
  );

  function handleAvatar(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) return;
    if (file.size > 2 * 1024 * 1024) return;

    const reader = new FileReader();
    reader.onload = () => {
      localStorage.setItem("ptick-avatar", String(reader.result));
      window.dispatchEvent(new Event("ptick-avatar-change"));
    };
    reader.readAsDataURL(file);
  }

  function removeAvatar() {
    localStorage.removeItem("ptick-avatar");
    window.dispatchEvent(new Event("ptick-avatar-change"));
  }

  function signOut() {
    localStorage.removeItem("ptick-account");
    window.dispatchEvent(new Event("ptick-account-change"));
  }

  return (
    <main className="min-h-screen bg-[#f5f4ef] px-5 py-7 text-[#20201f] md:px-10 md:py-9 xl:px-14">
      <header className="flex items-center justify-between border-b border-white/8 pb-5">
        <Link href="/" className="text-sm text-[#77776f] transition hover:text-[#20201f]">← Dashboard</Link>
        <Link href="/" className="relative inline-flex items-baseline pb-2 text-xl font-black">pTick<span className="text-[#b9a7ff]">.</span><span className="absolute bottom-[-2px] left-[7px] text-[12px] font-bold leading-none text-[#c9bbff]/65 animate-pulse">✓</span></Link>
      </header>

      <section className="mx-auto mt-12 max-w-3xl">
        {account ? (
          <>
            <div className="flex flex-wrap items-center gap-5">
              {avatar ? (
                <img
                  src={avatar}
                  alt={`${account.name} profile photo`}
                  className="h-24 w-24 rounded-full border-4 border-white object-cover shadow-lg ring-2 ring-sky-200"
                />
              ) : (
                <div className="flex h-24 w-24 items-center justify-center rounded-full border-4 border-white bg-sky-400 text-3xl font-black text-[#11191c] shadow-lg ring-2 ring-sky-200">
                  {account.name.charAt(0).toUpperCase()}
                </div>
              )}

              <div>
                <p className="text-xs font-semibold uppercase text-sky-300">Learning profile</p>
                <h1 className="mt-2 text-4xl font-bold">{account.name}</h1>
                <p className="mt-2 text-sm text-[#77776f]">{account.email}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <label className="cursor-pointer rounded-md border border-[#24231f]/15 px-3 py-2 text-sm font-semibold text-[#57574f] hover:border-[#24231f]/30">
                    Change photo
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleAvatar}
                      className="hidden"
                    />
                  </label>
                  {avatar && (
                    <button
                      type="button"
                      onClick={removeAvatar}
                      className="rounded-md px-3 py-2 text-sm font-semibold text-rose-700"
                    >
                      Remove
                    </button>
                  )}
                </div>
              </div>
            </div>

            <div className="mt-9 grid overflow-hidden rounded-lg border border-[#24231f]/10 bg-white sm:grid-cols-2">
              <div className="border-b border-t-2 border-t-sky-400/70 border-[#24231f]/10 px-5 py-6 sm:border-b-0 sm:border-r">
                <p className="text-xs text-[#77776f]">LEARNING SPACE</p>
                <p className="mt-3 font-semibold">Explore and Community</p>
              </div>
              <div className="px-5 py-6">
                <p className="text-xs text-[#77776f]">LEARNING SESSIONS</p>
                <p className="mt-3 font-semibold">
                  {typeof window !== "undefined"
                    ? JSON.parse(localStorage.getItem("ptick-learning-sessions") || "[]").length
                    : 0}{" "}
                  completed
                </p>
              </div>
            </div>

            <div className="mt-5 rounded-lg border border-[#24231f]/10 p-5">
              <p className="text-xs font-bold uppercase text-[#77776f]">Appearance</p>
              <div className="mt-3 grid grid-cols-3 gap-2">
                {(["light", "dark", "system"] as ThemeMode[]).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setTheme(mode)}
                    className={`rounded-md border px-3 py-2 text-sm font-semibold capitalize ${
                      themeMode === mode
                        ? "border-[#6756a8] bg-[#6756a8] text-white"
                        : "border-[#24231f]/10 text-[#77776f] hover:border-[#24231f]/30"
                    }`}
                  >
                    {mode}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-5 rounded-lg border border-[#24231f]/10 border-l-4 border-l-violet-400 bg-[#fffdf8] p-5">
              <p className="text-xs font-bold uppercase text-violet-700">Recommended next</p>
              <h2 className="mt-2 font-bold">Try a 20-minute programming session</h2>
              <p className="mt-2 text-sm leading-6 text-[#686860]">Choose one small concept, build a tiny example, then write a 3-sentence summary.</p>
              <Link href="/zodiac" className="mt-4 inline-block text-sm font-bold text-violet-700 hover:text-violet-900">Refine your match →</Link>
            </div>

            <button
              type="button"
              onClick={signOut}
              className="mt-7 rounded-md border border-[#24231f]/15 px-5 py-3 text-sm font-semibold text-[#57574f] hover:border-[#24231f]/30 hover:text-[#20201f]"
            >
              Sign out
            </button>
          </>
        ) : (
          <>
            <h1 className="mt-3 text-3xl font-bold">Your profile</h1>
            <p className="mt-3 max-w-xl text-[#77776f]">
              Create a local browser account to personalize Community and Profile.
            </p>
            <Link
              href="/auth"
              className="mt-7 inline-block rounded-md bg-sky-400 px-5 py-3 text-sm font-bold text-[#11191c] hover:bg-sky-300"
            >
              Sign up or sign in
            </Link>
          </>
        )}

        <Link
          href="/explore"
          className="mt-7 block text-sm font-semibold text-white hover:text-violet-300"
        >
          Explore learning videos →
        </Link>
      </section>
    </main>
  );
}