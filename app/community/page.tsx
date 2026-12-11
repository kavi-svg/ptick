"use client";

import Link from "next/link";
import {
  FormEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { supabase } from "@/lib/supabase/client";
import {
  getLearningProgressServerSnapshot,
  getLearningProgressSnapshot,
  learningVideos,
  recordLearningDay,
  recordLearningSession,
  subscribeToLearningProgress,
  deriveLearningProgress,
  type LearningVideo,
} from "@/lib/learning-progress";

interface Account {
  name: string;
  email: string;
}

interface ChatMessage {
  id: number | string;
  name: string;
  text: string;
  timestamp: number;
}

const emptyMessages: ChatMessage[] = [];
const emptyLearnedVideoIds: string[] = [];
const studyDurationSeconds = 20 * 60;
let accountSnapshotRaw: string | null | undefined;
let accountSnapshot: Account | null = null;
let messagesSnapshotRaw: string | null | undefined;
let messagesSnapshot: ChatMessage[] = emptyMessages;
let learnedVideoSnapshotRaw: string | null | undefined;
let learnedVideoSnapshot: string[] = [];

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

function subscribeToMessages(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener("ptick-chat-change", callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener("ptick-chat-change", callback);
  };
}

function getMessagesSnapshot() {
  const raw = localStorage.getItem("ptick-community-messages");
  if (raw === messagesSnapshotRaw) return messagesSnapshot;

  messagesSnapshotRaw = raw;
  messagesSnapshot = raw ? (JSON.parse(raw) as ChatMessage[]) : emptyMessages;
  return messagesSnapshot;
}

function getMessagesServerSnapshot() {
  return emptyMessages;
}

function subscribeToLearnedVideos(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener("ptick-session-change", callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener("ptick-session-change", callback);
  };
}

function getLearnedVideosSnapshot() {
  const raw = localStorage.getItem("ptick-learning-sessions");
  if (raw === learnedVideoSnapshotRaw) return learnedVideoSnapshot;

  learnedVideoSnapshotRaw = raw;
  const sessions = raw ? (JSON.parse(raw) as { id: string }[]) : [];
  learnedVideoSnapshot = sessions.map((session) => session.id);
  return learnedVideoSnapshot;
}

function getLearnedVideosServerSnapshot() {
  return emptyLearnedVideoIds;
}

function getErrorMessage(error: unknown) {
  if (
    typeof error === "object" &&
    error !== null &&
    "message" in error &&
    typeof error.message === "string"
  ) {
    return error.message;
  }
  return "An unexpected error occurred.";
}

export default function CommunityPage() {
  const localAccount = useSyncExternalStore(
    subscribeToAccount,
    getAccountSnapshot,
    getAccountServerSnapshot,
  );
  const [supabaseAccount, setSupabaseAccount] = useState<Account | null>(null);
  const [authError, setAuthError] = useState("");
  const [chatError, setChatError] = useState("");
  const [progressError, setProgressError] = useState("");
  const [isAuthLoading, setIsAuthLoading] = useState(Boolean(supabase));
  const [isProgressLoading, setIsProgressLoading] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const account = supabase ? supabaseAccount : localAccount;
  const [supabaseMessages, setSupabaseMessages] = useState<ChatMessage[]>([]);
  const [learnedVideoIds, setLearnedVideoIds] = useState<string[]>([]);
  const [supabaseProgress, setSupabaseProgress] = useState<ReturnType<
    typeof deriveLearningProgress
  > | null>(null);
  const messages = useSyncExternalStore(
    subscribeToMessages,
    getMessagesSnapshot,
    getMessagesServerSnapshot,
  );
  const localLearnedVideoIds = useSyncExternalStore(
    subscribeToLearnedVideos,
    getLearnedVideosSnapshot,
    getLearnedVideosServerSnapshot,
  );
  const learningProgress = useSyncExternalStore(
    subscribeToLearningProgress,
    getLearningProgressSnapshot,
    getLearningProgressServerSnapshot,
  );
  const visibleProgress = supabase && account
    ? supabaseProgress || deriveLearningProgress([])
    : learningProgress;
  const isRemoteProgressLoading = Boolean(
    supabase && account && isProgressLoading,
  );
  const visibleMessages = supabase ? supabaseMessages : messages;
  const visibleLearnedVideoIds = supabase
    ? account
      ? learnedVideoIds
      : []
    : localLearnedVideoIds;
  const [draft, setDraft] = useState("");
  const [remainingStudySeconds, setRemainingStudySeconds] = useState(
    studyDurationSeconds,
  );
  const [isStudyTimerRunning, setIsStudyTimerRunning] = useState(false);
  const [studySessionCompleted, setStudySessionCompleted] = useState(false);
  const [selectedVideo, setSelectedVideo] = useState<LearningVideo>(
    learningVideos[0],
  );
  const [activeTopic, setActiveTopic] = useState<"All" | "Python" | "AI">(
    "All",
  );
  const messageEndRef = useRef<HTMLDivElement>(null);
  const remainingStudySecondsRef = useRef(studyDurationSeconds);

  useEffect(() => {
    if (!supabase) return;
    const client = supabase;

    const { data } = client.auth.onAuthStateChange((_event, session) => {
      const user = session?.user;
      setSupabaseAccount(
        user
          ? {
              name:
                (user.user_metadata.name as string | undefined) ||
                user.email?.split("@")[0] ||
                "Learner",
              email: user.email || "",
            }
          : null,
      );
      setIsAuthLoading(false);
    });
    void client.auth.getSession().then(({ data: sessionData, error }) => {
      if (error) {
        setAuthError(getErrorMessage(error));
        setIsAuthLoading(false);
        return;
      }
      const user = sessionData.session?.user;
      setSupabaseAccount(
        user
          ? {
              name:
                (user.user_metadata.name as string | undefined) ||
                user.email?.split("@")[0] ||
                "Learner",
              email: user.email || "",
            }
          : null,
      );
      setIsAuthLoading(false);
    }).catch((error: unknown) => {
      setAuthError(getErrorMessage(error));
      setIsAuthLoading(false);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    messageEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [visibleMessages]);

  useEffect(() => {
    if (!supabase || !account) return;
    const client = supabase;
    let isMounted = true;

    async function loadMessages() {
      try {
        const { data, error } = await client
          .from("community_messages")
          .select("id, name, text, created_at")
          .order("created_at", { ascending: true })
          .limit(100);
        if (!isMounted) return;
        if (error) {
          setChatError(getErrorMessage(error));
          return;
        }
        setChatError("");
        setSupabaseMessages((data || []).map((message) => ({
          id: message.id,
          name: message.name,
          text: message.text,
          timestamp: new Date(message.created_at).getTime(),
        })));
      } catch (error) {
        if (isMounted) setChatError(getErrorMessage(error));
      }
    }

    void loadMessages();

    const channel = client
      .channel("learning-room-messages")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "community_messages" },
        (payload) => {
          const message = payload.new as {
            id: number;
            name: string;
            text: string;
            created_at: string;
          };
          setSupabaseMessages((currentMessages) => [
            ...currentMessages.filter((item) => item.id !== message.id),
            {
              id: message.id,
              name: message.name,
              text: message.text,
              timestamp: new Date(message.created_at).getTime(),
            },
          ].sort((first, second) => first.timestamp - second.timestamp));
        },
      )
      .subscribe((status, error) => {
        if (status === "CHANNEL_ERROR" && error) {
          setChatError(getErrorMessage(error));
        }
      });

    return () => {
      isMounted = false;
      void client.removeChannel(channel);
    };
  }, [account]);

  useEffect(() => {
    if (!supabase || !account) return;

    const client = supabase;
    let isMounted = true;
    async function loadLearnedVideos() {
      try {
        const { data, error } = await client
          .from("learning_progress")
          .select("source")
          .eq("completed", true)
          .not("source", "is", null);
        if (!isMounted) return;
        if (error) {
          setProgressError(getErrorMessage(error));
          return;
        }
        setLearnedVideoIds(
          (data || [])
            .map((row) => row.source)
            .filter((source): source is string => Boolean(source)),
        );
      } catch (error) {
        if (isMounted) setProgressError(getErrorMessage(error));
      }
    }

    void loadLearnedVideos();

    return () => {
      isMounted = false;
    };
  }, [account]);

  useEffect(() => {
    if (!supabase || !account) return;
    const client = supabase;
    let isMounted = true;

    async function loadProgress() {
      setSupabaseProgress(null);
      setIsProgressLoading(true);
      try {
        const { data, error } = await client
          .from("learning_activity_days")
          .select("activity_date")
          .order("activity_date", { ascending: true });
        if (!isMounted) return;
        if (error) {
          setProgressError(getErrorMessage(error));
          setIsProgressLoading(false);
          return;
        }
        setProgressError("");
        setSupabaseProgress(
          deriveLearningProgress((data || []).map((row) => row.activity_date)),
        );
        setIsProgressLoading(false);
      } catch (error) {
        if (!isMounted) return;
        setProgressError(getErrorMessage(error));
        setIsProgressLoading(false);
      }
    }

    void loadProgress();
    return () => {
      isMounted = false;
    };
  }, [account]);

  async function sendMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = draft.trim();

    if (!text || !account || isSending) return;

    if (supabase) {
      const client = supabase;
      setIsSending(true);
      setChatError("");
      try {
        const { data, error } = await client.auth.getUser();
        if (error || !data.user) {
          setChatError(error?.message || "Your session expired. Sign in again.");
          return;
        }

        const { error: insertError } = await client
          .from("community_messages")
          .insert({
            user_id: data.user.id,
            name: account.name,
            text,
          });
        if (insertError) {
          setChatError(getErrorMessage(insertError));
          return;
        }
        setDraft("");
      } catch (error) {
        setChatError(getErrorMessage(error));
      } finally {
        setIsSending(false);
      }
      return;
    }

    const nextMessages = [...messages, {
      id: Date.now(),
      name: account.name,
      text,
      timestamp: Date.now(),
    }];
    try {
      localStorage.setItem("ptick-community-messages", JSON.stringify(nextMessages));
      setDraft("");
      setChatError("");
      window.dispatchEvent(new Event("ptick-chat-change"));
    } catch (error) {
      setChatError(error instanceof Error ? error.message : "Could not save your message.");
    }
  }

  const markTodayAsLearned = useCallback(async (): Promise<boolean> => {
    if (supabase && account) {
      const client = supabase;
      try {
        const { data, error: authError } = await client.auth.getUser();
        if (authError || !data.user) {
          setProgressError(
            authError?.message || "Your session expired. Sign in again.",
          );
          return false;
        }

        const activityDate = new Date();
        const localDate = [
          activityDate.getFullYear(),
          String(activityDate.getMonth() + 1).padStart(2, "0"),
          String(activityDate.getDate()).padStart(2, "0"),
        ].join("-");
        const { error } = await client.from("learning_activity_days").upsert(
          { user_id: data.user.id, activity_date: localDate },
          { onConflict: "user_id,activity_date", ignoreDuplicates: true },
        );
        if (error) {
          setProgressError(getErrorMessage(error));
          return false;
        }
        setProgressError("");
        setSupabaseProgress((current) =>
          deriveLearningProgress([...(current?.activeDates || []), localDate]),
        );
        return true;
      } catch (error) {
        setProgressError(getErrorMessage(error));
        return false;
      }
    }
    try {
      recordLearningDay();
      setProgressError("");
      return true;
    } catch (error) {
      setProgressError(
        error instanceof Error ? error.message : "Could not save your learning day.",
      );
      return false;
    }
  }, [account]);

  async function markSelectedVideoAsLearned() {
    if (supabase && account) {
      const client = supabase;
      try {
        const { data, error: authError } = await client.auth.getUser();
        if (authError || !data.user) {
          setProgressError(
            authError?.message || "Your session expired. Sign in again.",
          );
          return;
        }

        const { error } = await client.from("learning_progress").upsert(
          {
            user_id: data.user.id,
            title: selectedVideo.title,
            source: selectedVideo.id,
            completed: true,
            last_active_at: new Date().toISOString(),
          },
          { onConflict: "user_id,title" },
        );
        if (error) {
          setProgressError(getErrorMessage(error));
          return;
        }
        setLearnedVideoIds((current) =>
          current.includes(selectedVideo.id)
            ? current
            : [...current, selectedVideo.id],
        );
      } catch (error) {
        setProgressError(getErrorMessage(error));
      }
      return;
    }
    recordLearningSession(selectedVideo);
  }

  useEffect(() => {
    if (!isStudyTimerRunning) return;

    const timerId = window.setInterval(() => {
      if (document.visibilityState !== "visible") return;

      const nextSeconds = Math.max(0, remainingStudySecondsRef.current - 1);
      remainingStudySecondsRef.current = nextSeconds;
      setRemainingStudySeconds(nextSeconds);

      if (nextSeconds === 0) {
        setIsStudyTimerRunning(false);
        void markTodayAsLearned().then(setStudySessionCompleted);
      }
    }, 1000);

    return () => window.clearInterval(timerId);
  }, [isStudyTimerRunning, markTodayAsLearned]);

  function startStudySession() {
    if (remainingStudySecondsRef.current === 0) {
      remainingStudySecondsRef.current = studyDurationSeconds;
      setRemainingStudySeconds(studyDurationSeconds);
      setStudySessionCompleted(false);
    }
    setIsStudyTimerRunning(true);
  }

  function restartStudySession() {
    remainingStudySecondsRef.current = studyDurationSeconds;
    setRemainingStudySeconds(studyDurationSeconds);
    setStudySessionCompleted(false);
    setIsStudyTimerRunning(false);
  }

  const visibleVideos =
    activeTopic === "All"
      ? learningVideos
      : learningVideos.filter((video) => video.topic === activeTopic);
  const nextMilestone = Math.max(
    10,
    (Math.floor(visibleProgress.currentStreak / 10) + 1) * 10,
  );
  const milestones = Array.from(
    { length: Math.floor(visibleProgress.bestStreak / 10) + 3 },
    (_, index) => (index + 1) * 10,
  );

  return (
    <main className="min-h-screen bg-[#f5f4ef] px-5 py-7 text-[#20201f] md:px-10 md:py-9 xl:px-14">
      <header className="flex items-center justify-between border-b border-white/8 pb-5">
        <Link href="/" className="text-sm text-[#77776f] hover:text-[#20201f]">← Dashboard</Link>
        <Link href="/" className="relative inline-flex items-baseline pb-2 text-xl font-black">pTick<span className="text-[#b9a7ff]">.</span><span className="absolute bottom-[-2px] left-[7px] text-[12px] font-bold leading-none text-[#c9bbff]/65 animate-pulse">✓</span></Link>
      </header>

      <section className="mx-auto mt-8 max-w-5xl">
        <div className="border-b border-white/8 pb-5">
          <p className="text-xs font-semibold uppercase text-rose-300">Community</p>
          <h1 className="mt-2 text-3xl font-bold">Learning Room</h1>
          <p className="mt-2 text-sm text-[#686860]">
            Build a learning streak, watch a lesson, and share progress.
          </p>
        </div>

        <section
          className="mt-6 rounded-lg border border-[#24231f]/10 bg-[#fffdf8] p-5 md:p-7"
          aria-labelledby="progress-heading"
        >
          <div className="flex flex-wrap items-start justify-between gap-5">
            <div>
              <p className="text-xs font-bold uppercase text-rose-700">Your progress</p>
              <h2 id="progress-heading" className="mt-2 text-2xl font-bold">
                {visibleProgress.currentStreak} day
                {visibleProgress.currentStreak === 1 ? "" : "s"} in a row
              </h2>
              <p className="mt-1 text-sm text-[#686860]">
                {visibleProgress.activeToday
                  ? "Nice work - today's learning day is saved."
                  : "Make time for one small lesson today to keep your streak going."}
              </p>
            </div>
            <div className="flex gap-6 text-sm">
              <p>
                <span className="block text-2xl font-bold">
                  {visibleProgress.totalActiveDays}
                </span>
                <span className="text-[#77776f]">active days</span>
              </p>
              <p>
                <span className="block text-2xl font-bold">
                  {visibleProgress.bestStreak}
                </span>
                <span className="text-[#77776f]">best streak</span>
              </p>
            </div>
          </div>
          <div className="mt-5">
            <div className="flex justify-between text-xs text-[#77776f]">
              <span>Next level: {nextMilestone} days</span>
              <span>{visibleProgress.currentStreak % 10}/10</span>
            </div>
            <div
              className="mt-2 h-2 overflow-hidden rounded-full bg-[#24231f]/10"
              role="progressbar"
              aria-label={`Progress to ${nextMilestone}-day achievement`}
              aria-valuemin={0}
              aria-valuemax={10}
              aria-valuenow={visibleProgress.currentStreak % 10}
            >
              <div
                className="h-full rounded-full bg-rose-400 transition-[width]"
                style={{
                  width: `${(visibleProgress.currentStreak % 10) * 10}%`,
                }}
              />
            </div>
          </div>
          <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap gap-2" aria-label="Streak achievements">
              {milestones.map((milestone) => {
                const unlocked = visibleProgress.bestStreak >= milestone;
                return (
                  <span
                    key={milestone}
                    className={`rounded-full border px-3 py-1.5 text-xs font-semibold ${
                      unlocked
                        ? "border-amber-300 bg-amber-100 text-amber-800"
                        : "border-[#24231f]/10 text-[#929189]"
                    }`}
                  >
                    {unlocked ? "🏅 " : ""}
                    {milestone}-day {unlocked ? "achieved" : "level"}
                  </span>
                );
              })}
            </div>
          </div>
          <div className="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-md border border-[#24231f]/10 bg-[#f5f4ef] p-4">
            <div>
              <p className="text-sm font-bold">
                20-minute learning session
              </p>
              <p className="mt-1 text-xs text-[#77776f]">
                Keep this page visible while you study. Your day counts when
                the timer finishes.
              </p>
              {studySessionCompleted && (
                <p role="status" className="mt-2 text-xs font-semibold text-emerald-800">
                  Session complete. Today&apos;s progress is saved.
                </p>
              )}
            </div>
            <div className="flex items-center gap-3">
              <time
                className="font-mono text-2xl font-bold tabular-nums"
                aria-label={`${Math.floor(remainingStudySeconds / 60)} minutes ${remainingStudySeconds % 60} seconds remaining`}
              >
                {String(Math.floor(remainingStudySeconds / 60)).padStart(2, "0")}:
                {String(remainingStudySeconds % 60).padStart(2, "0")}
              </time>
              <button
                type="button"
                onClick={
                  isStudyTimerRunning
                    ? () => setIsStudyTimerRunning(false)
                    : startStudySession
                }
                disabled={isRemoteProgressLoading}
                className="rounded-md bg-[#20201f] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#3a3934] disabled:cursor-wait disabled:opacity-60"
              >
                {isStudyTimerRunning
                  ? "Pause"
                  : studySessionCompleted || remainingStudySeconds === 0
                    ? "Start another session"
                    : remainingStudySeconds < studyDurationSeconds
                      ? "Resume"
                      : "Start session"}
              </button>
              {!isStudyTimerRunning && remainingStudySeconds < studyDurationSeconds && (
                <button
                  type="button"
                  onClick={restartStudySession}
                  className="rounded-md border border-[#24231f]/15 px-3 py-2.5 text-sm font-semibold text-[#57574f] hover:bg-[#24231f]/5"
                >
                  Restart
                </button>
              )}
            </div>
          </div>
          {progressError && (
            <p role="alert" className="mt-3 text-sm text-rose-700">
              Could not save or load progress: {progressError}
            </p>
          )}
          <p className="mt-4 text-xs text-[#929189]">
            {supabase && account
              ? "Progress is synced to your Supabase account."
              : "Progress is saved in this browser only; it is not synced to an account."}
          </p>
        </section>

        <section className="mt-9" aria-labelledby="lesson-heading">
          <div className="border-b border-white/8 pb-4">
            <p className="text-xs font-semibold uppercase text-emerald-700">
              Learn in the room
            </p>
            <h2 id="lesson-heading" className="mt-2 text-2xl font-bold">
              Pick up a lesson
            </h2>
            <p className="mt-2 text-sm text-[#686860]">
              Watch Python and AI lessons without leaving pTick.
            </p>
          </div>
          <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,1.5fr)_minmax(240px,0.8fr)]">
            <div>
              <div className="aspect-video overflow-hidden rounded-lg bg-[#151515]">
                <iframe
                  key={selectedVideo.id}
                  src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(selectedVideo.id)}?rel=0`}
                  title={selectedVideo.title}
                  className="h-full w-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  referrerPolicy="strict-origin-when-cross-origin"
                  allowFullScreen
                />
              </div>
              <p className="mt-3 text-xs font-semibold uppercase text-emerald-700">
                {selectedVideo.topic} · {selectedVideo.channel}
              </p>
              <h3 className="mt-1 text-lg font-bold">{selectedVideo.title}</h3>
              <button
                type="button"
                onClick={() => void markSelectedVideoAsLearned()}
                disabled={visibleLearnedVideoIds.includes(selectedVideo.id)}
                className="mt-4 rounded-md bg-emerald-700 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-emerald-800"
              >
                {visibleLearnedVideoIds.includes(selectedVideo.id)
                  ? "✓ Lesson learned"
                  : "Mark lesson learned"}
              </button>
            </div>
            <div>
              <div className="flex gap-2" aria-label="Filter lessons">
                {(["All", "Python", "AI"] as const).map((topic) => (
                  <button
                    key={topic}
                    type="button"
                    onClick={() => setActiveTopic(topic)}
                    aria-pressed={activeTopic === topic}
                    className={`rounded-full border px-3 py-1.5 text-xs font-semibold ${
                      activeTopic === topic
                        ? "border-emerald-700 bg-emerald-700 text-white"
                        : "border-[#24231f]/15 text-[#686860] hover:border-emerald-700"
                    }`}
                  >
                    {topic}
                  </button>
                ))}
              </div>
              <div className="mt-3 space-y-2">
                {visibleVideos.map((video) => (
                  <button
                    key={video.id}
                    type="button"
                    onClick={() => setSelectedVideo(video)}
                    aria-current={selectedVideo.id === video.id ? "true" : undefined}
                    className={`w-full rounded-md border p-3 text-left transition ${
                      selectedVideo.id === video.id
                        ? "border-emerald-700 bg-emerald-50"
                        : "border-[#24231f]/10 bg-[#fffdf8] hover:border-[#24231f]/30"
                    }`}
                  >
                    <span className="text-[11px] font-bold uppercase text-[#77776f]">
                      {video.topic}
                    </span>
                    <span className="mt-1 block text-sm font-semibold leading-5">
                      {video.title}
                    </span>
                    <span className="mt-1 block text-xs text-[#929189]">
                      {video.channel}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="mt-10" aria-labelledby="chat-heading">
          <div className="border-b border-white/8 pb-4">
            <p className="text-xs font-semibold uppercase text-rose-700">Community</p>
            <h2 id="chat-heading" className="mt-2 text-2xl font-bold">
              Learning Room chat
            </h2>
          </div>
          {isAuthLoading ? (
            <p role="status" className="mt-5 text-sm text-[#77776f]">
              Checking your sign-in…
            </p>
          ) : !account ? (
            <div className="mt-5 border-l-2 border-rose-400 bg-rose-400/5 px-5 py-4">
              <p className="font-semibold">Sign in to join the chat</p>
              {authError && (
                <p role="alert" className="mt-2 text-sm text-rose-700">
                  {authError}
                </p>
              )}
              <Link
                href="/auth"
                className="mt-3 inline-block text-sm font-semibold text-violet-700 hover:text-violet-900"
              >
                Create an account or sign in →
              </Link>
            </div>
          ) : (
            <div className="mt-5 grid min-h-[420px] overflow-hidden rounded-lg border border-white/8 md:grid-cols-[220px_1fr]">
              <aside className="border-b border-white/8 p-4 md:border-b-0 md:border-r">
                <p className="text-xs font-semibold text-[#77776f]">ROOMS</p>
                {["general", "python", "career"].map((room, index) => (
                  <button
                    key={room}
                    type="button"
                    className={`mt-2 w-full rounded-md border-l-2 px-3 py-2 text-left text-sm ${
                      index === 0
                        ? "border-rose-400 bg-rose-400/10 font-semibold text-rose-700"
                        : "border-transparent text-[#77776f] hover:bg-[#24231f]/5 hover:text-[#20201f]"
                    }`}
                  >
                    # {room}
                  </button>
                ))}
                <p className="mt-6 text-xs text-[#77776f]">SIGNED IN AS</p>
                <p className="mt-2 truncate text-sm font-semibold">{account.name}</p>
              </aside>
              <div className="flex min-h-[420px] flex-col">
                {chatError && (
                  <p role="alert" className="border-b border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
                    Could not load or send chat messages: {chatError}
                  </p>
                )}
                <div className="flex-1 space-y-4 overflow-y-auto p-4">
                  {visibleMessages.length === 0 ? (
                    <p className="py-16 text-center text-sm text-[#77776f]">
                      No messages yet. Start the conversation.
                    </p>
                  ) : (
                    visibleMessages.map((message) => (
                      <article key={message.id} className="max-w-2xl">
                        <div className="mb-1 flex items-baseline gap-2">
                          <span className="text-sm font-semibold text-violet-700">
                            {message.name}
                          </span>
                          <time className="text-xs text-[#77776f]">
                            {new Date(message.timestamp).toLocaleTimeString([], {
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </time>
                        </div>
                        <p className="break-words text-sm leading-6 text-[#57574f]">
                          {message.text}
                        </p>
                      </article>
                    ))
                  )}
                  <div ref={messageEndRef} />
                </div>
                <form
                  onSubmit={sendMessage}
                  className="flex gap-2 border-t border-[#24231f]/10 p-4"
                >
                  <label htmlFor="chat-message" className="sr-only">
                    Message
                  </label>
                  <input
                    id="chat-message"
                    value={draft}
                    onChange={(event) => setDraft(event.target.value)}
                    placeholder="Message #general"
                    disabled={isSending}
                    className="min-w-0 flex-1 rounded-md border border-[#24231f]/15 bg-[#fbfaf7] px-4 py-3 text-sm text-[#20201f] outline-none placeholder:text-[#929189] focus:border-rose-400"
                  />
                  <button
                    type="submit"
                    disabled={isSending}
                    className="rounded-md bg-rose-400 px-4 py-3 text-sm font-bold text-[#241316] hover:bg-rose-300 disabled:cursor-wait disabled:opacity-60"
                  >
                    {isSending ? "Sending…" : "Send"}
                  </button>
                </form>
              </div>
            </div>
          )}
        </section>
      </section>
    </main>
  );
}