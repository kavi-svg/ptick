"use client";

import Link from "next/link";
import { useState } from "react";

interface Question {
  id: number;
  topic: string;
  prompt: string;
  options: string[];
  answer: number;
  explanation: string;
}

interface Attempt {
  score: number;
  total: number;
  topic: string;
}

const questions: Question[] = [
  {
    id: 1,
    topic: "Python",
    prompt: "Which value is produced by 3 * 2 in Python?",
    options: ["5", "6", "32", "Error"],
    answer: 1,
    explanation: "The * operator multiplies numbers, so 3 * 2 is 6.",
  },
  {
    id: 2,
    topic: "Web Development",
    prompt: "Which HTML element represents the main heading of a page?",
    options: ["<header>", "<h1>", "<main>", "<title>"],
    answer: 1,
    explanation: "<h1> represents the highest-level visible heading.",
  },
  {
    id: 3,
    topic: "Data Science",
    prompt: "What is the median of 2, 4, 7, 9, 12?",
    options: ["4", "6.8", "7", "9"],
    answer: 2,
    explanation: "The median is the middle value in an ordered list, which is 7.",
  },
  {
    id: 4,
    topic: "Artificial Intelligence",
    prompt: "Which approach is used to train a model from labeled examples?",
    options: ["Supervised learning", "Data storage", "Web scraping", "Encryption"],
    answer: 0,
    explanation: "Supervised learning uses labeled input-output examples.",
  },
  {
    id: 5,
    topic: "General",
    prompt: "What is the first useful step when debugging an unfamiliar error?",
    options: ["Reinstall everything", "Read the exact error", "Delete the project", "Ignore the warning"],
    answer: 1,
    explanation: "The exact error, location, and surrounding code reveal the best next step.",
  },
];

