"use client";

import React, { Suspense, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Lock,
  Minus,
  Plus,
  Sparkles,
  Vote,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { NOIR_STAN_CATEGORIES } from "@/lib/categories";
import { castVote, fetchNominees, NomineeRecord } from "@/lib/dataService";
import { useShowSettings } from "@/lib/showState";

function VmaVotingContent() {
  const { settings, hydrated } = useShowSettings();
  const searchParams = useSearchParams();
  const initialCategoryParam = searchParams.get("category");

  const [expandedCategoryId, setExpandedCategoryId] = useState<string | null>(
    NOIR_STAN_CATEGORIES[0].id
  );
  const [inputHandle, setInputHandle] = useState("");
  const [voterUsername, setVoterUsername] = useState("");
  const [isHandleSubmitted, setIsHandleSubmitted] = useState(false);
  const [nominees, setNominees] = useState<NomineeRecord[]>([]);
  // Per-category draft allocation: { [catId]: { [nomineeId]: count } }
  const [allocations, setAllocations] = useState<Record<string, Record<string, number>>>({});
  // Last vote timestamp per category: { [catId]: votedEpochMs }
  const [lastVotedAt, setLastVotedAt] = useState<Record<string, number>>({});
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [justVotedCat, setJustVotedCat] = useState<string | null>(null);
  const categoryRefs = useRef<Record<string, HTMLDivElement | null>>({});

  useEffect(() => {
    const timer = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    fetchNominees().then(setNominees);
    if (initialCategoryParam && NOIR_STAN_CATEGORIES.some((c) => c.id === initialCategoryParam)) {
      setExpandedCategoryId(initialCategoryParam);
    }
    try {
      const saved = localStorage.getItem("nsa27_voter_username");
      if (saved) {
        setVoterUsername(saved);
        setInputHandle(saved);
        setIsHandleSubmitted(true);
      }
      const savedLastVoted = localStorage.getItem("nsa27_last_voted_at");
      if (savedLastVoted) setLastVotedAt(JSON.parse(savedLastVoted));
    } catch {}
  }, [initialCategoryParam]);

  if (hydrated && !settings.voting_open) {
    return (
      <main className="flex-1 max-w-2xl w-full mx-auto py-24 px-4 text-center space-y-6 flex flex-col items-center justify-center">
        <div className="w-16 h-16 rounded-full bg-[#FBBF24]/15 border border-[#FBBF24]/40 flex items-center justify-center text-[#FBBF24]">
          <Lock className="w-8 h-8" />
        </div>
        <div className="space-y-2">
          <h1 className="text-3xl sm:text-4xl font-display font-extrabold uppercase text-white tracking-tight">
            Voting Booth Is Closed
          </h1>
          <p className="text-xs sm:text-sm text-white/70 font-mono max-w-md mx-auto">
            Live voting is currently locked by Admin. Voting opens as soon as finalists are finalized!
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
    );
  }

  const maxVotes = settings.power_hour_active ? 30 : 10;

  const handleLockHandle = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = inputHandle.trim().replace(/^@/, "");
    if (!cleaned) return;
    setVoterUsername(cleaned);
    setIsHandleSubmitted(true);
    try {
      localStorage.setItem("nsa27_voter_username", cleaned);
    } catch {}
  };

  const openCategoryAtTop = (catId: string) => {
    const nextId = expandedCategoryId === catId ? null : catId;
    setExpandedCategoryId(nextId);
    if (nextId) {
      setTimeout(() => {
        categoryRefs.current[nextId]?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 60);
    }
  };

  const adjustAllocation = (catId: string, nomineeId: string, delta: number) => {
    if (!isHandleSubmitted) return;
    setAllocations((prev) => {
      const catAlloc = { ...(prev[catId] || {}) };
      const currentTotal = Object.values(catAlloc).reduce((a, b) => a + b, 0);
      const currentNom = catAlloc[nomineeId] || 0;
      const nextNom = currentNom + delta;
      if (nextNom < 0) return prev;
      if (delta > 0 && currentTotal >= maxVotes) return prev;
      catAlloc[nomineeId] = nextNom;
      return { ...prev, [catId]: catAlloc };
    });
  };

  const submitCategoryBallot = (catId: string) => {
    if (!isHandleSubmitted || !voterUsername) return;
    const catAlloc = allocations[catId] || {};
    const entries = Object.entries(catAlloc).filter(([, count]) => count > 0);
    if (entries.length === 0) return;

    // Instant optimistic UI update
    setNominees((prev) =>
      prev.map((n) => {
        const added = catAlloc[n.id] || 0;
        return added > 0 ? { ...n, votes_count: n.votes_count + added } : n;
      })
    );

    const nextLastVoted = { ...lastVotedAt, [catId]: Date.now() };
    setLastVotedAt(nextLastVoted);
    try {
      localStorage.setItem("nsa27_last_voted_at", JSON.stringify(nextLastVoted));
    } catch {}

    setAllocations((prev) => ({ ...prev, [catId]: {} }));
    setJustVotedCat(catId);
    setTimeout(() => setJustVotedCat(null), 4000);

    // Fire atomic Supabase votes in background
    entries.forEach(([nomineeId, weight]) => {
      void castVote({
        category_id: catId,
        nominee_id: nomineeId,
        weight,
        voter_token: voterUsername,
      });
    });
  };

  return (
    <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="text-center space-y-3">
        <div className="inline-flex items-center gap-2 px-4 py-1 rounded-full bg-[#FBBF24]/20 border border-[#FBBF24]/50 text-[#FBBF24] font-mono text-xs font-bold uppercase tracking-widest">
          <Vote className="w-3.5 h-3.5" />
          <span>
            {settings.power_hour_active
              ? "⚡ POWER HOUR ACTIVE • 30 SPLIT VOTES PER CATEGORY"
              : "VOTING BOOTH • 10 SPLIT VOTES PER CATEGORY"}
          </span>
        </div>
        <h1 className="text-3xl sm:text-5xl font-display font-extrabold uppercase text-white tracking-tight">
          CAST YOUR <span className="text-[#FBBF24]">OFFICIAL BALLOT</span>
        </h1>
      </div>

      {/* Required Name Lock */}
      <div className="p-5 sm:p-6 rounded-2xl bg-[#1D0A10] border border-white/15 shadow-xl">
        {!isHandleSubmitted ? (
          <form onSubmit={handleLockHandle} className="space-y-3">
            <div className="flex items-center gap-2 text-xs font-mono text-[#FBBF24] font-bold uppercase">
              <Lock className="w-3.5 h-3.5" />
              <span>Enter your name to vote</span>
            </div>
            <div className="flex flex-col sm:flex-row items-center gap-3">
              <div className="flex-1 w-full relative">
                <input
                  type="text"
                  required
                  value={inputHandle}
                  onChange={(e) => setInputHandle(e.target.value)}
                  placeholder="Enter your name to vote..."
                  className="w-full px-4 py-3 rounded-xl bg-[#120609] border border-white/20 text-white placeholder-white/40 font-mono text-xs focus:outline-none focus:border-[#FBBF24]"
                />
              </div>
              <button
                type="submit"
                className="w-full sm:w-auto px-6 py-3 rounded-xl bg-[#FBBF24] hover:bg-[#F59E0B] text-[#120609] font-display font-extrabold text-xs uppercase tracking-wider shrink-0"
              >
                Start Voting
              </button>
            </div>
          </form>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-3 font-mono text-xs">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span className="text-white/75">Voting as:</span>
              <span className="text-[#FBBF24] font-bold">{voterUsername}</span>
            </div>
            <button
              type="button"
              onClick={() => setIsHandleSubmitted(false)}
              className="text-white/70 hover:text-[#FBBF24] underline uppercase font-bold text-[11px]"
            >
              Change Name
            </button>
          </div>
        )}
      </div>

      {/* Category Accordions — opening a category keeps it cleanly at the top and drops down */}
      <div className="space-y-4">
        {NOIR_STAN_CATEGORIES.map((cat) => {
          const isExpanded = expandedCategoryId === cat.id;
          const catNominees = nominees.filter((n) => n.category_id === cat.id);
          const catAlloc = allocations[cat.id] || {};
          const allocatedCount = Object.values(catAlloc).reduce((a, b) => a + b, 0);
          const remaining = Math.max(0, maxVotes - allocatedCount);
          const cooldownHours = settings.cooldown_hours ?? 3;
          const cooldownMs = Math.max(0, cooldownHours) * 60 * 60 * 1000;
          const unlockAt = (lastVotedAt[cat.id] || 0) + cooldownMs;
          const remainingCooldownMs = Math.max(0, unlockAt - nowMs);
          const isCoolingDown = Boolean(lastVotedAt[cat.id]) && remainingCooldownMs > 0;
          const remSec = Math.ceil(remainingCooldownMs / 1000);
          const remHrs = Math.floor(remSec / 3600);
          const remMins = Math.floor((remSec % 3600) / 60);
          const remSecs = remSec % 60;
          const cooldownLabel =
            remHrs > 0
              ? `${remHrs}H ${remMins}M`
              : remMins > 0
                ? `${remMins}M ${remSecs}S`
                : `${remSecs}S`;

          return (
            <div
              key={cat.id}
              ref={(el) => {
                categoryRefs.current[cat.id] = el;
              }}
              className={`scroll-mt-20 rounded-2xl bg-[#1D0A10] border transition-all overflow-hidden ${
                isExpanded
                  ? "border-[#FBBF24]/70 shadow-[0_0_25px_rgba(251,191,36,0.2)]"
                  : "border-white/15"
              }`}
            >
              <button
                type="button"
                onClick={() => openCategoryAtTop(cat.id)}
                className="w-full p-5 flex items-center justify-between gap-4 text-left hover:bg-white/5 transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="font-mono text-xs font-bold text-[#FBBF24] shrink-0">
                    #{cat.num}
                  </span>
                  <div className="min-w-0">
                    <h2 className="font-display font-extrabold text-lg sm:text-xl uppercase text-white truncate">
                      {cat.title}
                    </h2>
                    <p className="font-mono text-[11px] text-white/60 truncate">{cat.description}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <span className="px-3 py-1 rounded-full bg-white/10 border border-white/25 text-white font-mono text-[10px] font-bold uppercase">
                    {isCoolingDown ? "VOTED ✓" : `${remaining} / ${maxVotes} LEFT`}
                  </span>
                  {isExpanded ? (
                    <ChevronUp className="w-5 h-5 text-white/70" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-white/70" />
                  )}
                </div>
              </button>

              {isExpanded && (
                <div className="p-5 sm:p-6 border-t border-white/10 bg-[#120609]/70 space-y-5">
                  {justVotedCat === cat.id && (
                    <div className="p-3.5 rounded-xl bg-emerald-500/15 border border-emerald-400/50 text-emerald-200 text-xs font-mono flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      <span>Ballot cast for {cat.title}! Thank you for voting.</span>
                    </div>
                  )}

                  {catNominees.length === 0 ? (
                    <div className="text-center space-y-4 py-6">
                      <Sparkles className="w-7 h-7 text-[#FBBF24] mx-auto" />
                      <p className="font-mono text-xs text-white/75 max-w-md mx-auto">
                        No approved 2027 finalists in <strong className="text-white">{cat.title}</strong> yet.
                      </p>
                    </div>
                  ) : (
                    <>
                      {/* VMA-style Horizontal Scrolling Nominee Cards */}
                      <div className="flex gap-4 overflow-x-auto pb-3 snap-x snap-mandatory scrollbar-thin">
                        {catNominees.map((nom) => {
                          const count = catAlloc[nom.id] || 0;
                          return (
                            <div
                              key={nom.id}
                              className={`w-64 sm:w-72 shrink-0 snap-start rounded-2xl overflow-hidden bg-[#1D0A10] border transition-all flex flex-col ${
                                count > 0
                                  ? "border-[#FBBF24] shadow-[0_0_20px_rgba(251,191,36,0.25)]"
                                  : "border-white/15"
                              }`}
                            >
                              {/* Full Uncropped Profile Image */}
                              <div className="relative w-full aspect-square bg-[#0A0305] overflow-hidden flex items-center justify-center">
                                {nom.photo_url ? (
                                  /* eslint-disable-next-line @next/next/no-img-element */
                                  <img
                                    src={nom.photo_url}
                                    alt={nom.display_name}
                                    decoding="async"
                                    className="w-full h-full object-cover"
                                  />
                                ) : (
                                  <div className="w-full h-full flex items-center justify-center">
                                    <Sparkles className="w-8 h-8 text-[#FBBF24]/50" />
                                  </div>
                                )}
                                {count > 0 && (
                                  <span className="absolute top-2.5 right-2.5 px-2.5 py-0.5 rounded-full bg-[#FBBF24] text-[#120609] font-mono text-xs font-black shadow-lg">
                                    +{count}
                                  </span>
                                )}
                              </div>

                              <div className="p-3.5 flex-1 flex flex-col justify-between gap-3">
                                <div className="min-w-0">
                                  <p className="font-display font-bold text-sm sm:text-base text-white truncate">
                                    {nom.display_name}
                                  </p>
                                  <p className="font-mono text-[11px] text-[#FBBF24] truncate">
                                    {nom.handle}
                                  </p>
                                </div>

                                {/* - / Count / + Controls */}
                                <div className="flex items-center justify-between gap-2 bg-[#120609] rounded-xl p-1.5 border border-white/10">
                                  <button
                                    type="button"
                                    disabled={!isHandleSubmitted || isCoolingDown || count <= 0}
                                    onClick={() => adjustAllocation(cat.id, nom.id, -1)}
                                    className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 disabled:opacity-30 flex items-center justify-center text-white transition-colors"
                                    aria-label="Remove vote"
                                  >
                                    <Minus className="w-3.5 h-3.5" />
                                  </button>
                                  <span className="font-mono font-bold text-sm text-white">
                                    {count}
                                  </span>
                                  <button
                                    type="button"
                                    disabled={!isHandleSubmitted || isCoolingDown || remaining <= 0}
                                    onClick={() => adjustAllocation(cat.id, nom.id, 1)}
                                    className="w-8 h-8 rounded-lg bg-[#FBBF24] hover:bg-[#F59E0B] disabled:opacity-30 flex items-center justify-center text-[#120609] transition-colors"
                                    aria-label="Add vote"
                                  >
                                    <Plus className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-white/10">
                        <span className="font-mono text-xs text-white/75">
                          Allocated:{" "}
                          <strong className="text-[#FBBF24]">
                            {allocatedCount} / {maxVotes}
                          </strong>{" "}
                          votes
                        </span>

                        <button
                          type="button"
                          disabled={!isHandleSubmitted || isCoolingDown || allocatedCount === 0}
                          onClick={() => submitCategoryBallot(cat.id)}
                          className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-[#FBBF24] hover:bg-[#F59E0B] disabled:opacity-40 text-[#120609] font-display font-extrabold text-xs uppercase tracking-widest shadow-[0_0_25px_rgba(251,191,36,0.35)] transition-all"
                        >
                          {isCoolingDown
                            ? `VOTED (COOLDOWN ${cooldownLabel})`
                            : `CAST ${allocatedCount} VOTE${allocatedCount === 1 ? "" : "S"}`}
                        </button>
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </main>
  );
}

export default function VotePage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#120609] text-white">
      <Navbar />
      <Suspense fallback={<main className="flex-1" />}>
        <VmaVotingContent />
      </Suspense>
      <Footer />
    </div>
  );
}
