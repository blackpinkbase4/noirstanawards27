"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Lock, Radio, Sparkles, Trophy } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { NOIR_STAN_CATEGORIES } from "@/lib/categories";
import { fetchWinners, WinnerRecord } from "@/lib/dataService";
import { useShowSettings } from "@/lib/showState";

export default function WinnersPage() {
  const { settings, hydrated } = useShowSettings();
  const [winners, setWinners] = useState<WinnerRecord[]>([]);

  useEffect(() => {
    fetchWinners().then(setWinners);
  }, []);

  if (!hydrated || !settings.winners_published || settings.ceremony_mode === "countdown") {
    return (
      <div className="min-h-screen flex flex-col bg-[#120609] text-white relative">
        <Navbar />
        <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-20 flex flex-col items-center justify-center text-center space-y-8">
          <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-[#FBBF24] to-zinc-300 p-[2px] shadow-[0_0_40px_rgba(251,191,36,0.4)]">
            <div className="w-full h-full rounded-[22px] bg-[#120609] flex items-center justify-center text-[#E4E4E7]">
              <Lock className="w-9 h-9" />
            </div>
          </div>

          <div className="space-y-3">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#E4E4E7]/15 border border-[#E4E4E7]/40 text-[#E4E4E7] font-mono text-xs font-bold uppercase tracking-widest">
              <Trophy className="w-3.5 h-3.5" />
              <span>2027 CEREMONY SEALED</span>
            </div>
            <h1 className="text-4xl sm:text-6xl font-display font-extrabold uppercase text-white tracking-tight">
              THE 2027 WINNERS ARE <span className="text-[#FBBF24]">UNDER WRAPS</span>
            </h1>
            <p className="text-xs sm:text-sm text-white/70 font-mono max-w-lg mx-auto leading-relaxed">
              Winners are sealed by Admin until ceremony night. Submit nominations or check back when the show goes live!
            </p>
          </div>

          {settings.nominations_open && (
            <Link
              href="/nominate"
              className="inline-flex items-center gap-2 px-8 py-4 rounded-full bg-[#FBBF24] hover:bg-[#F59E0B] text-[#120609] font-display font-extrabold text-xs uppercase tracking-widest"
            >
              <Sparkles className="w-4 h-4" />
              <span>Submit a Nomination</span>
            </Link>
          )}
        </main>
        <Footer />
      </div>
    );
  }

  if (settings.ceremony_mode === "live") {
    return (
      <div className="min-h-screen flex flex-col bg-[#120609] text-white">
        <Navbar />
        <main className="flex-1 max-w-4xl w-full mx-auto px-4 py-20 text-center space-y-6 flex flex-col items-center justify-center">
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-red-600/25 border border-red-500/60 text-red-300 font-mono text-xs font-bold uppercase">
            <Radio className="w-4 h-4 animate-pulse" />
            <span>LIVE PREMIERE BROADCAST</span>
          </span>
          <h1 className="font-display font-extrabold text-4xl sm:text-6xl uppercase">
            NOIR STAN AWARDS &apos;27 LIVE
          </h1>
          <p className="font-mono text-xs text-white/70 max-w-md">
            Waiting for 2027 category winners to be crowned in Admin Desk.
          </p>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#120609] text-white">
      <Navbar />
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-14 space-y-10">
        <div className="text-center space-y-3">
          <Trophy className="w-12 h-12 text-[#FBBF24] mx-auto" />
          <h1 className="font-display font-extrabold text-4xl sm:text-6xl uppercase">
            2027 HALL OF FAME
          </h1>
          <p className="font-mono text-xs text-white/70 max-w-md mx-auto">
            {winners.length === 0
              ? "Hall of Fame is unlocked — crown winners in Admin Desk to display them here."
              : "Official 2027 NSAwards Champions"}
          </p>
        </div>

        {winners.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {winners.map((w) => {
              const cat = NOIR_STAN_CATEGORIES.find((c) => c.id === w.category_id);
              return (
                <div
                  key={w.category_id}
                  className="p-5 rounded-2xl bg-[#1D0A10] border border-[#FBBF24]/50 shadow-[0_0_25px_rgba(251,191,36,0.15)] space-y-3"
                >
                  <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#FBBF24]">
                    #{cat?.num || "27"} • {cat?.title || w.category_id}
                  </span>
                  <div className="flex items-center gap-3.5">
                    <div className="w-14 h-14 rounded-xl bg-[#120609] border border-white/15 overflow-hidden shrink-0 flex items-center justify-center">
                      {w.photo_url ? (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img src={w.photo_url} alt={w.display_name} className="w-full h-full object-cover" />
                      ) : (
                        <Trophy className="w-6 h-6 text-[#FBBF24]" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="font-display font-bold text-lg text-white truncate">{w.display_name}</p>
                      <p className="font-mono text-xs text-[#FBBF24] truncate">{w.handle}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
