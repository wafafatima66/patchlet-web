"use client";
import { useEffect, useState, type FormEvent } from "react";
import { API, authHeader } from "@/lib/api";
import { useSession } from "@/lib/auth";
import { isNative } from "@/lib/native";

const KINDS = [
  ["question", "Question"],
  ["problem", "Problem"],
  ["idea", "Idea"],
] as const;

// what helps with fixing a problem: the app's version and the kind of phone. Shown to the person before they send it.
async function about(): Promise<{ source: string; app_version?: string; device: string }> {
  const ua = navigator.userAgent;
  const android = ua.match(/Android ([\d.]+)(?:; ([^;)]+))?/);
  const device = android ? `${(android[2] ?? "").replace(/ Build.*| wv$/g, "").trim() || "Android phone"}, Android ${android[1]}` : /iPhone|iPad/.test(ua) ? "iPhone or iPad" : /Windows/.test(ua) ? "Windows" : /Mac/.test(ua) ? "Mac" : "Other";
  if (!isNative()) return { source: "website", device };
  const { App } = await import("@capacitor/app");
  const v = await App.getInfo().catch(() => null);
  return { source: "app", app_version: v ? `${v.version} (${v.build})`.slice(0, 32) : undefined, device: device.slice(0, 200) };
}

export default function ContactForm() {
  const s = useSession();
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState("");
  const [kind, setKind] = useState<(typeof KINDS)[number][0]>("question");
  const [info, setInfo] = useState<Awaited<ReturnType<typeof about>> | null>(null);
  useEffect(() => {
    void about().then(setInfo);
  }, []);

  const send = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const body = JSON.stringify({ ...Object.fromEntries(new FormData(event.currentTarget)), kind, ...info });
    setState("sending");
    setError("");
    try {
      // the login is optional: without it the message still arrives, only not linked to an account
      const auth = await authHeader().catch(() => ({}));
      const res = await fetch(`${API}/contact`, { method: "POST", headers: { ...auth, "Content-Type": "application/json" }, body });
      if (res.ok) return setState("sent");
      setError((await res.json()).error ?? "Your message couldn't be sent. Please try again.");
    } catch {
      setError("Your message couldn't be sent. Check your connection and try again.");
    }
    setState("idle");
  };

  if (state === "sent")
    return (
      <p role="status" className="contact-done">
        Thank you! We got your message.
      </p>
    );
  return (
    <form onSubmit={send} className="contact-form">
      <div className="pills" role="radiogroup" aria-label="What is it about?">
        {KINDS.map(([k, l]) => (
          <button key={k} type="button" role="radio" aria-checked={kind === k} className={kind === k ? "on" : ""} onClick={() => setKind(k)}>
            {l}
          </button>
        ))}
      </div>
      <label>
        Name
        <input key={`n${s.name}`} name="name" autoComplete="name" maxLength={200} defaultValue={s.name} />
      </label>
      <label>
        Email
        <input key={`e${s.email}`} name="email" type="email" autoComplete="email" maxLength={254} required defaultValue={s.email} />
      </label>
      <label>
        Message
        <textarea name="message" rows={5} maxLength={5000} required placeholder={kind === "problem" ? "What happened, and what were you doing just before?" : kind === "idea" ? "What would make Patchlet better?" : ""} />
      </label>
      {/* People never see this field; only bots fill it in */}
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ position: "absolute", left: "-9999px" }} />
      {info && <p className="contact-info">Sent with your message: {[info.app_version && `Patchlet ${info.app_version}`, info.device].filter(Boolean).join(", ")}</p>}
      {error && (
        <p role="alert" className="contact-error">
          {error}
        </p>
      )}
      <button className="btn primary" disabled={state === "sending"}>
        {state === "sending" ? "Sending..." : "Send message"}
      </button>
    </form>
  );
}
