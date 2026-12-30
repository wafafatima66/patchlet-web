import { fbAuth, firebaseReady } from "./firebase";

// Patchlet's own server: journals, streaks, downloads, leaderboard and messages.
// Firebase is only used to log in; its token proves who is asking. Full list: patchlet-api.md in the server project.
export const API = "https://sidebusiness-ai-agent.fatimaamir.com/api/v1/patchlet";

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number, // 0 = the server couldn't be reached
  ) {
    super(message);
  }
}

// set while an account is being deleted: a late request would create an empty person again
let closed = false;
export const closeApi = (v: boolean) => {
  closed = v;
};

export async function authHeader(fresh = false): Promise<Record<string, string>> {
  const u = firebaseReady ? fbAuth().currentUser : null;
  if (!u) return {};
  return { Authorization: `Bearer ${await u.getIdToken(fresh)}` };
}

export async function api<T>(method: string, path: string, body?: unknown, retry = false): Promise<T> {
  if (closed && !(method === "DELETE" && path === "/journal")) throw new ApiError("This account is being deleted.", 0);
  let res: Response;
  try {
    const auth = await authHeader(retry);
    if (!auth.Authorization) throw new ApiError("Please log in.", 401);
    res = await fetch(API + path, {
      method,
      headers: { ...auth, ...(body !== undefined && { "Content-Type": "application/json" }) },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch (e) {
    if (e instanceof ApiError) throw e;
    throw new ApiError("No internet right now. Your work is safe on this device and will back up later.", 0);
  }
  if (res.status === 401 && !retry) return api<T>(method, path, body, true); // the login was too old: renew it once
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new ApiError(data?.error ?? "Something went wrong. Try again later.", res.status);
  return data as T;
}

export interface JournalInfo {
  name: string;
  email: string;
  avatar: string | null;
  order: string[];
  pages: Record<string, number>; // page id -> last changed
}
