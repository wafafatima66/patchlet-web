import { ApiError, JournalInfo, api } from "./api";
import { moveFromFirestore } from "./move";
import { clearDeleted, readDeleted } from "./store";
import { Book, Page } from "./types";

// Cloud backup on Patchlet's own server, kept tiny on purpose:
//  - every page is saved as ONE picture (WebP) plus a few small fields
//  - the photos people add are NEVER uploaded; they only live on the device that made the page, so it stays editable there
//  - opening the app costs one small request, plus one for each page that changed on another device
// A page that arrives from the cloud is a picture (page.flat): it can be flipped, exported and shared on any device.

const SYNCED = (uid: string) => `patchlet.synced3.${uid}`;
const ORDER = (uid: string) => `patchlet.order3.${uid}`;
const readSynced = (uid: string): Record<string, number> => {
  try {
    return JSON.parse(localStorage.getItem(SYNCED(uid)) ?? "{}");
  } catch {
    return {};
  }
};
const writeSynced = (uid: string, m: Record<string, number>) => {
  try {
    localStorage.setItem(SYNCED(uid), JSON.stringify(m));
  } catch {}
};

type Remote = { id: string; kind: Page["kind"]; date: string | null; updated: number; meta?: Partial<Page>; preview?: string; items?: Page["items"] };
// pages saved by older versions still have their items; new ones have a picture
const toPage = (r: Remote): Page => ({
  bg: "cream",
  ...r.meta,
  id: r.id,
  kind: r.kind,
  ...(r.date ? { date: r.date } : {}),
  updated: r.updated,
  items: r.preview ? [] : (r.items ?? []),
  ...(r.preview ? { flat: r.preview } : {}),
});

let known: { uid: string; pages: Record<string, number> } | null = null; // what the server has, from the last look

export async function pullAndMerge(uid: string, local: Book): Promise<Book> {
  // a very big journal may need more than one visit to move: it carries on where it stopped
  await Promise.race([moveFromFirestore(uid).catch(() => undefined), new Promise((r) => setTimeout(r, 10000))]);
  const info = await api<JournalInfo>("GET", "/journal");
  known = { uid, pages: { ...info.pages } };
  const gone = new Set(readDeleted(uid).map((d) => d.id));
  const byId = new Map(local.pages.map((p) => [p.id, p]));
  const synced = readSynced(uid);

  const want = Object.keys(info.pages).filter((id) => !gone.has(id) && (!byId.has(id) || info.pages[id] > (byId.get(id)?.updated ?? 0)));
  const fetched: Page[] = [];
  // a few at a time, so a new phone with a big journal doesn't send hundreds of requests at once
  const t0 = Date.now();
  for (let i = 0; i < want.length; i += 6) {
    if (Date.now() - t0 > 7000) break; // slow connection: keep what is here, the next look brings the rest
    let full = false;
    const got = await Promise.all(
      want.slice(i, i + 6).map((id) =>
        api<Remote>("GET", `/journal/pages/${id}`).catch((e) => {
          if (e instanceof ApiError && e.status === 404) return null; // deleted a moment ago
          if (e instanceof ApiError && e.status === 429) return (full = true), null; // enough for this minute
          throw e;
        }),
      ),
    );
    got.forEach((r) => r && fetched.push(toPage(r)));
    if (full) break;
  }
  // a page that was in the cloud before, isn't any more and wasn't changed here since: it was deleted on another device
  Array.from(byId.values()).forEach((lp) => {
    if (lp.kind === "day" && synced[lp.id] !== undefined && info.pages[lp.id] === undefined && (lp.updated ?? 0) <= synced[lp.id]) byId.delete(lp.id);
  });
  if (fetched.length === 0 && byId.size === local.pages.length) return local;

  fetched.forEach((rp) => {
    const lp = byId.get(rp.id);
    // never replace a page that is newer on this device
    if (!lp || (rp.updated ?? 0) > (lp.updated ?? 0)) {
      byId.set(rp.id, rp);
      synced[rp.id] = rp.updated ?? 0;
    }
  });
  writeSynced(uid, synced);

  const cover = byId.get("cover");
  const back = byId.get("back");
  const days = Array.from(byId.values()).filter((p) => p.kind !== "cover" && p.kind !== "back");
  const rank = (p: Page) => {
    const i = info.order.indexOf(p.id);
    return i >= 0 ? i : 10_000 + (p.date ? Date.parse(p.date) / 86400000 : 0);
  };
  days.sort((a, b) => rank(a) - rank(b));
  return { ...local, pages: [cover, ...days, back].filter((p): p is Page => !!p) };
}

export interface PushResult {
  error?: string; // plain-English reason when something could not be backed up
}

export function describeSyncError(e: unknown): string {
  if (e instanceof ApiError) return e.status === 413 ? "One page is too big to back up. Try removing a few heavy items from it." : e.message;
  if (/too large|too big/i.test(String((e as { message?: string })?.message ?? ""))) return "One page is too big to back up. Try removing a few heavy items from it.";
  return "Couldn't back up everything yet. It will try again.";
}

// Saves changed pages as pictures. A page that fails never blocks the others; it is retried next time.
export async function pushBook(uid: string, book: Book): Promise<PushResult> {
  const synced = readSynced(uid);
  const there = known?.uid === uid ? known.pages : {};
  let error: string | undefined;

  for (const d of readDeleted(uid)) {
    try {
      await api("DELETE", `/journal/pages/${d.id}`);
      delete there[d.id];
      clearDeleted(uid, [d.id]);
    } catch (e) {
      error = describeSyncError(e); // try again next time
    }
  }

  const { pageToWebp } = await import("./exporter");
  for (const p of book.pages) {
    if (p.flat) continue; // came from the cloud already as a picture
    const stamp = p.updated ?? (p.kind === "day" ? 1 : 0);
    if (stamp <= (synced[p.id] ?? 0)) continue;
    if (there[p.id] !== undefined && there[p.id] >= stamp) {
      if (there[p.id] === stamp) synced[p.id] = stamp; // the server has exactly this version
      continue;
    }
    try {
      const preview = await pageToWebp(p);
      const { items: _items, flat: _flat, id: _id, kind, date, updated: _updated, ...meta } = p;
      void [_items, _flat, _id, _updated];
      await api("PUT", `/journal/pages/${p.id}`, { kind: kind ?? "day", ...(date ? { date } : {}), updated: stamp, meta, preview });
      synced[p.id] = stamp;
      there[p.id] = stamp;
    } catch (e) {
      // 409: another device saved a newer version. The next pull brings it here.
      if (!(e instanceof ApiError && e.status === 409)) error = describeSyncError(e);
      if (e instanceof ApiError && (e.status === 0 || e.status === 429)) break; // no connection, or enough for this minute
    }
  }

  // pages nobody has touched yet (today's ready-made page) aren't in the cloud, so they aren't in the order either
  const order = book.pages.filter((p) => p.kind !== "day" || p.flat || synced[p.id] !== undefined).map((p) => p.id);
  const orderKey = order.join(",");
  let lastOrder = "";
  try {
    lastOrder = localStorage.getItem(ORDER(uid)) ?? "";
  } catch {}
  if (orderKey !== lastOrder) {
    try {
      await api("PUT", "/journal", { order });
      try {
        localStorage.setItem(ORDER(uid), orderKey);
      } catch {}
    } catch (e) {
      error = describeSyncError(e);
    }
  }
  writeSynced(uid, synced);
  return { error };
}
