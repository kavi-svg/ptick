
"use client";

import Image from "next/image";
import Link from "next/link";
import { FormEvent, Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";

const categories = [
  { name: "Python", query: "Python programming tutorial", icon: "🐍" },
  {
    name: "Artificial Intelligence",
    query: "artificial intelligence explained",
    icon: "🤖",
  },
  {
    name: "Web Development",
    query: "web development tutorial",
    icon: "🌐",
  },
  { name: "Data Science", query: "data science for beginners", icon: "📊" },
];

interface VideoResult {
  id: string;
  title: string;
  description: string;
  channel: string;
  thumbnail: string;
  publishedAt: string;
}

function ExploreContent() {
  const searchParams = useSearchParams();
  const topic = searchParams.get("topic")?.trim();
  const [searchText, setSearchText] = useState(topic || "");
  const [activeQuery, setActiveQuery] = useState(topic || categories[0].query);
  const [videos, setVideos] = useState<VideoResult[]>([]);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [completedIds, setCompletedIds] = useState<string[]>(() => {
    if (typeof window === "undefined") return [];

    const stored = localStorage.getItem("ptick-learning-sessions");
    if (!stored) return [];

    const sessions = JSON.parse(stored) as { id: string }[];
    return sessions.map((session) => session.id);
  });

  useEffect(() => {
    setVideos([]);
    setIsLoading(false);
    setError("");
  }, [activeQuery]);

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const query = searchText.trim();
    if (query) setActiveQuery(query);
  }

  function markAsLearned(video: VideoResult) {
    if (completedIds.includes(video.id)) return;

    const stored = localStorage.getItem("ptick-learning-sessions");
    const sessions = stored
      ? (JSON.parse(stored) as { id: string; title: string }[])
      : [];
    const nextSessions = [
      ...sessions,
      { id: video.id, title: video.title },
    ];

    localStorage.setItem("ptick-learning-sessions", JSON.stringify(nextSessions));
    setCompletedIds((current) => [...current, video.id]);
    window.dispatchEvent(new Event("ptick-session-change"));
  }

  return (
    <main className="min-h-screen bg-[#f5f4ef] px-5 py-7 text-[#20201f] md:px-10 md:py-9 xl:px-14">
      <header className="flex items-center justify-between border-b border-white/8 pb-5">
        <Link href="/" className="text-sm text-[#77776f] transition hover:text-[#20201f]">← Dashboard</Link>
        <Link href="/" className="relative inline-flex items-baseline pb-2 text-xl font-black">pTick<span className="text-[#b9a7ff]">.</span><span className="absolute bottom-[-2px] left-[7px] text-[12px] font-bold leading-none text-[#c9bbff]/65 animate-pulse">✓</span></Link>
      </header>

      <section className="mt-9">
        <p className="text-xs font-semibold uppercase text-emerald-300">
          Discover. Learn. Grow.
        </p>
        <h1 className="mt-3 text-3xl font-bold md:text-4xl">
          Explore your interests.
        </h1>
        <p className="mt-3 text-sm text-[#686860]">
          Find your next lesson from YouTube.
        </p>

        <form onSubmit={handleSearch} className="mt-7 flex max-w-2xl gap-2">
          <label className="sr-only" htmlFor="video-search">
            Search learning videos
          </label>
          <input
            id="video-search"
            value={searchText}
            onChange={(event) => setSearchText(event.target.value)}
            placeholder="Search a topic, skill, or question"
            className="min-w-0 flex-1 rounded-md border border-[#24231f]/15 bg-[#fbfaf7] px-4 py-3 text-sm text-[#20201f] outline-none placeholder:text-[#929189] focus:border-emerald-500"
          />
          <button
            type="submit"
            className="rounded-md bg-[#f0d56d] px-5 py-3 text-sm font-bold text-[#17150c] transition hover:bg-[#ffe58a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b9a7ff]"
          >
            Search
          </button>
        </form>
      </section>

      <nav aria-label="Learning topics" className="mt-7 flex flex-wrap gap-2">
        {categories.map((category) => (
          <button
            key={category.name}
            type="button"
            onClick={() => setActiveQuery(category.query)}
            aria-pressed={activeQuery === category.query}
            className={`max-w-full rounded-md border px-3 py-2 text-sm transition ${
              activeQuery === category.query
                ? "border-emerald-400 bg-emerald-400/10 text-emerald-200"
                : "border-[#24231f]/15 bg-[#fbfaf7] text-[#686860] hover:border-[#24231f]/30 hover:text-[#20201f]"
            }`}
          >
            <span aria-hidden="true" className="mr-2">
              {category.icon}
            </span>
            {category.name}
          </button>
        ))}
      </nav>

      <section className="mt-7" aria-labelledby="results-heading">
        <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2 border-b border-white/8 pb-3">
          <h2 id="results-heading" className="text-lg font-semibold">
            Videos for “{activeQuery}”
          </h2>
          {!isLoading && !error && (
            <span className="text-sm text-[#77776f]">
              {videos.length} {videos.length === 1 ? "video" : "videos"}
            </span>
          )}
        </div>

        {isLoading && (
          <div
            role="status"
            aria-label="Loading videos"
            className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
          >
            {Array.from({ length: 8 }, (_, index) => (
              <div key={index} className="animate-pulse">
                <div className="aspect-video rounded-md bg-white/[0.055]" />
                <div className="mt-3 h-4 rounded bg-white/[0.055]" />
                <div className="mt-2 h-3 w-2/3 rounded bg-white/[0.055]" />
              </div>
            ))}
          </div>
        )}

        {!isLoading && error && (
          <div
            role="alert"
            className="border-l-2 border-[#d6a0a0] bg-[#d6a0a0]/5 px-4 py-3 text-sm text-[#e5bcbc]"
          >
            <p className="font-semibold">Couldn’t load videos</p>
            <p className="mt-1 text-rose-200/80">{error}</p>
            <p className="mt-2 text-[#686860]">
              For API key errors, check the project-root .env.local and restart
              the dev server.
            </p>
          </div>
        )}

        {!isLoading && !error && videos.length === 0 && (
          <div className="py-10 text-center">
            <p className="text-sm text-[#77776f]">
              GitHub Pages is static, so live in-app YouTube search is unavailable.
            </p>
            <a
              href={`https://www.youtube.com/results?search_query=${encodeURIComponent(activeQuery)}`}
              target="_blank"
              rel="noreferrer"
              className="mt-4 inline-flex rounded-md bg-[#f0d56d] px-5 py-3 text-sm font-bold text-[#17150c] transition hover:bg-[#ffe58a]"
            >
              Search on YouTube
            </a>
          </div>
        )}

        {!isLoading && !error && videos.length > 0 && (
          <div className="grid gap-x-5 gap-y-7 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {videos.map((video) => (
              <article key={video.id} className="min-w-0">
              <a
                href={`https://www.youtube.com/watch?v=${encodeURIComponent(video.id)}`}
                target="_blank"
                rel="noreferrer"
                className="group block min-w-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-violet-300"
              >
                <div className="relative aspect-video overflow-hidden rounded-md bg-[#e8e6df]">
                  <Image
                    src={video.thumbnail}
                    alt=""
                    width={480}
                    height={270}
                    unoptimized
                    className="h-full w-full object-cover transition duration-200 group-hover:scale-[1.03]"
                  />
                </div>
                <h3 className="mt-3 line-clamp-2 text-sm font-semibold leading-5 text-[#20201f] group-hover:text-[#6756a8]">
                  {video.title}
                </h3>
                <p className="mt-1 truncate text-xs text-[#77776f]">
                  {video.channel}
                </p>
                <time
                  dateTime={video.publishedAt}
                  className="mt-1 block text-xs text-[#929189]"
                >
                  {new Date(video.publishedAt).toLocaleDateString()}
                </time>
              </a>

              <button
                type="button"
                onClick={() => markAsLearned(video)}
                disabled={completedIds.includes(video.id)}
                className="mt-3 w-full rounded-md border border-[#24231f]/15 px-3 py-2 text-xs font-bold text-[#57574f] disabled:border-emerald-300 disabled:bg-emerald-50 disabled:text-emerald-700"
              >
                {completedIds.includes(video.id) ? "✓ Learned" : "Mark as learned"}
              </button>
              </article>
            ))}
          </div>
        )}
      </section>

      <footer className="mt-16 border-t border-[#24231f]/10 pt-6 text-center text-sm text-[#929189]">
        Track. Learn. Tick. © 2026 pTick
      </footer>
    </main>
  );
}

export default function ExplorePage() {
  return (
    <Suspense fallback={<main className="min-h-screen bg-[#f5f4ef]" />}>
      <ExploreContent />
    </Suspense>
  );
}
