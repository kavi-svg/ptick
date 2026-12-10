"use client";

import Link from "next/link";
import { useState } from "react";

const signs = [
  { name: "Aries", symbol: "♈", style: "Action Learner", strength: "Fast starts", rhythm: "20-minute challenge sprints", color: "bg-[#f7d8c4]" },
  { name: "Taurus", symbol: "♉", style: "Patient Builder", strength: "Deep focus", rhythm: "One focused 45-minute block", color: "bg-[#dfe8c8]" },
  { name: "Gemini", symbol: "♊", style: "Curious Connector", strength: "Variety", rhythm: "Three short topics in one session", color: "bg-[#d7e7ef]" },
  { name: "Cancer", symbol: "♋", style: "Reflective Learner", strength: "Meaning", rhythm: "Study, then journal what mattered", color: "bg-[#dce6f5]" },
  { name: "Leo", symbol: "♌", style: "Creative Performer", strength: "Presentation", rhythm: "Learn and teach back publicly", color: "bg-[#f4df9f]" },
  { name: "Virgo", symbol: "♍", style: "Precision Builder", strength: "Systems", rhythm: "Review notes with a checklist", color: "bg-[#dfeadf]" },
  { name: "Libra", symbol: "♎", style: "Balanced Partner", strength: "Perspective", rhythm: "Learn in pairs and compare ideas", color: "bg-[#efdfed]" },
  { name: "Scorpio", symbol: "♏", style: "Deep Investigator", strength: "Concentration", rhythm: "Solve one difficult problem deeply", color: "bg-[#e5cfd5]" },
  { name: "Sagittarius", symbol: "♐", style: "Explorer", strength: "Big ideas", rhythm: "Start broad, then choose a path", color: "bg-[#f3dca8]" },
  { name: "Capricorn", symbol: "♑", style: "Goal Architect", strength: "Consistency", rhythm: "Track a 7-day streak", color: "bg-[#d8dfd8]" },
  { name: "Aquarius", symbol: "♒", style: "Innovative Thinker", strength: "Originality", rhythm: "Prototype an unusual solution", color: "bg-[#cfdfef]" },
  { name: "Pisces", symbol: "♓", style: "Visual Dreamer", strength: "Imagination", rhythm: "Turn ideas into sketches or stories", color: "bg-[#ddd7ef]" },
];

const minds = [
  { name: "Marie Curie", field: "Science", traits: ["Deep focus", "Precision"], match: 94, color: "bg-[#dfe8c8]" },
  { name: "Ada Lovelace", field: "Computing", traits: ["Originality", "Big ideas"], match: 92, color: "bg-[#d7e7ef]" },
  { name: "Leonardo da Vinci", field: "Art & science", traits: ["Curiosity", "Variety"], match: 90, color: "bg-[#f4df9f]" },
  { name: "Katherine Johnson", field: "Mathematics", traits: ["Precision", "Concentration"], match: 89, color: "bg-[#efdfed]" },
  { name: "Alan Turing", field: "Computer science", traits: ["Systems", "Originality"], match: 88, color: "bg-[#dce6f5]" },
];

