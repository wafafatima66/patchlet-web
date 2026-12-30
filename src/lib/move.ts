import { JournalInfo, api, authHeader } from "./api";
import type { Page } from "./types";

// One-time move of a person's journal from Firestore (used until version 2.0) to Patchlet's own server.
// It runs the first time they open this version. Plain web requests, so the Firestore library isn't needed any more.
const BASE = `https://firestore.googleapis.com/v1/projects/${process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID}/databases/(default)/documents`;

type Value = { stringValue?: string; integerValue?: string; doubleValue?: number; booleanValue?: boolean; nullValue?: null; arrayValue?: { values?: Value[] }; mapValue?: { fields?: Fields } };
type Fields = Record<string, Value>;
interface Doc {
  name: string;
  fields?: Fields;
}

const read = (v: Value): unknown => {
  if (v.stringValue !== undefined) return v.stringValue;
  if (v.integerValue !== undefined) return Number(v.integerValue);
  if (v.doubleValue !== undefined) return v.doubleValue;
  if (v.booleanValue !== undefined) return v.booleanValue;
  if (v.arrayValue) return (v.arrayValue.values ?? []).map(read);
  if (v.mapValue) return readAll(v.mapValue.fields);
  return null;
};
const readAll = (f: Fields = {}) => Object.fromEntries(Object.entries(f).map(([k, v]) => [k, read(v)]));
const idOf = (d: Doc) => d.name.split("/").pop() as string;

async function fire(method: string, path: string, body?: unknown): Promise<Record<string, unknown> | null> {
  const res = await fetch(`${BASE}/${path}`, { method, headers: { ...(await authHeader()), ...(body ? { "Content-Type": "application/json" } : {}) }, body: body ? JSON.stringify(body) : undefined });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`old storage answered ${res.status}`);
  return res.json();
}

async function* oldPages(uid: string, mask = ""): AsyncGenerator<Doc> {
  let token = "";
  do {
    const r = await fire("GET", `users/${uid}/pages?pageSize=${mask ? 100 : 8}${mask}${token ? `&pageToken=${encodeURIComponent(token)}` : ""}`);
    for (const d of (r?.documents as Doc[] | undefined) ?? []) yield d;
    token = (r?.nextPageToken as string | undefined) ?? "";
  } while (token);
}

const KEY = (uid: string) => `patchlet.moved.${uid}`;

export async function moveFromFirestore(uid: string): Promise<void> {
  try {
    if (localStorage.getItem(KEY(uid))) return;
  } catch {}
  const old = (await fire("GET", `users/${uid}`)) as Doc | null;
  const profile = readAll(old?.fields) as { avatar?: string; order?: string[]; movedAt?: number };
  // movedAt: another device did it already. Doing it twice could bring back pages deleted since.
  if (!profile.movedAt) {
    const here = await api<JournalInfo>("GET", "/journal");
    let count = 0;
    for await (const d of oldPages(uid)) {
      const id = idOf(d);
      const { preview, items, kind, date, updated, id: _id, ...meta } = readAll(d.fields) as unknown as Page & { preview?: string };
      void _id;
      count++;
      const stamp = updated ?? 1;
      if (here.pages[id] !== undefined && here.pages[id] >= stamp) continue;
      try {
        await api("PUT", `/journal/pages/${id}`, { kind: kind ?? "day", ...(date ? { date } : {}), updated: stamp, meta, ...(preview ? { preview } : { items: items ?? [] }) });
      } catch (e) {
        // 400, 409, 413, 422: this page can't or needn't be moved. Anything else: stop, and try again next time.
        if (![400, 409, 413, 422].includes((e as { status?: number }).status ?? 0)) throw e;
      }
    }
    const extra: Record<string, unknown> = {};
    if (!here.avatar && profile.avatar) extra.avatar = profile.avatar;
    if (!here.order.length && profile.order?.length) extra.order = profile.order;
    if (Object.keys(extra).length) await api("PUT", "/journal", extra).catch(() => undefined);
    if (old || count) await fire("PATCH", `users/${uid}?updateMask.fieldPaths=movedAt`, { fields: { movedAt: { integerValue: String(Date.now()) } } });
  }
  try {
    localStorage.setItem(KEY(uid), "1");
  } catch {}
}

// used when someone deletes their account: the old copy goes too
export async function deleteOldCopy(uid: string): Promise<void> {
  const ids: string[] = [];
  for await (const d of oldPages(uid, "&mask.fieldPaths=updated")) ids.push(idOf(d));
  await Promise.all(ids.map((id) => fire("DELETE", `users/${uid}/pages/${id}`)));
  await fire("DELETE", `users/${uid}`);
}
