import { ApiError, api } from "./api";
import { dayKey, markToday, mergeStreakDays } from "./store";
import type { Book, Page } from "./types";

// Streak days and downloads. They are written on the device first and sent when there is a connection,
// so nothing is lost offline. The server ignores anything it already has.
export type DownloadKind = "image" | "pdf" | "book" | "print" | "share";
interface Queue {
  days: Record<string, number>; // day -> pages made on it so far
  sent: Record<string, number>;
  downloads: { event_id: string; day: string; kind: DownloadKind; pages: number }[];
}

let who = ""; // the signed-in person; empty means nothing is sent
export const setActivityUser = (uid: string | null) => {
  who = uid ?? "";
};
const KEY = () => `patchlet.activity.${who}`;
const load = (): Queue => {
  try {
    return { days: {}, sent: {}, downloads: [], ...JSON.parse(localStorage.getItem(KEY()) ?? "{}") };
  } catch {
    return { days: {}, sent: {}, downloads: [] };
  }
};
const save = (q: Queue) => {
  try {
    localStorage.setItem(KEY(), JSON.stringify(q));
  } catch {}
};

// a page counts once the person has changed it; the ready-made page of today alone doesn't
export const isMade = (p: Page) => p.kind === "day" && (p.items.length > 0 || !!p.flat) && p.updated !== 0;

export function recordBook(book: Book) {
  const day = dayKey(new Date());
  const count = book.pages.filter((p) => isMade(p) && p.date === day).length;
  if (!count) return;
  markToday();
  if (!who) return;
  const q = load();
  if ((q.days[day] ?? q.sent[day] ?? 0) >= count) return;
  q.days[day] = count;
  save(q);
  void flushActivity();
}

const newId = () => (typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`);
export function recordDownload(kind: DownloadKind, pages = 1) {
  if (!who) return;
  const q = load();
  q.downloads = [...q.downloads, { event_id: newId(), day: dayKey(new Date()), kind, pages }].slice(-200);
  save(q);
  void flushActivity();
}

let busy = false;
export async function flushActivity(): Promise<void> {
  if (busy || !who) return;
  busy = true;
  const me = who;
  // 400 and 422 mean the server will never take it (for example a day too long ago): drop it. Otherwise keep it for later.
  const send = async (path: string, body: unknown) => {
    try {
      await api("POST", path, body);
      return true;
    } catch (e) {
      return e instanceof ApiError && (e.status === 400 || e.status === 422);
    }
  };
  try {
    for (const [day, n] of Object.entries(load().days)) {
      if (!(await send("/activity/day", { day, pages_made: n })) || me !== who) return;
      const q = load();
      if (q.days[day] === n) delete q.days[day];
      q.sent = { [day]: n };
      save(q);
    }
    for (const d of load().downloads) {
      if (!(await send("/activity/download", d)) || me !== who) return;
      const q = load();
      save({ ...q, downloads: q.downloads.filter((x) => x.event_id !== d.event_id) });
    }
  } finally {
    busy = false;
  }
}

export interface Activity {
  current_streak: number;
  longest_streak: number;
  total_days: number;
  days: string[];
  downloads: Record<DownloadKind, number>;
}
// the server's view, with its days added to this device's streak
export async function getActivity(): Promise<Activity> {
  await flushActivity();
  const a = await api<Activity>("GET", `/activity?today=${dayKey(new Date())}`);
  mergeStreakDays(a.days);
  return a;
}

export interface Board {
  by: "current" | "longest";
  people: { rank: number; nickname: string; days: number }[];
  me: { rank: number | null; days: number; joined: boolean; nickname: string | null; nickname_blocked: boolean };
}
export const getBoard = (by: Board["by"]) => api<Board>("GET", `/leaderboard?by=${by}`);
export const joinBoard = (join: boolean, nickname?: string) => api<{ joined: boolean; nickname: string | null; nickname_blocked: boolean }>("PUT", "/leaderboard/me", { join, ...(nickname ? { nickname } : {}) });
