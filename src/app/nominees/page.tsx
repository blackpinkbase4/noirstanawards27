"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Lock, Search, Share2, Sparkles, Vote } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { NOIR_STAN_CATEGORIES } from "@/lib/categories";
import { fetchNominees, NomineeRecord } from "@/lib/dataService";
import { useShowSettings } from "@/lib/showState";

export default function NomineesPage() {
  const { settings, hydrated } = useShowSettings();
  const [activeCategoryId, setActiveCategoryId] = useState(NOIR_STAN_CATEGORIES[0].id);
  const [searchQuery, setSearchQuery] = useState("");
  const [nominees, setNominees] = useState<NomineeRecord[]>([]);

  useEffect(() => {
    fetchNominees().then(setNominees);
  }, []);

  const activeCategory =
    NOIR_STAN_CATEGORIES.find((c) => c.id === activeCategoryId) || NOIR_STAN_CATEGORIES[0];

  const isRosterUnlocked =
    settings.nominees_visible || settings.voting_open || settings.winners_published;

  const handleShareCategory = () => {
    const text = `Nominations are open for ${activeCategory.title} at NSAwards '27!`;
    window.open(
      `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(
        "https://NSAwards27.pages.dev"
      )}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  if (hydrated && !isRosterUnlocked) {
    return (
      <div className="min-h-screen flex flex-col bg-[#120609] text-white">
        <Navbar />
        <main className="flex-1 max-w-2xl w-full mx-auto py-24 px-4 text-center space-y-6 flex flex-col items-center justify-center">
          <div className="w-16 h-16 rounded-full bg-[#FBBF24]/15 border border-[#FBBF24]/40 flex items-center justify-center text-[#FBBF24]">
            <Lock className="w-8 h-8" />
          </div>
          <div className="space-y-2">
            <h1 className="text-3xl sm:text-4xl font-display font-extrabold uppercase text-white tracking-tight">
              Official Nominees Coming Soon
            </h1>
            <p className="text-xs sm:text-sm text-white/70 font-mono max-w-md mx-auto">
              Submissions are currently under review. The 2027 nominee roster is hidden until opened by Admin!
            </p>
          </div>
          {settings.nominations_open && (
            <Link
              href="/nominate"
              className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full bg-[#FBBF24] hover:bg-[#F59E0B] text-[#120609] font-display font-extrabold text-xs uppercase tracking-widest"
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

  return (
    <div className="min-h-screen flex flex-col bg-[#120609] text-white">
      <Navbar />

      <main className="flex-1 space-y-10 py-10 px-4 sm:px-6 lg:px-8 max-w-7xl w-full mx-auto">
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-2 px-4 py-1 rounded-full bg-[#FFFFFF]/15 border border-[#FFFFFF]/40 text-[#FFFFFF] font-mono text-xs font-bold uppercase tracking-widest">
            <Sparkles className="w-3.5 h-3.5" />
            <span>2027 OFFICIAL ROSTER</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-display font-extrabold uppercase text-white tracking-tight">
            THE <span className="text-[#FBBF24]">NOMINEES</span>
          </h1>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-3 scrollbar-thin">
          {NOIR_STAN_CATEGORIES.map((cat) => {
            const isActive = cat.id === activeCategoryId;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveCategoryId(cat.id)}
                className={`px-4 py-2 rounded-full font-mono text-xs font-bold uppercase tracking-wider whitespace-nowrap transition-all border ${
                  isActive
                    ? "bg-[#FBBF24] hover:bg-[#F59E0B] text-[#120609] border-[#FBBF24]"
                    : "bg-[#1D0A10] text-white/70 border-white/15 hover:text-white"
                }`}
              >
                #{cat.num} {cat.title}
              </button>
            );
          })}
        </div>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-[#1D0A10] p-5 rounded-2xl border border-white/15">
          <div>
            <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#E4E4E7]">
              CATEGORY #{activeCategory.num}
            </span>
            <h2 className="font-display font-extrabold text-2xl sm:text-3xl uppercase text-white">
              {activeCategory.title}
            </h2>
            <p className="font-mono text-xs text-white/65 mt-0.5">{activeCategory.description}</p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <div className="relative w-full sm:w-56">
              <Search className="w-4 h-4 text-white/45 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search nominee..."
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#120609] border border-white/20 text-white placeholder-white/40 font-mono text-xs focus:outline-none focus:border-[#FFFFFF]"
              />
            </div>

            <button
              type="button"
              onClick={handleShareCategory}
              className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 font-mono text-xs font-bold uppercase flex items-center gap-1.5"
            >
              <Share2 className="w-3.5 h-3.5 text-[#FFFFFF]" />
              <span>Share</span>
            </button>
          </div>
        </div>

        {(() => {
          const catNominees = nominees.filter(
            (n) =>
              n.category_id === activeCategory.id &&
              (!searchQuery.trim() ||
                n.handle.toLowerCase().includes(searchQuery.toLowerCase()) ||
                n.display_name.toLowerCase().includes(searchQuery.toLowerCase()))
          );

          if (catNominees.length === 0) {
            return (
              <div className="py-16 px-6 rounded-3xl bg-[#1D0A10] border border-white/15 text-center space-y-5">
                <Sparkles className="w-10 h-10 text-[#FBBF24] mx-auto" />
                <div className="space-y-2">
                  <h3 className="font-display font-extrabold text-2xl uppercase text-white">
                    Nominees Being Collected
                  </h3>
                  <p className="font-mono text-xs text-white/70 max-w-md mx-auto">
                    No 2027 finalists are locked for {activeCategory.title} yet.
                  </p>
                </div>
                {settings.nominations_open && (
                  <Link
                    href="/nominate"
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#FBBF24] hover:bg-[#F59E0B] text-[#120609] font-display font-extrabold text-xs uppercase tracking-wider"
                  >
                    <Vote className="w-3.5 h-3.5" />
                    <span>Submit a Nomination</span>
                  </Link>
                )}
              </div>
            );
          }

          return (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {catNominees.map((nom) => (
                <div
                  key={nom.id}
                  className="p-4 rounded-2xl bg-[#1D0A10] border border-white/15 hover:border-[#FBBF24]/70 transition-all flex items-center gap-3.5"
                >
                  <div className="w-14 h-14 rounded-xl bg-[#120609] border border-white/15 overflow-hidden shrink-0 flex items-center justify-center">
                    {nom.photo_url ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img src={nom.photo_url} alt={nom.display_name} className="w-full h-full object-cover" />
                    ) : (
                      <Sparkles className="w-5 h-5 text-[#FBBF24]" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="font-display font-bold text-base text-white truncate">{nom.display_name}</p>
                    <p className="font-mono text-xs text-[#FBBF24] truncate">{nom.handle}</p>
                  </div>
                </div>
              ))}
            </div>
          );
        })()}
      </main>

      <Footer />
    </div>
  );
}
