"use client";

import Link from "next/link";
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { supabase } from "@/lib/supabase/client";
import { useAccount } from "@/lib/supabase/use-account";
import {
  getLearningActivitySessionsServerSnapshot,
  getLearningActivitySessionsSnapshot,
  subscribeToLearningProgress,
} from "@/lib/learning-progress";

interface ActivityCell {
  date: Date;
  dateKey: string;
  sessions: number;
  inRange: boolean;
}

type ActivityWeek = (ActivityCell | null)[];

const emptyActivityCounts: Record<string, number> = {};

function getDateKey(date: Date) {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
}

function buildActivityWeeks(
  today: Date,
  activityCounts: Record<string, number>,
) {
  const endDate = new Date(today);
  endDate.setHours(0, 0, 0, 0);
  const firstDate = new Date(endDate);
  firstDate.setDate(firstDate.getDate() - 364);
  const gridStart = new Date(firstDate);
  gridStart.setDate(gridStart.getDate() - gridStart.getDay());

  const days: (ActivityCell | null)[] = [];
  const cursor = new Date(gridStart);
  while (cursor <= endDate) {
    const date = new Date(cursor);
    const dateKey = getDateKey(date);
    const inRange = date >= firstDate;
    days.push({
      date,
      dateKey,
      sessions: inRange ? activityCounts[dateKey] || 0 : 0,
      inRange,
    });
    cursor.setDate(cursor.getDate() + 1);
  }
  while (days.length % 7 !== 0) days.push(null);

  return Array.from(
    { length: days.length / 7 },
    (_, index) => days.slice(index * 7, index * 7 + 7) as ActivityWeek,
  );
}

function getIntensityClass(sessions: number) {
  if (sessions === 0) return "bg-[#f1edf7]";
  if (sessions === 1) return "bg-[#dfd0f7]";
  if (sessions === 2) return "bg-[#b99ae9]";
  if (sessions <= 4) return "bg-[#8960c5]";
  return "bg-[#4b247b]";
}

