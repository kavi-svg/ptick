"use client";

import Link from "next/link";
import { useState } from "react";

const careers = [
  {
    name: "Web development",
    fit: "Best for creative builders",
    skills: ["HTML", "CSS", "JavaScript", "React"],
    firstStep: "Build a personal portfolio page",
    query: "web development for beginners",
    color: "border-amber-400 bg-[#fff8e7]",
  },
  {
    name: "Data science",
    fit: "Best for curious problem solvers",
    skills: ["Python", "Statistics", "SQL", "Charts"],
    firstStep: "Clean a small public dataset",
    query: "data science beginner roadmap",
    color: "border-emerald-400 bg-[#eef8f0]",
  },
  {
    name: "Artificial intelligence",
    fit: "Best for systems thinkers",
    skills: ["Python", "Math", "Data", "Models"],
    firstStep: "Train a tiny classifier",
    query: "artificial intelligence beginner project",
    color: "border-violet-400 bg-[#f2effa]",
  },
  {
    name: "UI / UX design",
    fit: "Best for visual communicators",
    skills: ["Research", "Figma", "Wireframes", "Testing"],
    firstStep: "Redesign one everyday screen",
    query: "UI UX design beginner project",
    color: "border-rose-400 bg-[#fbefef]",
  },
];

export default function CareerPage() {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const selected = careers[selectedIndex];

  return (
    <main className="min-h-screen bg-[#f5f4ef] px-5 py-7 text-[#20201f] md:px-10 md:py-9 xl:px-14">
      <header className="flex items-center justify-between border-b border-[#24231f]/10 pb-5">
        <Link href="/" className="text-sm text-[#77776f] hover:text-[#20201f]">← Dashboard</Link>
        <Link href="/" className="relative inline-flex items-baseline pb-2 text-xl font-black">
          pTick<span className="text-[#6756a8]">.</span>
          <span className="absolute bottom-[-2px] left-[7px] text-[12px] font-bold leading-none text-[#6756a8]/55">✓</span>
        </Link>
      </header>

      <section className="mx-auto mt-10 max-w-6xl">
        <p className="text-xs font-bold uppercase text-amber-700">Career discovery</p>
        <h1 className="mt-3 text-4xl font-bold md:text-5xl">Find the work that fits</h1>
        <p className="mt-4 max-w-2xl text-sm leading-6 text-[#686860]">
          Compare roles, choose what interests you, and turn one idea into a first small project.
        </p>

        <div className="mt-9 grid gap-5 lg:grid-cols-[1fr_320px]">
          <div>
            <p className="text-xs font-bold uppercase text-[#77776f]">Explore a direction</p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {careers.map((career, index) => (
                <button
                  key={career.name}
                  type="button"
                  onClick={() => setSelectedIndex(index)}
                  aria-pressed={selectedIndex === index}
                  className={`min-h-32 rounded-lg border-l-4 p-5 text-left transition ${career.color} ${
                    selectedIndex === index
                      ? "ring-2 ring-[#6756a8]/25"
                      : "opacity-75 hover:opacity-100"
                  }`}
                >
                  <span className="text-xs font-bold text-[#77776f]">0{index + 1}</span>
                  <h2 className="mt-5 text-lg font-bold">{career.name}</h2>
                  <p className="mt-2 text-sm text-[#686860]">{career.fit}</p>
                </button>
              ))}
            </div>
          </div>

          <aside className="rounded-lg border border-[#24231f]/10 bg-white p-6">
            <p className="text-xs font-bold uppercase text-amber-700">Selected direction</p>
            <h2 className="mt-3 text-2xl font-bold">{selected.name}</h2>
            <p className="mt-2 text-sm text-[#686860]">{selected.fit}</p>

            <div className="mt-6">
              <p className="text-xs font-bold text-[#77776f]">Useful skills</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {selected.skills.map((skill) => (
                  <span key={skill} className="rounded-full border border-[#24231f]/10 px-3 py-1.5 text-xs font-semibold text-[#57574f]">
                    {skill}
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-6 border-t border-[#24231f]/10 pt-5">
              <p className="text-xs font-bold text-[#77776f]">First project</p>
              <p className="mt-2 text-sm font-semibold">{selected.firstStep}</p>
            </div>

            <div className="mt-6 grid gap-2">
              <Link
                href={`/explore?topic=${encodeURIComponent(selected.query)}`}
                className="rounded-md bg-[#20201f] px-4 py-3 text-center text-sm font-bold text-white hover:bg-[#3a3934]"
              >
                Find videos
              </Link>
              <Link
                href="/mock-test"
                className="rounded-md border border-[#24231f]/15 px-4 py-3 text-center text-sm font-bold text-[#57574f] hover:border-[#24231f]/30"
              >
                Check your skills
              </Link>
            </div>
          </aside>
        </div>

        <section className="mt-12 border-t border-[#24231f]/10 pt-8">
          <p className="text-xs font-bold uppercase text-emerald-700">Simple 4-week path</p>
          <div className="mt-5 grid gap-px overflow-hidden rounded-lg border border-[#24231f]/10 bg-[#24231f]/10 md:grid-cols-4">
            {["Learn the basics", "Follow a tutorial", "Build one small project", "Share and review"].map((step, index) => (
              <article key={step} className="bg-[#fffdf8] p-5">
                <p className="text-xs text-[#929189]">Week 0{index + 1}</p>
                <h2 className="mt-5 font-bold">{step}</h2>
                <p className="mt-2 text-sm leading-6 text-[#77776f]">Keep the task small enough to finish in one week.</p>
              </article>
            ))}
          </div>
        </section>
      </section>
    </main>
  );
}