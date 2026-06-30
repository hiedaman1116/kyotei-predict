"use client";

import { useState } from "react";
import { RaceCard } from "./RaceCard";
import type { RaceListItem } from "../lib/queries";

export function StadiumAccordion({
  stadiumNumber,
  stadiumName,
  races,
  date,
}: {
  stadiumNumber: number;
  stadiumName: string;
  races: RaceListItem[];
  date: string;
}) {
  const [open, setOpen] = useState(false);

  const topPicks = races.filter((r) => r.top_pick_boat_number != null).length;
  const resultCount = races.filter((r) => r.status === "result_available").length;

  return (
    <div className="rounded-xl overflow-hidden shadow-lg" style={{background: "rgba(255,255,255,0.07)", backdropFilter: "blur(8px)", border: "1px solid rgba(255,255,255,0.12)"}}>
      <button
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between px-4 py-3 text-left"
      >
        <div className="flex items-center gap-3">
          <span className="text-base font-bold text-white">{stadiumName}</span>
          <span className="text-xs text-slate-400">{races.length}R</span>
          {topPicks > 0 && (
            <span className="text-xs text-blue-300 font-medium">予想{topPicks}R</span>
          )}
          {resultCount > 0 && (
            <span className="text-xs text-emerald-400 font-medium">結果{resultCount}R</span>
          )}
        </div>
        <span className="text-slate-400 text-lg">{open ? "▲" : "▼"}</span>
      </button>

      {open && (
        <div className="border-t border-white/10 px-4 py-3 space-y-2">
          {races.map((race) => (
            <RaceCard key={race.id} race={race} date={date} />
          ))}
        </div>
      )}
    </div>
  );
}
