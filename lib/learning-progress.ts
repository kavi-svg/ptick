export interface LearningVideo {
  id: string;
  title: string;
  topic: "Python" | "AI";
  channel: string;
}

export interface LearningSession {
  id: string;
  title: string;
}

export interface LearningProgress {
  activeDates: string[];
  currentStreak: number;
  bestStreak: number;
  totalActiveDays: number;
  activeToday: boolean;
}

const activityStorageKey = "ptick-learning-activity-days";
const activitySessionsStorageKey = "ptick-learning-activity-sessions";
const emptyProgress: LearningProgress = {
  activeDates: [],
  currentStreak: 0,
  bestStreak: 0,
  totalActiveDays: 0,
  activeToday: false,
};
const emptyActivitySessions: Record<string, number> = {};

function getLocalDateKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function dateNumber(dateKey: string) {
  const timestamp = Date.parse(`${dateKey}T00:00:00Z`);
  return Number.isNaN(timestamp) ? null : timestamp / 86_400_000;
}

export function deriveLearningProgress(activeDates: string[]): LearningProgress {
  const dates = [...new Set(activeDates)]
    .filter((date) => dateNumber(date) !== null)
    .sort();
  if (dates.length === 0) return emptyProgress;

  const dateSet = new Set(dates);
  const today = getLocalDateKey();
  const yesterdayDate = new Date();
  yesterdayDate.setDate(yesterdayDate.getDate() - 1);
  const yesterday = getLocalDateKey(yesterdayDate);
  const lastActiveDate = dates[dates.length - 1];
  let currentStreak = 0;

  if (lastActiveDate === today || lastActiveDate === yesterday) {
    let activeDate = lastActiveDate;
    while (dateSet.has(activeDate)) {
      currentStreak += 1;
      const previousDate = new Date(`${activeDate}T00:00:00Z`);
      previousDate.setUTCDate(previousDate.getUTCDate() - 1);
      activeDate = previousDate.toISOString().slice(0, 10);
    }
  }

  let bestStreak = 0;
  let runningStreak = 0;
  let previousDateNumber: number | null = null;
  for (const date of dates) {
    const currentDateNumber = dateNumber(date);
    if (currentDateNumber === null) continue;

    runningStreak =
      previousDateNumber !== null && currentDateNumber === previousDateNumber + 1
        ? runningStreak + 1
        : 1;
    bestStreak = Math.max(bestStreak, runningStreak);
    previousDateNumber = currentDateNumber;
  }

  return {
    activeDates: dates,
    currentStreak,
    bestStreak,
    totalActiveDays: dates.length,
    activeToday: dateSet.has(today),
  };
}

function readActiveDates() {
  const raw = localStorage.getItem(activityStorageKey);
  return raw ? (JSON.parse(raw) as string[]) : [];
}

function readActivitySessions() {
  const raw = localStorage.getItem(activitySessionsStorageKey);
  return raw ? (JSON.parse(raw) as Record<string, number>) : {};
}

let snapshotRaw: string | null | undefined;
let progressSnapshot = emptyProgress;
let activitySessionsSnapshotRaw: string | null | undefined;
let activitySessionsSnapshot = emptyActivitySessions;

export function subscribeToLearningProgress(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener("ptick-progress-change", callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener("ptick-progress-change", callback);
  };
}

export function getLearningProgressSnapshot() {
  const raw = localStorage.getItem(activityStorageKey);
  if (raw === snapshotRaw) return progressSnapshot;

  snapshotRaw = raw;
  progressSnapshot = deriveLearningProgress(raw ? (JSON.parse(raw) as string[]) : []);
  return progressSnapshot;
}

export function getLearningProgressServerSnapshot() {
  return emptyProgress;
}

export function getLearningActivitySessionsSnapshot() {
  const sessionsRaw = localStorage.getItem(activitySessionsStorageKey);
  const datesRaw = localStorage.getItem(activityStorageKey);
  const raw = `${sessionsRaw || ""}\n${datesRaw || ""}`;
  if (raw === activitySessionsSnapshotRaw) return activitySessionsSnapshot;

  activitySessionsSnapshotRaw = raw;
  const sessions = sessionsRaw
    ? (JSON.parse(sessionsRaw) as Record<string, number>)
    : {};
  const activeDates = datesRaw ? (JSON.parse(datesRaw) as string[]) : [];
  for (const date of activeDates) {
    sessions[date] ??= 1;
  }
  activitySessionsSnapshot = sessions;
  return activitySessionsSnapshot;
}

export function getLearningActivitySessionsServerSnapshot() {
  return emptyActivitySessions;
}

export function recordLearningDay() {
  const activeDates = readActiveDates();
  const today = getLocalDateKey();
  if (!activeDates.includes(today)) {
    activeDates.push(today);
    localStorage.setItem(activityStorageKey, JSON.stringify(activeDates));
  }
  const activitySessions = readActivitySessions();
  activitySessions[today] = (activitySessions[today] || 0) + 1;
  localStorage.setItem(
    activitySessionsStorageKey,
    JSON.stringify(activitySessions),
  );
  window.dispatchEvent(new Event("ptick-progress-change"));
}

export function recordLearningSession(video: LearningSession) {
  const raw = localStorage.getItem("ptick-learning-sessions");
  const sessions = raw ? (JSON.parse(raw) as LearningSession[]) : [];
  if (!sessions.some((session) => session.id === video.id)) {
    sessions.push({ id: video.id, title: video.title });
    localStorage.setItem("ptick-learning-sessions", JSON.stringify(sessions));
    window.dispatchEvent(new Event("ptick-session-change"));
  }
}

export const learningVideos: LearningVideo[] = [
  {
    id: "rfscVS0vtbw",
    title: "Learn Python - Full Course for Beginners",
    topic: "Python",
    channel: "freeCodeCamp.org",
  },
  {
    id: "JMUxmLyrhSk",
    title: "Artificial Intelligence Full Course",
    topic: "AI",
    channel: "edureka!",
  },
  {
    id: "i_LwzRVP7bg",
    title: "Machine Learning for Everybody - Full Course",
    topic: "AI",
    channel: "freeCodeCamp.org",
  },
];
