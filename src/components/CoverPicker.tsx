"use client";
import React, { useMemo } from "react";
import { COVER_THEMES, CoverTheme, makeBack, makeCover } from "@/lib/cover";
import PageStatic from "./PageStatic";

// Pictures of every front cover (or end page) design, with your own name on them.
export default function CoverPicker({ kind, name, onPick }: { kind: "cover" | "back"; name: string; onPick: (t: CoverTheme) => void }) {
  const items = useMemo(() => COVER_THEMES.map((t) => ({ t, page: kind === "back" ? makeBack(name, t.id) : makeCover(name, t.id) })), [kind, name]);
  return (
    <div className="tplgrid">
      {items.map(({ t, page }) => (
        <button key={t.id} className="tpl" onClick={() => onPick(t.id)} title={t.label}>
          <PageStatic page={page} width={88} />
          <span>{t.label}</span>
        </button>
      ))}
    </div>
  );
}
