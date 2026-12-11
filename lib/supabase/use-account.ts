"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import type { User } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase/client";

export interface Account {
  name: string;
  email: string;
}

const accountStorageKey = "ptick-account";
let accountSnapshotRaw: string | null | undefined;
let accountSnapshot: Account | null = null;

function subscribeToLocalAccount(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener("ptick-account-change", callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener("ptick-account-change", callback);
  };
}

function getLocalAccountSnapshot() {
  const raw = localStorage.getItem(accountStorageKey);
  if (raw === accountSnapshotRaw) return accountSnapshot;

  accountSnapshotRaw = raw;
  accountSnapshot = raw ? (JSON.parse(raw) as Account) : null;
  return accountSnapshot;
}

function getAccountServerSnapshot() {
  return null;
}

function accountFromUser(user: User | null): Account | null {
  if (!user) return null;
  return {
    name:
      (user.user_metadata.name as string | undefined) ||
      user.email?.split("@")[0] ||
      "Learner",
    email: user.email || "",
  };
}

export function saveDemoAccount(account: Account) {
  localStorage.setItem(accountStorageKey, JSON.stringify(account));
  window.dispatchEvent(new Event("ptick-account-change"));
}

export function clearDemoAccount() {
  localStorage.removeItem(accountStorageKey);
  window.dispatchEvent(new Event("ptick-account-change"));
}

export function useAccount() {
  const localAccount = useSyncExternalStore(
    subscribeToLocalAccount,
    getLocalAccountSnapshot,
    getAccountServerSnapshot,
  );
  const [supabaseAccount, setSupabaseAccount] = useState<Account | null>(null);
  const [isLoading, setIsLoading] = useState(Boolean(supabase));
  const [error, setError] = useState("");

  useEffect(() => {
    if (!supabase) return;
    let isMounted = true;

    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!isMounted) return;
      setSupabaseAccount(accountFromUser(session?.user || null));
      setError("");
      setIsLoading(false);
    });

    void supabase.auth
      .getSession()
      .then(({ data: sessionData, error: sessionError }) => {
        if (!isMounted) return;
        if (sessionError) {
          setError(sessionError.message);
          setIsLoading(false);
          return;
        }
        setSupabaseAccount(accountFromUser(sessionData.session?.user || null));
        setError("");
        setIsLoading(false);
      })
      .catch((sessionError: unknown) => {
        if (!isMounted) return;
        setError(
          sessionError instanceof Error
            ? sessionError.message
            : "Could not check the sign-in session.",
        );
        setIsLoading(false);
      });

    return () => {
      isMounted = false;
      data.subscription.unsubscribe();
    };
  }, []);

  return {
    account: supabase ? supabaseAccount : localAccount,
    isLoading: supabase ? isLoading : false,
    error,
  };
}
