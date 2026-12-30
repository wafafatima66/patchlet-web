"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Activity, Board, getActivity, getBoard, joinBoard } from "@/lib/activity";
import { useSession } from "@/lib/auth";
import { dayKey, readStreak } from "@/lib/store";

// the longest run of days in a row
function longestRun(days: string[]): number {
  const all = new Set(days);
  let best = 0;
  all.forEach((d) => {
    const at = new Date(`${d}T12:00:00`);
    at.setDate(at.getDate() - 1);
    if (all.has(dayKey(at))) return; // not the start of a run
    let n = 0;
    at.setDate(at.getDate() + 1);
    while (all.has(dayKey(at))) {
      n++;
      at.setDate(at.getDate() + 1);
    }
    best = Math.max(best, n);
  });
  return best;
}
const plural = (n: number) => `${n} ${n === 1 ? "day" : "days"}`;

export default function StreakApp() {
  const s = useSession();
  const router = useRouter();
  const [days, setDays] = useState<string[]>([]);
  const [act, setAct] = useState<Activity | null>(null);
  const [by, setBy] = useState<Board["by"]>("current");
  const [board, setBoard] = useState<Board | null>(null);
  const [err, setErr] = useState("");
  const [nick, setNick] = useState("");
  const [nickErr, setNickErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [month, setMonth] = useState(() => new Date(new Date().getFullYear(), new Date().getMonth(), 1));

  useEffect(() => {
    if (s.status === "out") router.replace("/app/");
    if (s.status !== "in") return;
    setDays(readStreak().days);
    if (!s.uid) return;
    getActivity()
      .then((a) => {
        setAct(a);
        setDays(readStreak().days);
      })
      .catch(() => undefined);
  }, [s.status, s.uid, router]);

  const loadBoard = useCallback(() => {
    if (!s.uid) return;
    getBoard(by)
      .then((b) => {
        setBoard(b);
        setErr("");
        setNick((n) => n || b.me.nickname || "");
      })
      .catch((e) => setErr(e.message));
  }, [by, s.uid]);
  useEffect(loadBoard, [loadBoard]);

  const join = async (yes: boolean) => {
    setBusy(true);
    setNickErr("");
    try {
      await joinBoard(yes, yes ? nick.trim() : undefined);
      loadBoard();
    } catch (e) {
      setNickErr((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const cells = useMemo(() => {
    const first = month.getDay();
    const total = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
    return [...Array(first).fill(null), ...Array.from({ length: total }, (_, i) => new Date(month.getFullYear(), month.getMonth(), i + 1))] as (Date | null)[];
  }, [month]);

  if (s.status !== "in") return <div className="center-msg">Loading…</div>;

  const done = new Set(days);
  const today = dayKey(new Date());
  const current = readStreak().count;
  const longest = Math.max(act?.longest_streak ?? 0, longestRun(days));
  const total = Math.max(act?.total_days ?? 0, done.size);
  const move = (n: number) => setMonth((m) => new Date(m.getFullYear(), m.getMonth() + n, 1));
  const thisMonth = month.getFullYear() === new Date().getFullYear() && month.getMonth() === new Date().getMonth();
  const inMonth = cells.filter((d) => d && done.has(dayKey(d))).length;
  const me = board?.me;

  return (
    <div className="home profile">
      <header className="home-head">
        <Link href="/app/" className="btn round" aria-label="Back home">
          ‹
        </Link>
        <h2 className="sec" style={{ margin: 0 }}>
          Your streak
        </h2>
        <span style={{ width: 40 }} />
      </header>

      <section className="card streak-top">
        <div className="streak-now">
          <span aria-hidden="true">🔥</span>
          <b>{current}</b>
          <small>{current === 1 ? "day in a row" : "days in a row"}</small>
        </div>
        <div className="streak-more">
          <div>
            <b>{longest}</b>
            <small>longest streak</small>
          </div>
          <div>
            <b>{total}</b>
            <small>days in total</small>
          </div>
        </div>
        <p className="muted">{done.has(today) ? "Today is done. See you tomorrow!" : current ? "Make today’s page to keep your streak going." : "Make a page today to start a new streak."}</p>
      </section>

      <section className="card">
        <div className="cal-head">
          <button className="btn round" onClick={() => move(-1)} aria-label="Month before">
            ‹
          </button>
          <div>
            <b>{month.toLocaleDateString(undefined, { month: "long", year: "numeric" })}</b>
            <small>{plural(inMonth)}</small>
          </div>
          <button className="btn round" onClick={() => move(1)} disabled={thisMonth} aria-label="Month after">
            ›
          </button>
        </div>
        <div className="cal">
          {Array.from({ length: 7 }, (_, i) => (
            <i key={i}>{new Date(2023, 0, 1 + i).toLocaleDateString(undefined, { weekday: "narrow" })}</i>
          ))}
          {cells.map((d, i) => {
            if (!d) return <span key={i} />;
            const k = dayKey(d);
            return (
              <span key={i} className={`${done.has(k) ? "done" : ""} ${k === today ? "today" : ""}`} aria-label={`${k}${done.has(k) ? ", page made" : ""}`}>
                {d.getDate()}
              </span>
            );
          })}
        </div>
      </section>

      {act && (
        <section className="card">
          <b>Pages you saved</b>
          <div className="dl-row">
            {([["image", "Images"], ["pdf", "PDFs"], ["book", "Books"], ["print", "Prints"], ["share", "Shares"]] as const).map(([k, l]) => (
              <div key={k}>
                <b>{act.downloads[k] ?? 0}</b>
                <small>{l}</small>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="card">
        <div className="board-head">
          <b>Leaderboard</b>
          {s.uid && (
            <div className="pills" role="tablist">
              {([["current", "Right now"], ["longest", "All time"]] as const).map(([k, l]) => (
                <button key={k} role="tab" aria-selected={by === k} className={by === k ? "on" : ""} onClick={() => setBy(k)}>
                  {l}
                </button>
              ))}
            </div>
          )}
        </div>
        {!s.uid ? (
          <p className="muted">Create a free account to see the leaderboard.</p>
        ) : !board ? (
          <p className="muted">{err || "Loading…"}</p>
        ) : (
          <>
            {board.people.length === 0 && <p className="muted">Nobody is here yet. Be the first!</p>}
            <ol className="board">
              {board.people.map((p) => (
                <li key={p.nickname} className={me?.joined && p.nickname === me.nickname ? "me" : ""}>
                  <span className={`rank r${p.rank}`}>{p.rank}</span>
                  <b>{p.nickname}</b>
                  <span>🔥 {plural(p.days)}</span>
                </li>
              ))}
            </ol>
            {me?.joined ? (
              <div className="board-me">
                <p>
                  {me.rank ? (
                    <>
                      You’re <b>number {me.rank}</b> with {plural(me.days)}, as <b>{me.nickname}</b>.
                    </>
                  ) : (
                    <>
                      You’ve joined as <b>{me.nickname}</b>. Make a page to get a place.
                    </>
                  )}
                </p>
                <button className="linklike" disabled={busy} onClick={() => join(false)}>
                  Leave the leaderboard
                </button>
              </div>
            ) : (
              <form
                className="board-join"
                onSubmit={(e) => {
                  e.preventDefault();
                  void join(true);
                }}
              >
                <p>{me?.nickname_blocked ? "Your nickname was hidden. Please choose another one to join again." : "Want to join? Pick a nickname. Everyone in Patchlet can see it, so don’t use your full name."}</p>
                <div className="row-input">
                  <input value={nick} onChange={(e) => setNick(e.target.value)} minLength={2} maxLength={20} required placeholder="Nickname" aria-label="Nickname" />
                  <button className="btn primary" disabled={busy || nick.trim().length < 2}>
                    Join
                  </button>
                </div>
              </form>
            )}
            {nickErr && (
              <p role="alert" className="contact-error">
                {nickErr}
              </p>
            )}
          </>
        )}
      </section>
    </div>
  );
}