export default function ZodiacPage() {
  const [selectedSign, setSelectedSign] = useState("Aries");
  const [goal, setGoal] = useState("Programming");
  const [saved, setSaved] = useState(false);

  const sign = signs.find((item) => item.name === selectedSign) ?? signs[0];
  const signScore = 78 + (signs.findIndex((item) => item.name === selectedSign) % 4) * 4;

  function saveProfile() {
    localStorage.setItem("ptick-zodiac", selectedSign);
    localStorage.setItem("ptick-learning-goal", goal);
    setSaved(true);
  }

  return (
    <main className="min-h-screen bg-[#f5f4ef] px-5 py-7 text-[#20201f] md:px-10 md:py-9 xl:px-14">
      <header className="flex items-center justify-between border-b border-[#24231f]/10 pb-5">
        <Link href="/" className="text-sm text-[#77776f] transition hover:text-[#20201f]">← Dashboard</Link>
        <Link href="/" className="relative inline-flex items-baseline pb-2 text-xl font-black">
          pTick<span className="text-[#6756a8]">.</span>
          <span className="absolute bottom-[-2px] left-[7px] text-[12px] font-bold leading-none text-[#6756a8]/55">✓</span>
        </Link>
      </header>

      <section className="mx-auto mt-10 max-w-6xl">
        <p className="text-xs font-bold uppercase text-violet-700">Personal match</p>
        <div className="mt-2 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-4xl font-bold md:text-5xl">Find your learning rhythm</h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-[#686860]">
              Astrology here is a playful reflection tool, not scientific advice. Your strongest recommendation comes from your goal, study pattern, and selected interests.
            </p>
          </div>
          <p className="rounded-full border border-[#24231f]/10 bg-white px-4 py-2 text-xs font-semibold text-[#77776f]">Fun profile match</p>
        </div>

        <div className="mt-9 grid gap-5 lg:grid-cols-[1fr_340px]">
          <section className="rounded-lg border border-[#24231f]/10 bg-white p-5 md:p-7">
            <p className="text-xs font-bold uppercase text-[#77776f]">Choose your zodiac sign</p>
            <div className="mt-5 grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-6">
              {signs.map((item) => (
                <button
                  key={item.name}
                  type="button"
                  onClick={() => setSelectedSign(item.name)}
                  aria-pressed={selectedSign === item.name}
                  className={`aspect-square rounded-lg border px-2 py-3 text-center transition ${
                    selectedSign === item.name
                      ? "border-violet-500 bg-violet-50 text-violet-800"
                      : "border-[#24231f]/10 bg-[#fbfaf7] text-[#606057] hover:border-[#6756a8]/40"
                  }`}
                >
                  <span className="block text-2xl" aria-hidden="true">{item.symbol}</span>
                  <span className="mt-2 block text-xs font-semibold">{item.name}</span>
                </button>
              ))}
            </div>

            <div className="mt-7 grid gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="learningGoal" className="text-xs font-bold text-[#77776f]">Learning goal</label>
                <select
                  id="learningGoal"
                  value={goal}
                  onChange={(event) => setGoal(event.target.value)}
                  className="mt-2 w-full rounded-md border border-[#24231f]/10 bg-[#fbfaf7] px-4 py-3 text-sm outline-none focus:border-[#6756a8]"
                >
                  <option>Programming</option>
                  <option>Data science</option>
                  <option>Artificial intelligence</option>
                  <option>Web development</option>
                  <option>Career skills</option>
                </select>
              </div>
              <div>
                <p className="text-xs font-bold text-[#77776f]">Recommended rhythm</p>
                <p className="mt-2 rounded-md border border-[#24231f]/10 bg-[#fbfaf7] px-4 py-3 text-sm">{sign.rhythm}</p>
              </div>
            </div>

            <button
              type="button"
              onClick={saveProfile}
              className="mt-6 rounded-md bg-[#20201f] px-5 py-3 text-sm font-bold text-white hover:bg-[#3a3934]"
            >
              Save my learning match
            </button>
            {saved && <p role="status" className="mt-3 text-sm font-semibold text-emerald-700">Saved to this browser.</p>}
          </section>

          <aside className="overflow-hidden rounded-lg border border-[#24231f]/10 bg-white">
            <div className={`${sign.color} px-6 py-7`}>
              <p className="text-xs font-bold uppercase text-[#77776f]">Your match</p>
              <div className="mt-5 flex items-center justify-between">
                <div>
                  <p className="text-4xl" aria-hidden="true">{sign.symbol}</p>
                  <h2 className="mt-2 text-2xl font-bold">{sign.name}</h2>
                </div>
                <p className="text-4xl font-black text-[#6756a8]">{signScore}%</p>
              </div>
              <p className="mt-5 text-sm font-semibold">{sign.style}</p>
              <p className="mt-1 text-sm text-[#686860]">Best strength: {sign.strength}</p>
            </div>
            <div className="px-6 py-6">
              <p className="text-xs font-bold uppercase text-[#77776f]">Best next step</p>
              <p className="mt-3 text-sm leading-6 text-[#505049]">
                Start with one {goal.toLowerCase()} lesson that uses {sign.strength.toLowerCase()}, then stop and summarize what you learned.
              </p>
            </div>
          </aside>
        </div>

        <section className="mt-12">
          <div className="flex items-end justify-between border-b border-[#24231f]/10 pb-4">
            <div>
              <p className="text-xs font-bold uppercase text-[#77776f]">Role models</p>
              <h2 className="mt-2 text-2xl font-bold">Famous minds, by learning style</h2>
            </div>
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {minds.map((person) => (
              <article key={person.name} className="overflow-hidden rounded-lg border border-[#24231f]/10 bg-white">
                <div className={`${person.color} px-5 py-5`}>
                  <p className="text-xs font-semibold text-[#77776f]">{person.field}</p>
                  <p className="mt-8 text-3xl font-black text-[#6756a8]">{person.match}%</p>
                </div>
                <div className="px-5 py-5">
                  <h3 className="font-bold">{person.name}</h3>
                  <p className="mt-2 text-xs leading-5 text-[#77776f]">Match traits: {person.traits.join(" · ")}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="mt-12 border-t border-[#24231f]/10 pt-8">
          <p className="text-xs font-bold uppercase text-emerald-700">Recommendation for you</p>
          <h2 className="mt-2 text-2xl font-bold">A 3-session plan for {goal}</h2>
          <div className="mt-5 grid gap-px overflow-hidden rounded-lg border border-[#24231f]/10 bg-[#24231f]/10 md:grid-cols-3">
            {["Learn one core concept", "Build a small project", "Review and explain it"].map((step, index) => (
              <article key={step} className="bg-[#fffdf8] px-5 py-6">
                <p className="text-xs font-mono text-[#929189]">0{index + 1}</p>
                <h3 className="mt-5 font-bold">{step}</h3>
                <p className="mt-2 text-sm leading-6 text-[#77776f]">Use {sign.rhythm.toLowerCase()} and keep the result small enough to finish.</p>
              </article>
            ))}
          </div>
        </section>
      </section>
    </main>
  );
}
