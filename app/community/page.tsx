"use client";

import Link from "next/link";
import {
  FormEvent,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";

interface Account {
  name: string;
  email: string;
}

interface ChatMessage {
  id: number;
  name: string;
  text: string;
  timestamp: number;
}

const emptyMessages: ChatMessage[] = [];
let accountSnapshotRaw: string | null | undefined;
let accountSnapshot: Account | null = null;
let messagesSnapshotRaw: string | null | undefined;
let messagesSnapshot: ChatMessage[] = emptyMessages;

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

export default function CommunityPage() {
  const account = useSyncExternalStore(
    subscribeToAccount,
    getAccountSnapshot,
    getAccountServerSnapshot,
  );
  const messages = useSyncExternalStore(
    subscribeToMessages,
    getMessagesSnapshot,
    getMessagesServerSnapshot,
  );
  const [draft, setDraft] = useState("");
  const messageEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messageEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  function sendMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = draft.trim();

    if (!text || !account) return;

    const nextMessages = [
      ...messages,
      {
        id: Date.now(),
        name: account.name,
        text,
        timestamp: Date.now(),
      },
    ];

    setDraft("");
    localStorage.setItem("ptick-community-messages", JSON.stringify(nextMessages));
    window.dispatchEvent(new Event("ptick-chat-change"));
  }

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
            Share progress and ask questions with other learners.
          </p>
        </div>

        {!account ? (
          <div className="mt-8 border-l-2 border-rose-400 bg-rose-400/5 px-5 py-4">
            <p className="font-semibold text-[#20201f]">Sign in to join the room</p>
            <Link
              href="/auth"
              className="mt-3 inline-block text-sm font-semibold text-violet-300 hover:text-violet-200"
            >
              Create an account or sign in →
            </Link>
          </div>
        ) : (
          <div className="mt-6 grid min-h-[520px] overflow-hidden rounded-lg border border-white/8 md:grid-cols-[220px_1fr]">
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
              <div className="flex-1 space-y-4 overflow-y-auto p-4">
                {messages.length === 0 ? (
                  <p className="py-16 text-center text-sm text-[#77776f]">
                    No messages yet. Start the conversation.
                  </p>
                ) : (
                  messages.map((message) => (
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

              <form onSubmit={sendMessage} className="flex gap-2 border-t border-[#24231f]/10 p-4">
                <label htmlFor="chat-message" className="sr-only">
                  Message
                </label>
                <input
                  id="chat-message"
                  value={draft}
                  onChange={(event) => setDraft(event.target.value)}
                  placeholder="Message #general"
                  className="min-w-0 flex-1 rounded-md border border-[#24231f]/15 bg-[#fbfaf7] px-4 py-3 text-sm text-[#20201f] outline-none placeholder:text-[#929189] focus:border-rose-400"
                />
                <button
                  type="submit"
                  className="rounded-md bg-rose-400 px-4 py-3 text-sm font-bold text-[#241316] hover:bg-rose-300"
                >
                  Send
                </button>
              </form>
            </div>
          </div>
        )}
      </section>
    </main>
  );
}