export default function MockTestPage() {
  const [topic, setTopic] = useState("General");
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [attempts, setAttempts] = useState<Attempt[]>(() => {
    if (typeof window === "undefined") return [];

    const stored = localStorage.getItem("ptick-mock-attempts");
    return stored ? (JSON.parse(stored) as Attempt[]) : [];
  });

  const visibleQuestions =
    topic === "General"
      ? questions
      : questions.filter((question) => question.topic === topic);

  const score = visibleQuestions.reduce(
    (total, question) =>
      total + (answers[question.id] === question.answer ? 1 : 0),
    0,
  );

  function submitTest() {
    if (visibleQuestions.some((question) => answers[question.id] === undefined)) return;

    const nextAttempts = [
      ...attempts,
      {
        score,
        total: visibleQuestions.length,
        topic,
      },
    ];

    setAttempts(nextAttempts);
    localStorage.setItem("ptick-mock-attempts", JSON.stringify(nextAttempts));
    setSubmitted(true);
  }

  function restart() {
    setAnswers({});
    setSubmitted(false);
  }

  const percentage = visibleQuestions.length
    ? Math.round((score / visibleQuestions.length) * 100)
    : 0;

  return (
    <main className="min-h-screen bg-[#f5f4ef] px-5 py-7 text-[#20201f] md:px-10 md:py-9 xl:px-14">
      <header className="flex items-center justify-between border-b border-[#24231f]/10 pb-5">
        <Link href="/" className="text-sm text-[#77776f] hover:text-[#20201f]">← Dashboard</Link>
        <Link href="/" className="relative inline-flex items-baseline pb-2 text-xl font-black">
          pTick<span className="text-[#6756a8]">.</span>
          <span className="absolute bottom-[-2px] left-[7px] text-[12px] font-bold leading-none text-[#6756a8]/55">✓</span>
        </Link>
      </header>

      <section className="mx-auto mt-10 max-w-5xl">
        <p className="text-xs font-bold uppercase text-amber-700">Practice test</p>
        <div className="mt-2 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-4xl font-bold md:text-5xl">Check your knowledge</h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-[#686860]">
              Complete a short mock test and review every answer instantly.
            </p>
          </div>

          <label className="text-xs font-bold text-[#77776f]">
            Topic
            <select
              value={topic}
              onChange={(event) => {
                setTopic(event.target.value);
                setAnswers({});
                setSubmitted(false);
              }}
              className="ml-2 rounded-md border border-[#24231f]/15 bg-white px-3 py-2 text-sm text-[#20201f] outline-none"
            >
              <option>General</option>
              <option>Python</option>
              <option>Web Development</option>
              <option>Data Science</option>
              <option>Artificial Intelligence</option>
            </select>
          </label>
        </div>

        {submitted ? (
          <section className="mt-9">
            <div className="grid overflow-hidden rounded-lg border border-[#24231f]/10 bg-white md:grid-cols-[220px_1fr]">
              <div className="border-b border-[#24231f]/10 bg-amber-100 px-6 py-8 md:border-b-0 md:border-r">
                <p className="text-xs font-bold uppercase text-amber-800">Your score</p>
                <p className="mt-4 text-5xl font-black text-amber-700">{percentage}%</p>
                <p className="mt-2 text-sm text-[#686860]">{score} of {visibleQuestions.length} correct</p>
                <button
                  type="button"
                  onClick={restart}
                  className="mt-6 rounded-md bg-[#20201f] px-4 py-2.5 text-sm font-bold text-white"
                >
                  Try again
                </button>
              </div>

              <div className="p-5 md:p-7">
                {visibleQuestions.map((question) => {
                  const isCorrect = answers[question.id] === question.answer;
                  return (
                    <article key={question.id} className="border-b border-[#24231f]/10 py-5 last:border-b-0">
                      <div className="flex items-start gap-3">
                        <span className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-black ${isCorrect ? "bg-emerald-100 text-emerald-700" : "bg-rose-100 text-rose-700"}`}>
                          {isCorrect ? "✓" : "×"}
                        </span>
                        <div>
                          <h2 className="font-bold">{question.prompt}</h2>
                          <p className="mt-2 text-sm text-[#686860]">{question.explanation}</p>
                          <p className="mt-2 text-xs font-semibold text-[#77776f]">
                            Correct answer: {question.options[question.answer]}
                          </p>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          </section>
        ) : (
          <section className="mt-9 grid gap-4">
            {visibleQuestions.map((question, index) => (
              <article key={question.id} className="rounded-lg border border-[#24231f]/10 bg-white p-5 md:p-6">
                <p className="text-xs font-bold uppercase text-[#929189]">Question {index + 1}</p>
                <h2 className="mt-3 text-lg font-bold">{question.prompt}</h2>
                <div className="mt-5 grid gap-2 sm:grid-cols-2">
                  {question.options.map((option, optionIndex) => (
                    <button
                      key={option}
                      type="button"
                      onClick={() => setAnswers((current) => ({ ...current, [question.id]: optionIndex }))}
                      className={`rounded-md border px-4 py-3 text-left text-sm font-semibold transition ${
                        answers[question.id] === optionIndex
                          ? "border-amber-400 bg-amber-50 text-amber-900"
                          : "border-[#24231f]/10 text-[#57574f] hover:border-[#6756a8]/40"
                      }`}
                    >
                      {option}
                    </button>
                  ))}
                </div>
              </article>
            ))}

            <button
              type="button"
              onClick={submitTest}
              disabled={visibleQuestions.some((question) => answers[question.id] === undefined)}
              className="mt-2 rounded-md bg-[#20201f] px-5 py-3 text-sm font-bold text-white disabled:cursor-not-allowed disabled:opacity-40"
            >
              Submit test
            </button>
          </section>
        )}

        {attempts.length > 0 && (
          <section className="mt-10 border-t border-[#24231f]/10 pt-7">
            <p className="text-xs font-bold uppercase text-[#77776f]">Recent attempts</p>
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              {attempts.slice(-3).reverse().map((attempt, index) => (
                <article key={`${attempt.topic}-${index}`} className="rounded-lg border border-[#24231f]/10 bg-white p-4">
                  <p className="text-xs text-[#77776f]">{attempt.topic}</p>
                  <p className="mt-2 text-2xl font-black text-amber-700">{Math.round((attempt.score / attempt.total) * 100)}%</p>
                </article>
              ))}
            </div>
          </section>
        )}
      </section>
    </main>
  );
}