export default function LearningActivityHeatmap() {
  const { account, isLoading: isAccountLoading, error: accountError } = useAccount();
  const localActivityCounts = useSyncExternalStore(
    subscribeToLearningProgress,
    getLearningActivitySessionsSnapshot,
    getLearningActivitySessionsServerSnapshot,
  );
  const [remoteActivityCounts, setRemoteActivityCounts] =
    useState<Record<string, number>>(emptyActivityCounts);
  const [activityError, setActivityError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [today] = useState(() => new Date());

  useEffect(() => {
    if (!supabase || !account) return;

    const client = supabase;
    let isMounted = true;
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - 364);

    async function loadActivity() {
      setIsLoading(true);
      setActivityError("");
      try {
        const { data, error } = await client
          .from("learning_activity_days")
          .select("activity_date, sessions")
          .gte("activity_date", getDateKey(startDate))
          .order("activity_date", { ascending: true });

        if (!isMounted) return;
        if (error) {
          setActivityError(error.message);
          setIsLoading(false);
          return;
        }

        setRemoteActivityCounts(
          Object.fromEntries(
            (data || []).map((row) => [row.activity_date, row.sessions]),
          ),
        );
        setIsLoading(false);
      } catch (error) {
        if (!isMounted) return;
        setActivityError(
          error instanceof Error ? error.message : "Could not load learning activity.",
        );
        setIsLoading(false);
      }
    }

    void loadActivity();
    return () => {
      isMounted = false;
    };
  }, [account]);

  const activityCounts = supabase && account
    ? remoteActivityCounts
    : localActivityCounts;
  const calendar = useMemo(
    () => buildActivityWeeks(today, activityCounts),
    [today, activityCounts],
  );

  const activeDays = calendar
    ? calendar
        .flat()
        .filter((day): day is ActivityCell => Boolean(day?.inRange && day.sessions > 0))
        .length
    : 0;
  const totalSessions = calendar
    ? calendar.flat().reduce(
        (total, day) => total + (day?.inRange ? day.sessions : 0),
        0,
      )
    : 0;

  return (
    <section
      className="mt-8 rounded-lg border border-[#d9c9f0] bg-[#fffdf8] p-5 md:p-7"
      aria-labelledby="activity-heading"
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wide text-[#7046a5]">
            Keep your momentum
          </p>
          <h2 id="activity-heading" className="mt-2 text-xl font-bold text-[#3e205f]">
            Learning activity
          </h2>
          <p className="mt-1 text-sm text-[#6f6578]">
            Each square is a day. More completed 20-minute sessions means a deeper purple.
          </p>
        </div>
        <Link
          href="/community"
          className="rounded-md border border-[#8d68bc] px-3 py-2 text-sm font-semibold text-[#542c83] transition hover:bg-[#f1eafd]"
        >
          Start learning
        </Link>
      </div>

      <div className="mt-5 flex flex-wrap gap-x-8 gap-y-2 text-sm text-[#574568]">
        <p><strong className="text-[#3e205f]">{activeDays}</strong> active days</p>
        <p><strong className="text-[#3e205f]">{totalSessions}</strong> sessions completed</p>
      </div>

      {accountError && (
        <p role="alert" className="mt-4 text-sm text-rose-700">
          Could not check your account: {accountError}
        </p>
      )}
      {activityError && (
        <p role="alert" className="mt-4 text-sm text-rose-700">
          Could not load learning activity: {activityError}
        </p>
      )}

      <div className="mt-5 overflow-x-auto pb-2">
        {(isAccountLoading && !account) || (isLoading && !activityError) ? (
          <p className="py-8 text-sm text-[#776b84]" role="status">
            Loading your learning activity…
          </p>
        ) : (
          <div className="min-w-max">
            <div className="mb-2 flex gap-1 pl-8 text-[10px] text-[#776b84]">
              {calendar.map((week, index) => {
                const monthStart = week.find(
                  (day) => day && day.date.getDate() === 1,
                );
                const firstVisibleDay =
                  index === 0
                    ? week.find((day) => day?.inRange)
                    : undefined;
                const label = (monthStart || firstVisibleDay)?.date.toLocaleString(
                  "en-US",
                  { month: "short" },
                );
                return (
                  <span key={index} className="w-3 shrink-0 whitespace-nowrap">
                    {label}
                  </span>
                );
              })}
            </div>
            <div className="flex gap-2">
              <div
                aria-hidden="true"
                className="grid grid-rows-7 gap-1 text-[9px] leading-3 text-[#776b84]"
              >
                <span />
                <span>Mon</span>
                <span />
                <span>Wed</span>
                <span />
                <span>Fri</span>
                <span />
              </div>
              <div
                role="group"
                aria-label={`Learning activity over the last year: ${activeDays} active days and ${totalSessions} completed sessions`}
                className="flex gap-1"
              >
                {calendar.map((week, weekIndex) => (
                  <div key={weekIndex} className="grid grid-rows-7 gap-1">
                    {week.map((day, dayIndex) => (
                      <span
                        key={day?.dateKey || `empty-${weekIndex}-${dayIndex}`}
                        role={day ? "img" : undefined}
                        aria-label={
                          day
                            ? `${day.date.toLocaleDateString()}: ${day.sessions} completed ${day.sessions === 1 ? "session" : "sessions"}`
                            : undefined
                        }
                        aria-hidden={day ? undefined : true}
                        title={
                          day
                            ? `${day.date.toLocaleDateString()}: ${day.sessions} completed ${day.sessions === 1 ? "session" : "sessions"}`
                            : undefined
                        }
                        className={`h-3 w-3 rounded-[3px] ${
                          day ? getIntensityClass(day.sessions) : "bg-transparent"
                        }`}
                      />
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      <div
        className="flex items-center justify-end gap-2 text-[11px] text-[#776b84]"
        aria-label="Activity intensity legend"
      >
        <span>Less</span>
        {[0, 1, 2, 3, 5].map((sessions) => (
          <span
            key={sessions}
            aria-hidden="true"
            className={`h-3 w-3 rounded-[3px] ${getIntensityClass(sessions)}`}
          />
        ))}
        <span>More</span>
      </div>
    </section>
  );
}
