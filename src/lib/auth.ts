"use client";
import {
  EmailAuthProvider,
  createUserWithEmailAndPassword,
  deleteUser,
  onAuthStateChanged,
  reauthenticateWithCredential,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from "firebase/auth";
import { useEffect, useState } from "react";
import { setActivityUser } from "./activity";
import { track } from "./analytics";
import { ApiError, JournalInfo, api, closeApi } from "./api";
import { fbAuth, firebaseReady } from "./firebase";
import { deleteOldCopy } from "./move";
import { clearAllLocal, getName, setName, setScope } from "./store";

export interface Session {
  status: "loading" | "out" | "in";
  uid: string | null;
  name: string;
  email: string;
  photoURL: string;
  local: boolean; // true when Firebase isn't configured
}

let state: Session = { status: "loading", uid: null, name: "", email: "", photoURL: "", local: !firebaseReady };
const listeners = new Set<() => void>();
const publish = (s: Partial<Session>) => {
  state = { ...state, ...s };
  listeners.forEach((l) => l());
};
let started = false;

function start() {
  if (started || typeof window === "undefined") return;
  started = true;
  if (!firebaseReady) {
    setScope("local");
    const n = getName();
    publish({ status: n ? "in" : "out", name: n, uid: null, local: true });
    return;
  }
  onAuthStateChanged(fbAuth(), (u) => {
    if (u) {
      setScope(u.uid);
      publish({ status: "in", uid: u.uid, name: u.displayName || u.email?.split("@")[0] || "friend", email: u.email ?? "", photoURL: u.photoURL ?? "", local: false });
      // the name and the small profile picture are saved on the account
      setActivityUser(u.uid);
      void api<JournalInfo>("GET", "/journal")
        .then((j) => {
          if (j.avatar) publish({ photoURL: j.avatar });
          if (u.displayName && u.displayName !== j.name) return api("PUT", "/journal", { name: u.displayName });
        })
        .catch(() => undefined);
    } else {
      setScope("local");
      setActivityUser(null);
      publish({ status: "out", uid: null, name: "", email: "", photoURL: "", local: false });
    }
  });
}

export function useSession(): Session {
  const [, tick] = useState(0);
  useEffect(() => {
    start();
    const l = () => tick((n) => n + 1);
    listeners.add(l);
    l();
    return () => {
      listeners.delete(l);
    };
  }, []);
  return state;
}

export const friendlyAuthError = (e: unknown): string => {
  if (e instanceof ApiError) return e.status ? e.message : "No internet connection.";
  const code = (e as { code?: string })?.code ?? "";
  if (code.includes("invalid-email")) return "That email doesn't look right.";
  if (code.includes("email-already-in-use")) return "An account with this email already exists. Try logging in.";
  if (code.includes("weak-password")) return "Use a password with at least 6 characters.";
  if (code.includes("invalid-credential") || code.includes("wrong-password") || code.includes("user-not-found")) return "Email or password is wrong.";
  if (code.includes("too-many-requests")) return "Too many tries. Wait a minute and try again.";
  if (code.includes("network")) return "No internet connection.";
  if (code.includes("requires-recent-login")) return "Please log in again first, then retry.";
  return "Something went wrong. Please try again.";
};

export async function signUp(name: string, email: string, password: string) {
  const cred = await createUserWithEmailAndPassword(fbAuth(), email.trim(), password);
  await updateProfile(cred.user, { displayName: name.trim() });
  await api("PUT", "/journal", { name: name.trim() }).catch(() => undefined); // sent again the next time the app opens
  publish({ name: name.trim() });
  track("sign_up", { method: "email" });
}

export const signIn = (email: string, password: string) => signInWithEmailAndPassword(fbAuth(), email.trim(), password).then((r) => {
  track("login", { method: "email" });
  return r;
});
export const resetPassword = (email: string) => sendPasswordResetEmail(fbAuth(), email.trim());
export const logout = () => (firebaseReady ? signOut(fbAuth()) : Promise.resolve());

// local mode (no Firebase): just remember the name
export function setLocalName(n: string) {
  setName(n);
  publish({ status: "in", name: n.trim() });
}

export async function changeName(n: string) {
  const name = n.trim();
  if (!name) return;
  if (!firebaseReady || !fbAuth().currentUser) return setLocalName(name);
  await updateProfile(fbAuth().currentUser!, { displayName: name });
  await api("PUT", "/journal", { name }).catch(() => undefined); // sent again the next time the app opens
  publish({ name });
}

// centre-crops to a 320px square JPEG
async function squarePhoto(file: File): Promise<string> {
  const bmp = await createImageBitmap(file);
  const s = Math.min(bmp.width, bmp.height);
  const c = document.createElement("canvas");
  c.width = c.height = 320;
  c.getContext("2d")!.drawImage(bmp, (bmp.width - s) / 2, (bmp.height - s) / 2, s, s, 0, 0, 320, 320);
  return c.toDataURL("image/jpeg", 0.88);
}

const AVATAR_LOCAL = "patchlet.avatar.local";

export async function changeAvatar(file: File) {
  const data = await squarePhoto(file);
  const u = firebaseReady ? fbAuth().currentUser : null;
  if (!u) {
    try {
      localStorage.setItem(AVATAR_LOCAL, data);
    } catch {}
    publish({ photoURL: data });
    return;
  }
  await api("PUT", "/journal", { avatar: data });
  publish({ photoURL: data });
}

export function loadLocalAvatar() {
  try {
    const a = localStorage.getItem(AVATAR_LOCAL);
    if (a && !state.photoURL) publish({ photoURL: a });
  } catch {}
}

export async function deleteAccount(password: string) {
  const u = fbAuth().currentUser;
  if (!u || !u.email) throw new Error("not signed in");
  await reauthenticateWithCredential(u, EmailAuthProvider.credential(u.email, password));
  // Everything saved goes first, while the login still works. If that fails, the account stays, so nothing is left behind.
  closeApi(true);
  try {
    await api("DELETE", "/journal");
    await deleteOldCopy(u.uid).catch(() => undefined);
    await deleteUser(u);
  } finally {
    closeApi(false);
  }
  await clearAllLocal();
}
