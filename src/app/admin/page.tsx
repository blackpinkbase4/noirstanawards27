"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Crown,
  Dices,
  Download,
  Hourglass,
  Lock,
  LogOut,
  Plus,
  Radio,
  Sliders,
  Sparkles,
  Trash2,
  Trophy,
  Users,
  X,
  Zap,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { NOIR_STAN_CATEGORIES, CategoryKind } from "@/lib/categories";
import {
  approveNomination,
  deleteNomination,
  deleteNominee,
  fetchNominations,
  fetchNominees,
  fetchWinners,
  NominationRecord,
  NomineeRecord,
  saveWinner,
} from "@/lib/dataService";
import { useShowSettings } from "@/lib/showState";

interface AdminCategory {
  id: string;
  title: string;
  description: string;
  kind: CategoryKind;
}

interface AdminNominee {
  id: string;
  category_id: string;
  display_name: string;
  x_username: string;
  avatar_url?: string;
  is_finalist: boolean;
  votes: number;
}

export default function AdminPage() {
  const [authenticated, setAuthenticated] = useState(false);
  const [passwordInput, setPasswordInput] = useState("");
  const [loginError, setLoginError] = useState<string | null>(null);

  React.useEffect(() => {
    try {
      if (sessionStorage.getItem("nsa27_admin_unlocked") === "true") {
        setAuthenticated(true);
      }
    } catch {}
  }, []);

  const [activeTab, setActiveTab] = useState<"stages" | "nominees" | "results">("stages");
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Shared Settings (Synced with /, /nominate, /nominees, /vote, /winners)
  const { settings, updateSettings } = useShowSettings();
  const nominationsOpen = settings.nominations_open;
  const nomineesVisible = settings.nominees_visible;
  const votingOpen = settings.voting_open;
  const winnersPublished = settings.winners_published;
  const ceremonyMode = settings.ceremony_mode;
  const countdownTarget = settings.countdown_target;
  const powerHourActive = settings.power_hour_active;
  const cooldownHours = settings.cooldown_hours;

  const setNominationsOpen = (val: boolean | ((v: boolean) => boolean)) => {
    const next = typeof val === "function" ? val(nominationsOpen) : val;
    updateSettings({ nominations_open: next });
  };
  const setNomineesVisible = (val: boolean | ((v: boolean) => boolean)) => {
    const next = typeof val === "function" ? val(nomineesVisible) : val;
    updateSettings({ nominees_visible: next });
  };
  const setVotingOpen = (val: boolean | ((v: boolean) => boolean)) => {
    const next = typeof val === "function" ? val(votingOpen) : val;
    updateSettings({ voting_open: next });
  };
  const setWinnersPublished = (val: boolean) => updateSettings({ winners_published: val });
  const setCeremonyMode = (val: "countdown" | "live" | "unlocked") => updateSettings({ ceremony_mode: val });
  const setCountdownTarget = (val: string) => updateSettings({ countdown_target: val });
  const setPowerHourActive = (val: boolean | ((v: boolean) => boolean)) => {
    const next = typeof val === "function" ? val(powerHourActive) : val;
    updateSettings({ power_hour_active: next });
  };
  const setCooldownHours = (val: number) => updateSettings({ cooldown_hours: val });

  const [countdownInput, setCountdownInput] = useState("2027-10-31T18:00:00+05:30");

  // Categories & Clean Nominees
  const [categories, setCategories] = useState<AdminCategory[]>(
    NOIR_STAN_CATEGORIES.map((c) => ({
      id: c.id,
      title: c.title,
      description: c.description,
      kind: c.kind,
    }))
  );
  const [selectedCatId, setSelectedCatId] = useState(NOIR_STAN_CATEGORIES[0].id);
  const [rawNominations, setRawNominations] = useState<NominationRecord[]>([]);
  const [finalistRecords, setFinalistRecords] = useState<NomineeRecord[]>([]);
  const [nominees, setNominees] = useState<AdminNominee[]>([]);
  const [manualWinners, setManualWinners] = useState<Record<string, string | null>>({});

  const loadAdminData = React.useCallback(async () => {
    const [subs, noms, wins] = await Promise.all([
      fetchNominations(),
      fetchNominees(),
      fetchWinners(),
    ]);
    setRawNominations(subs);
    setFinalistRecords(noms);

    const combined: AdminNominee[] = [
      ...noms.map((n) => ({
        id: n.id,
        category_id: n.category_id,
        display_name: n.display_name,
        x_username: n.handle,
        avatar_url: n.photo_url,
        is_finalist: true,
        votes: n.votes_count,
      })),
      ...subs
        .filter((s) => s.status !== "approved")
        .map((s) => ({
          id: s.id,
          category_id: s.category_id,
          display_name: s.display_name,
          x_username: s.handle,
          avatar_url: s.photo_url,
          is_finalist: false,
          votes: 0,
        })),
    ];
    setNominees(combined);

    const winMap: Record<string, string | null> = {};
    wins.forEach((w) => {
      if (w.nominee_id) winMap[w.category_id] = w.nominee_id;
    });
    setManualWinners(winMap);
  }, []);

  React.useEffect(() => {
    if (authenticated) {
      loadAdminData();
    }
  }, [authenticated, loadAdminData]);

  // Add Category Modal
  const [showAddCatModal, setShowAddCatModal] = useState(false);
  const [newCatTitle, setNewCatTitle] = useState("");
  const [newCatDesc, setNewCatDesc] = useState("");
  const [newCatType, setNewCatType] = useState<"account" | "music" | "artist">("account");

  const flashNotice = (msg: string) => {
    setError(null);
    setNotice(msg);
    setTimeout(() => setNotice(null), 4000);
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordInput === "swankv") {
      setAuthenticated(true);
      setLoginError(null);
      setPasswordInput("");
      try {
        sessionStorage.setItem("nsa27_admin_unlocked", "true");
      } catch {}
    } else {
      setLoginError("Incorrect password. Please try again.");
    }
  };

  const handleCreateCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatTitle.trim()) return;
    const id = newCatTitle
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
    const kind: CategoryKind =
      newCatType === "music" ? "song" : newCatType === "artist" ? "artist" : "account";
    setCategories((prev) => [
      ...prev,
      { id, title: newCatTitle.trim(), description: newCatDesc.trim(), kind },
    ]);
    setSelectedCatId(id);
    setNewCatTitle("");
    setNewCatDesc("");
    setShowAddCatModal(false);
    flashNotice(`Category "${newCatTitle.trim()}" created.`);
  };

  const handleDeleteCategory = (id: string) => {
    const cat = categories.find((c) => c.id === id);
    if (!confirm(`Delete category "${cat?.title || id}"?`)) return;
    const next = categories.filter((c) => c.id !== id);
    setCategories(next);
    if (selectedCatId === id) {
      setSelectedCatId(next[0]?.id || "");
    }
    setNominees((prev) => prev.filter((n) => n.category_id !== id));
    flashNotice("Category deleted.");
  };

  const categoryNominees = nominees.filter((n) => n.category_id === selectedCatId);
  const categoryFinalists = categoryNominees.filter((n) => n.is_finalist);
  const grandTotalVotes = nominees.reduce((sum, n) => sum + n.votes, 0);

  if (!authenticated) {
    return (
      <div className="min-h-screen flex flex-col bg-[#120609] text-white">
        <Navbar />
        <main className="flex-1 flex items-center justify-center px-4 py-20">
          <form
            onSubmit={handleLogin}
            className="w-full max-w-md p-8 rounded-3xl bg-[#1D0A10] border border-white/15 space-y-5 shadow-2xl"
          >
            <div className="text-center space-y-2">
              <div className="w-12 h-12 rounded-2xl bg-[#FBBF24]/20 border border-[#FBBF24]/50 flex items-center justify-center mx-auto text-[#FBBF24]">
                <Lock className="w-6 h-6" />
              </div>
              <h1 className="font-display font-extrabold text-2xl uppercase">ADMIN DESK LOGIN</h1>
              <p className="font-mono text-xs text-white/60">NSAwards &apos;27 Control Room</p>
            </div>
            {loginError && (
              <div className="p-3 rounded-xl bg-red-950/60 border border-red-500/40 text-red-200 text-xs font-mono">
                {loginError}
              </div>
            )}
            <input
              type="password"
              value={passwordInput}
              onChange={(e) => setPasswordInput(e.target.value)}
              placeholder="Enter admin password..."
              className="w-full px-4 py-3 rounded-xl bg-[#120609] border border-white/20 text-white font-mono text-xs focus:outline-none focus:border-[#FFFFFF]"
            />
            <button
              type="submit"
              className="w-full py-3.5 rounded-xl bg-[#FBBF24] hover:bg-[#F59E0B] text-[#120609] font-display font-extrabold text-xs uppercase tracking-wider"
            >
              Unlock Admin Desk
            </button>
          </form>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#120609] text-white">
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8 font-mono">
        {/* Top Header Bar (Matching '26 Admin) */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-white/10 pb-6">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="font-display font-extrabold text-3xl sm:text-4xl uppercase text-white tracking-tight">
                ADMIN DESK
              </h1>
              <span className="px-3 py-1 rounded-full bg-[#FFFFFF]/15 border border-[#FFFFFF]/40 text-[#FFFFFF] text-[10px] font-bold uppercase">
                2027 CLEAN SLATE
              </span>
            </div>
            <p className="text-xs text-white/65 mt-1">
              Manage the 4 ceremony stages: Nominations &rarr; Top 8 Curation &rarr; Live Voting &rarr; Winner Reveal.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => {
                if (
                  confirm(
                    "ARE YOU SURE? This will reset all test votes across all categories to 0."
                  )
                ) {
                  setNominees((prev) => prev.map((n) => ({ ...n, votes: 0 })));
                  flashNotice("All test votes reset to 0.");
                }
              }}
              className="px-4 py-2 rounded-xl bg-rose-950/60 border border-rose-500/50 text-rose-300 hover:bg-rose-900 text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition-colors"
            >
              <Trash2 className="w-4 h-4 text-rose-400" />
              <span>Purge Test Votes (Reset 0)</span>
            </button>

            <button
              type="button"
              onClick={() => flashNotice("Exported 2027 categories & standings CSV.")}
              className="px-4 py-2 rounded-xl bg-[#1D0A10] border border-white/15 text-white hover:border-[#FFFFFF] text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition-colors"
            >
              <Download className="w-4 h-4 text-[#FFFFFF]" />
              <span>Export CSV</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setAuthenticated(false);
                try {
                  sessionStorage.removeItem("nsa27_admin_unlocked");
                } catch {}
              }}
              className="px-4 py-2 rounded-xl bg-[#1D0A10] border border-rose-500/40 text-rose-400 hover:bg-rose-950 text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span>Logout</span>
            </button>
          </div>
        </div>

        {notice && (
          <div className="p-3 rounded-xl bg-emerald-950/80 border border-emerald-500/40 text-emerald-200 text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>{notice}</span>
          </div>
        )}

        {error && (
          <div className="p-3 rounded-xl bg-rose-950/80 border border-rose-500/40 text-rose-200 text-xs flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-400" />
            <span>{error}</span>
          </div>
        )}

        {/* 3 Exact Tabs from '26 */}
        <div className="flex flex-wrap gap-2 border-b border-white/10 pb-3">
          {[
            { id: "stages", label: "1. Ceremony Stage Controls", icon: Sliders },
            { id: "nominees", label: `2. Curate Top 8 (${nominees.length} Submissions)`, icon: Users },
            { id: "results", label: "3. Live Standings & Winners", icon: Trophy },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id as "stages" | "nominees" | "results")}
                className={`px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition-all ${
                  isActive
                    ? "bg-[#FBBF24] hover:bg-[#F59E0B] text-[#120609] shadow-[0_0_20px_rgba(251,191,36,0.4)]"
                    : "bg-[#1D0A10] text-white/65 hover:text-white border border-white/10"
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* ===================================================================
            TAB 1: CEREMONY STAGE CONTROLS (EXACT '26 STRUCTURE)
           =================================================================== */}
        {activeTab === "stages" && (
          <div className="space-y-6">
            {/* Active Ceremony Phases Bar */}
            <div className="p-4 rounded-2xl bg-[#1D0A10] border border-white/15 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
              <span className="text-white/65 font-bold uppercase tracking-wider">
                ACTIVE CEREMONY PHASES:
              </span>
              <div className="flex flex-wrap items-center gap-2">
                {[
                  { label: "1. Submissions", active: nominationsOpen, text: nominationsOpen ? "OPEN" : "CLOSED" },
                  { label: "2. Nominees", active: nomineesVisible, text: nomineesVisible ? "SHOWING" : "HIDDEN" },
                  { label: "3. Voting", active: votingOpen, text: votingOpen ? "OPEN" : "CLOSED" },
                  { label: "4. Winners", active: winnersPublished, text: winnersPublished ? "REVEALED" : "SEALED" },
                ].map((p) => (
                  <span
                    key={p.label}
                    className={`px-3 py-1 rounded-full border text-[11px] font-bold uppercase tracking-wide flex items-center gap-1.5 ${
                      p.active
                        ? "bg-[#FFFFFF]/20 border-[#FFFFFF] text-[#FFFFFF]"
                        : "bg-[#120609] border-white/10 text-white/45"
                    }`}
                  >
                    <span
                      className={`w-2 h-2 rounded-full ${
                        p.active ? "bg-[#FFFFFF] animate-pulse" : "bg-white/30"
                      }`}
                    />
                    {p.label}: {p.text}
                  </span>
                ))}
              </div>
            </div>

            {/* 4-Stage Cards Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {/* Stage 1 */}
              <div
                className={`p-6 rounded-2xl bg-[#1D0A10] border transition-all space-y-4 ${
                  nominationsOpen ? "border-[#FFFFFF]/60" : "border-white/15"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold text-[#FFFFFF] uppercase tracking-widest">
                    STAGE 1
                  </span>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase border ${
                      nominationsOpen
                        ? "bg-emerald-500/20 border-emerald-400 text-emerald-300"
                        : "bg-white/5 border-white/15 text-white/45"
                    }`}
                  >
                    {nominationsOpen ? "LIVE & OPEN" : "LOCKED / OFF"}
                  </span>
                </div>
                <h3 className="text-base font-display font-extrabold text-white uppercase">
                  1. SUBMISSIONS
                </h3>
                <p className="text-xs text-white/60">
                  Fans submit entries at <code className="text-[#FFFFFF]">/nominate</code>.
                </p>
                <div className="p-4 rounded-xl bg-[#120609] border border-white/10 space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-white/60">STATUS:</span>
                    <span className={nominationsOpen ? "text-[#FFFFFF] font-bold" : "text-white/45"}>
                      {nominationsOpen ? "ACCEPTING ENTRIES" : "PAUSED"}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setNominationsOpen((v) => !v);
                      flashNotice(`Submissions ${!nominationsOpen ? "OPENED" : "CLOSED"}.`);
                    }}
                    className={`w-full py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all ${
                      nominationsOpen
                        ? "bg-[#1B1436] hover:bg-rose-950 text-rose-300 border border-rose-500/50"
                        : "bg-[#FFFFFF] text-[#05030A]"
                    }`}
                  >
                    {nominationsOpen ? "✕ CLOSE SUBMISSIONS" : "✓ OPEN SUBMISSIONS"}
                  </button>
                </div>
              </div>

              {/* Stage 2 */}
              <div
                className={`p-6 rounded-2xl bg-[#1D0A10] border transition-all space-y-4 ${
                  nomineesVisible ? "border-[#FFFFFF]/60" : "border-white/15"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold text-[#FFFFFF] uppercase tracking-widest">
                    STAGE 2
                  </span>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase border ${
                      nomineesVisible
                        ? "bg-emerald-500/20 border-emerald-400 text-emerald-300"
                        : "bg-white/5 border-white/15 text-white/45"
                    }`}
                  >
                    {nomineesVisible ? "PUBLIC ROSTER" : "LOCKED / OFF"}
                  </span>
                </div>
                <h3 className="text-base font-display font-extrabold text-white uppercase">
                  2. SHOW NOMINEES
                </h3>
                <p className="text-xs text-white/60">
                  Displays approved nominees at <code className="text-[#FFFFFF]">/nominees</code>.
                </p>
                <div className="p-4 rounded-xl bg-[#120609] border border-white/10 space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-white/60">STATUS:</span>
                    <span className={nomineesVisible ? "text-[#FFFFFF] font-bold" : "text-white/45"}>
                      {nomineesVisible ? "ROSTER LIVE" : "ROSTER HIDDEN"}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setNomineesVisible((v) => !v);
                      flashNotice(`Nominees roster ${!nomineesVisible ? "SHOWN" : "HIDDEN"}.`);
                    }}
                    className={`w-full py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all ${
                      nomineesVisible
                        ? "bg-[#1B1436] hover:bg-rose-950 text-rose-300 border border-rose-500/50"
                        : "bg-[#FFFFFF] text-[#05030A]"
                    }`}
                  >
                    {nomineesVisible ? "✕ HIDE NOMINEES" : "✓ SHOW NOMINEES"}
                  </button>
                </div>
              </div>

              {/* Stage 3 */}
              <div
                className={`p-6 rounded-2xl bg-[#1D0A10] border transition-all space-y-4 ${
                  votingOpen ? "border-[#FFFFFF]/60" : "border-white/15"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold text-[#FFFFFF] uppercase tracking-widest">
                    STAGE 3
                  </span>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase border ${
                      votingOpen
                        ? "bg-emerald-500/20 border-emerald-400 text-emerald-300"
                        : "bg-white/5 border-white/15 text-white/45"
                    }`}
                  >
                    {votingOpen ? "LIVE & OPEN" : "LOCKED / OFF"}
                  </span>
                </div>
                <h3 className="text-base font-display font-extrabold text-white uppercase">
                  3. LIVE VOTING
                </h3>
                <p className="text-xs text-white/60">
                  The ballot is live at <code className="text-[#FFFFFF]">/vote</code> for finalists.
                </p>
                <div className="p-4 rounded-xl bg-[#120609] border border-white/10 space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-white/60">STATUS:</span>
                    <span className={votingOpen ? "text-[#FFFFFF] font-bold" : "text-white/45"}>
                      {votingOpen ? "BALLOT LIVE" : "VOTING PAUSED"}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setVotingOpen((v) => !v);
                      flashNotice(`Voting ${!votingOpen ? "OPENED" : "CLOSED"}.`);
                    }}
                    className={`w-full py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all ${
                      votingOpen
                        ? "bg-[#1B1436] hover:bg-rose-950 text-rose-300 border border-rose-500/50"
                        : "bg-[#FFFFFF] text-[#05030A]"
                    }`}
                  >
                    {votingOpen ? "✕ CLOSE VOTING" : "✓ OPEN VOTING"}
                  </button>
                </div>
              </div>

              {/* Stage 4 */}
              <div
                className={`p-6 rounded-2xl bg-[#1D0A10] border transition-all space-y-4 ${
                  winnersPublished ? "border-[#E4E4E7]/70" : "border-white/15"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold text-[#E4E4E7] uppercase tracking-widest">
                    STAGE 4
                  </span>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase border ${
                      winnersPublished
                        ? "bg-emerald-500/20 border-emerald-400 text-emerald-300"
                        : "bg-white/5 border-white/15 text-white/45"
                    }`}
                  >
                    {winnersPublished ? "REVEALED" : "SEALED"}
                  </span>
                </div>
                <h3 className="text-base font-display font-extrabold text-white uppercase">
                  4. WINNER PODIUM
                </h3>
                <p className="text-xs text-white/60">
                  Winners and victory cards at <code className="text-[#FFFFFF]">/winners</code>.
                </p>
                <div className="p-4 rounded-xl bg-[#120609] border border-white/10 space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-white/60">STATUS:</span>
                    <span className={winnersPublished ? "text-[#E4E4E7] font-bold" : "text-white/45"}>
                      {winnersPublished ? "REVEALED LIVE" : "SEALED"}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const next = !winnersPublished;
                      setWinnersPublished(next);
                      setCeremonyMode(next ? "unlocked" : "countdown");
                      flashNotice(`Winners ${next ? "REVEALED" : "SEALED"}.`);
                    }}
                    className={`w-full py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all ${
                      winnersPublished
                        ? "bg-[#1B1436] hover:bg-amber-950 text-amber-300 border border-amber-500/50"
                        : "bg-[#E4E4E7] text-[#05030A]"
                    }`}
                  >
                    {winnersPublished ? "🔒 HIDE WINNERS" : "👑 REVEAL WINNERS"}
                  </button>
                </div>
              </div>
            </div>

            {/* Ceremony & Premiere Broadcast Control Room */}
            <div className="p-6 rounded-2xl bg-[#1D0A10] border-2 border-[#E4E4E7]/50 space-y-6">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-white/10 pb-4">
                <div className="space-y-1">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#E4E4E7]/15 border border-[#E4E4E7]/40 text-[#E4E4E7] text-[11px] font-bold uppercase tracking-wider">
                    <Crown className="w-3.5 h-3.5" />
                    <span>CEREMONY &amp; PREMIERE CONTROL ROOM</span>
                  </div>
                  <h3 className="text-xl font-display font-extrabold text-white uppercase">
                    LIVE CEREMONY BROADCAST MODE
                  </h3>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setCeremonyMode("countdown");
                      setWinnersPublished(false);
                      flashNotice("Switched to Countdown Room.");
                    }}
                    className={`px-4 py-2 rounded-xl text-xs font-bold uppercase flex items-center gap-1.5 ${
                      ceremonyMode === "countdown"
                        ? "bg-[#E4E4E7] text-[#05030A] font-black"
                        : "bg-[#120609] text-white/70 border border-white/15"
                    }`}
                  >
                    <Clock className="w-3.5 h-3.5" />
                    <span>⏳ 1. Countdown Room</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setCeremonyMode("live");
                      setWinnersPublished(true);
                      flashNotice("Switched to Live Broadcast.");
                    }}
                    className={`px-4 py-2 rounded-xl text-xs font-bold uppercase flex items-center gap-1.5 ${
                      ceremonyMode === "live"
                        ? "bg-red-600 text-white font-black"
                        : "bg-[#120609] text-white/70 border border-white/15"
                    }`}
                  >
                    <Radio className="w-3.5 h-3.5" />
                    <span>📺 2. Live Broadcast</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setCeremonyMode("unlocked");
                      setWinnersPublished(true);
                      flashNotice("Switched to Hall of Fame.");
                    }}
                    className={`px-4 py-2 rounded-xl text-xs font-bold uppercase flex items-center gap-1.5 ${
                      ceremonyMode === "unlocked"
                        ? "bg-emerald-400 text-[#05030A] font-black"
                        : "bg-[#120609] text-white/70 border border-white/15"
                    }`}
                  >
                    <Trophy className="w-3.5 h-3.5" />
                    <span>🏆 3. Hall of Fame</span>
                  </button>
                </div>
              </div>

              {/* Countdown Target Config */}
              <div className="p-4 rounded-xl bg-[#120609] border border-white/10 space-y-3">
                <div className="flex items-center justify-between text-xs font-bold text-white/80 uppercase">
                  <span>Countdown Target Date &amp; Time</span>
                  <span className="text-[11px] text-[#E4E4E7]">{countdownTarget}</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      const d = new Date(Date.now() + 5 * 60 * 1000).toISOString();
                      setCountdownInput(d);
                      setCountdownTarget(d);
                      flashNotice("Countdown set to 5 mins from now.");
                    }}
                    className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-[#E4E4E7] hover:text-black text-[10px] text-[#E4E4E7]"
                  >
                    ⚡ In 5 Mins (Test)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const d = new Date(Date.now() + 30 * 60 * 1000).toISOString();
                      setCountdownInput(d);
                      setCountdownTarget(d);
                      flashNotice("Countdown set to 30 mins from now.");
                    }}
                    className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-[#E4E4E7] hover:text-black text-[10px] text-[#E4E4E7]"
                  >
                    ⏱️ In 30 Mins
                  </button>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={countdownInput}
                    onChange={(e) => setCountdownInput(e.target.value)}
                    className="flex-1 bg-[#1D0A10] border border-white/20 rounded-xl px-3 py-2 text-xs text-white"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (countdownInput.trim()) {
                        setCountdownTarget(countdownInput.trim());
                        flashNotice("Countdown target updated.");
                      }
                    }}
                    className="px-4 py-2 rounded-xl bg-[#E4E4E7] text-[#05030A] font-black text-xs uppercase"
                  >
                    Save
                  </button>
                </div>
              </div>
            </div>

            {/* Power Hour & Cooldown Manager */}
            <div className="p-6 rounded-2xl bg-[#1D0A10] border border-white/15 space-y-6">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#E4E4E7]/15 border border-[#E4E4E7]/40 text-[#E4E4E7] text-[11px] font-bold uppercase">
                    <Zap className="w-3.5 h-3.5" />
                    <span>VMA VOTING RULES &amp; POWER BOOST</span>
                  </div>
                  <h3 className="text-lg font-display font-extrabold text-white uppercase">
                    VOTING COOLDOWN &amp; POWER HOUR
                  </h3>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setPowerHourActive((v) => !v);
                    flashNotice(`Power Hour ${!powerHourActive ? "ACTIVATED (30 Votes)" : "ENDED"}.`);
                  }}
                  className={`px-5 py-3 rounded-xl text-xs font-black uppercase tracking-wider border transition-all flex items-center gap-2 ${
                    powerHourActive
                      ? "bg-[#E4E4E7] text-[#05030A] border-[#E4E4E7]"
                      : "bg-[#120609] text-white/80 border-white/20 hover:border-[#E4E4E7]"
                  }`}
                >
                  <Zap className="w-4 h-4" />
                  <span>
                    {powerHourActive
                      ? "⚡ POWER HOUR ACTIVE (30 VOTES)"
                      : "START POWER HOUR (30 VOTES)"}
                  </span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-white/10">
                <div className="p-4 rounded-xl bg-[#120609] border border-white/10 space-y-2">
                  <label className="flex items-center gap-2 text-xs font-bold uppercase text-white/80">
                    <Hourglass className="w-3.5 h-3.5 text-[#FFFFFF]" />
                    <span>Device Cooldown Reset Window</span>
                  </label>
                  <select
                    value={cooldownHours}
                    onChange={(e) => {
                      setCooldownHours(Number(e.target.value));
                      flashNotice("Cooldown window updated.");
                    }}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#1D0A10] border border-white/20 text-white text-xs"
                  >
                    <option value={0.0333}>⚡ 2 Minutes (Testing)</option>
                    <option value={1}>1 Hour (Hourly Drops)</option>
                    <option value={3}>3 Hours (Standard Fair Play)</option>
                    <option value={6}>6 Hours (Semi-Daily Reset)</option>
                    <option value={12}>12 Hours (Twice Daily)</option>
                    <option value={24}>24 Hours (Daily Reset)</option>
                  </select>
                </div>

                <div className="p-4 rounded-xl bg-[#120609] border border-white/10 flex flex-col justify-between">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-white/60 font-bold uppercase">CURRENT BALLOT CAPACITY:</span>
                    <span className="font-black text-[#FFFFFF]">
                      {powerHourActive ? "30 VOTES / CATEGORY" : "10 VOTES / CATEGORY"}
                    </span>
                  </div>
                  <p className="text-[11px] text-white/55 mt-1">
                    {powerHourActive
                      ? "Triple votes are active across all 28 categories."
                      : "Standard ballot limit: 10 votes per category."}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ===================================================================
            TAB 2: CURATE TOP 8 FINALISTS (MATCHING '26)
           =================================================================== */}
        {activeTab === "nominees" && (
          <div className="space-y-6">
            <div className="p-4 rounded-2xl bg-[#1D0A10] border border-white/15 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
                <span className="text-xs text-white/60 font-bold uppercase">CATEGORY:</span>
                <select
                  value={selectedCatId}
                  onChange={(e) => setSelectedCatId(e.target.value)}
                  className="px-4 py-2 rounded-xl bg-[#120609] border border-white/20 text-white text-xs max-w-xs"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.title}
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  onClick={() => setShowAddCatModal(true)}
                  className="px-3.5 py-2 rounded-xl bg-[#120609] border border-[#FFFFFF]/50 text-[#FFFFFF] text-xs font-bold uppercase flex items-center gap-1.5"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Category</span>
                </button>

                {categories.length > 0 && (
                  <button
                    type="button"
                    onClick={() => handleDeleteCategory(selectedCatId)}
                    className="px-3.5 py-2 rounded-xl bg-rose-950/60 border border-rose-500/40 text-rose-300 text-xs font-bold uppercase flex items-center gap-1.5"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete</span>
                  </button>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  disabled={categoryNominees.filter((n) => !n.is_finalist).length === 0}
                  onClick={async () => {
                    const pending = rawNominations.filter(
                      (s) => s.category_id === selectedCatId && s.status !== "approved"
                    );
                    await Promise.all(pending.map((p) => approveNomination(p)));
                    await loadAdminData();
                    flashNotice(`Approved ${pending.length} nominees in this category.`);
                  }}
                  className="px-4 py-2 rounded-xl bg-emerald-500 disabled:opacity-40 text-[#05030A] font-black text-xs uppercase flex items-center gap-1.5"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>✓ APPROVE CATEGORY ({categoryNominees.length})</span>
                </button>

                <button
                  type="button"
                  disabled={rawNominations.filter((s) => s.status !== "approved").length === 0}
                  onClick={async () => {
                    const pending = rawNominations.filter((s) => s.status !== "approved");
                    await Promise.all(pending.map((p) => approveNomination(p)));
                    await loadAdminData();
                    flashNotice(`Approved all ${pending.length} pending nominees globally.`);
                  }}
                  className="px-4 py-2 rounded-xl bg-[#FFFFFF] disabled:opacity-40 text-[#05030A] font-black text-xs uppercase flex items-center gap-1.5"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>⚡ APPROVE ALL ({nominees.length})</span>
                </button>

                <button
                  type="button"
                  onClick={() => loadAdminData()}
                  className="px-3.5 py-2 rounded-xl bg-[#120609] border border-white/20 text-white/75 hover:text-white font-bold text-xs uppercase flex items-center gap-1.5"
                >
                  <Dices className="w-3.5 h-3.5" />
                  <span>REFRESH</span>
                </button>
              </div>
            </div>

            <div className="text-xs text-white/60">
              Current Category: <strong className="text-white">{categoryNominees.length}</strong> entries,{" "}
              <strong className="text-[#FBBF24]">{categoryFinalists.length}</strong> approved finalists.
            </div>

            {categoryNominees.length === 0 ? (
              <div className="p-12 rounded-2xl bg-[#1D0A10] border border-white/10 text-center space-y-2 text-white/55">
                <Users className="w-8 h-8 mx-auto text-white/30" />
                <p>No 2027 submissions for this category yet.</p>
                <p className="text-[11px]">
                  Submit entries at{" "}
                  <Link href="/nominate" className="text-[#FBBF24] underline">
                    /nominate
                  </Link>
                  !
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {categoryNominees.map((nom) => {
                  const rawSub = rawNominations.find((s) => s.id === nom.id);
                  return (
                    <div
                      key={nom.id}
                      className="p-4 rounded-2xl bg-[#1D0A10] border border-white/15 flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-12 h-12 rounded-xl bg-[#120609] border border-white/15 overflow-hidden shrink-0 flex items-center justify-center">
                          {nom.avatar_url ? (
                            /* eslint-disable-next-line @next/next/no-img-element */
                            <img src={nom.avatar_url} alt={nom.display_name} className="w-full h-full object-cover" />
                          ) : (
                            <Users className="w-5 h-5 text-white/40" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <p className="font-display font-bold text-sm text-white truncate">
                              {nom.display_name}
                            </p>
                            <span
                              className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase ${
                                nom.is_finalist
                                  ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
                                  : "bg-amber-500/20 text-amber-300 border border-amber-500/40"
                              }`}
                            >
                              {nom.is_finalist ? "FINALIST" : "PENDING"}
                            </span>
                          </div>
                          <p className="font-mono text-xs text-[#FBBF24] truncate">{nom.x_username}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        {!nom.is_finalist && rawSub && (
                          <button
                            type="button"
                            onClick={async () => {
                              await approveNomination(rawSub);
                              await loadAdminData();
                              flashNotice(`Approved ${nom.display_name} as a finalist!`);
                            }}
                            className="px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-[#05030A] font-black text-[10px] uppercase"
                          >
                            Approve
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={async () => {
                            if (nom.is_finalist) {
                              await deleteNominee(nom.id);
                            } else {
                              await deleteNomination(nom.id);
                            }
                            await loadAdminData();
                            flashNotice(`Removed ${nom.display_name}.`);
                          }}
                          className="p-2 rounded-lg bg-rose-950/60 border border-rose-500/40 text-rose-300 hover:bg-rose-900/60"
                          title="Delete"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ===================================================================
            TAB 3: LIVE STANDINGS & WINNERS (MATCHING '26)
           =================================================================== */}
        {activeTab === "results" && (
          <div className="space-y-6">
            <div className="p-6 rounded-2xl bg-[#1D0A10] border border-[#FFFFFF]/40 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-[#FFFFFF]/20 border border-[#FFFFFF]/50 flex items-center justify-center text-[#FFFFFF]">
                  <Trophy className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-display font-extrabold text-lg sm:text-xl text-white uppercase">
                    GRAND TOTAL VOTES ACROSS ALL CATEGORIES
                  </h3>
                  <p className="text-xs text-white/60">
                    Live vote tally across all 2027 categories
                  </p>
                </div>
              </div>
              <div className="text-center sm:text-right">
                <div className="text-3xl sm:text-5xl font-display font-extrabold text-[#FFFFFF]">
                  {grandTotalVotes.toLocaleString()}
                </div>
                <span className="text-[10px] uppercase font-bold text-white/55">
                  Total Vote Credits Cast
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {categories.map((cat) => {
                const catNoms = nominees.filter((n) => n.category_id === cat.id && n.is_finalist);
                const manualId = manualWinners[cat.id];
                return (
                  <div
                    key={cat.id}
                    className="p-5 rounded-2xl bg-[#1D0A10] border border-white/15 space-y-4"
                  >
                    <div className="flex items-center justify-between border-b border-white/10 pb-3">
                      <div>
                        <h4 className="font-display font-extrabold text-white uppercase text-sm">
                          {cat.title}
                        </h4>
                        <span className="text-[10px] text-[#FBBF24]">
                          Total: {catNoms.reduce((sum, n) => sum + n.votes, 0)} votes
                        </span>
                      </div>
                      {manualId ? (
                        <button
                          type="button"
                          onClick={() =>
                            setManualWinners((prev) => ({ ...prev, [cat.id]: null }))
                          }
                          className="text-[10px] text-[#E4E4E7] underline"
                        >
                          Reset to Votes
                        </button>
                      ) : (
                        <span className="text-[10px] text-white/45">Auto: Highest Votes Wins</span>
                      )}
                    </div>

                    {catNoms.length === 0 ? (
                      <p className="text-xs text-white/50">
                        No approved finalists in this category yet.
                      </p>
                    ) : (
                      <div className="space-y-2">
                        {catNoms
                          .slice()
                          .sort((a, b) => b.votes - a.votes)
                          .map((nom) => {
                            const isWinner = manualId === nom.id;
                            return (
                              <div
                                key={nom.id}
                                className={`p-3 rounded-xl border flex items-center justify-between gap-2 ${
                                  isWinner
                                    ? "bg-[#FBBF24]/15 border-[#FBBF24]"
                                    : "bg-[#120609]/60 border-white/10"
                                }`}
                              >
                                <div className="min-w-0">
                                  <p className="font-bold text-xs text-white truncate">
                                    {nom.display_name} <span className="text-[#FBBF24]">{nom.x_username}</span>
                                  </p>
                                  <p className="text-[10px] text-white/55">{nom.votes} votes</p>
                                </div>
                                <button
                                  type="button"
                                  onClick={async () => {
                                    const matched = finalistRecords.find((f) => f.id === nom.id);
                                    await saveWinner({
                                      category_id: cat.id,
                                      nominee_id: nom.id,
                                      handle: matched?.handle || nom.x_username,
                                      display_name: matched?.display_name || nom.display_name,
                                      photo_url: matched?.photo_url || nom.avatar_url || "",
                                    });
                                    setManualWinners((prev) => ({ ...prev, [cat.id]: nom.id }));
                                    flashNotice(`Crowned ${nom.display_name} in ${cat.title}!`);
                                  }}
                                  className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase shrink-0 ${
                                    isWinner
                                      ? "bg-[#FBBF24] text-[#120609]"
                                      : "bg-white/10 hover:bg-[#FBBF24] hover:text-[#120609] text-white"
                                  }`}
                                >
                                  {isWinner ? "CROWNED" : "Crown Winner"}
                                </button>
                              </div>
                            );
                          })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </main>

      {/* Add Category Modal (Matching '26) */}
      {showAddCatModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 font-mono">
          <div className="w-full max-w-md rounded-2xl bg-[#1D0A10] border border-white/20 p-6 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <Trophy className="w-5 h-5 text-[#E4E4E7]" />
                <h3 className="font-display font-extrabold text-lg text-white uppercase">
                  CREATE NEW CATEGORY
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowAddCatModal(false)}
                className="text-white/60 hover:text-white p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateCategory} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase text-white/80 mb-1.5">
                  Category Title *
                </label>
                <input
                  type="text"
                  required
                  value={newCatTitle}
                  onChange={(e) => setNewCatTitle(e.target.value)}
                  placeholder="e.g. Best Remix or Best Moment"
                  className="w-full px-4 py-2.5 rounded-xl bg-[#120609] border border-white/20 text-white text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-white/80 mb-1.5">
                  Submission Mode
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: "account", label: "Stan Account", desc: "Handle + Avatar" },
                    { id: "music", label: "Song / Album", desc: "Title + Cover" },
                    { id: "artist", label: "Artist / Idol", desc: "Artist + Photo" },
                  ].map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setNewCatType(t.id as "account" | "music" | "artist")}
                      className={`p-2 rounded-xl border text-left ${
                        newCatType === t.id
                          ? "bg-[#FBBF24]/20 border-[#FBBF24] text-white"
                          : "bg-[#120609] border-white/10 text-white/55"
                      }`}
                    >
                      <div className="text-[11px] font-bold">{t.label}</div>
                      <div className="text-[9px] text-white/45 mt-0.5">{t.desc}</div>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-white/80 mb-1.5">
                  Short Description
                </label>
                <textarea
                  rows={2}
                  value={newCatDesc}
                  onChange={(e) => setNewCatDesc(e.target.value)}
                  placeholder="Describe this award..."
                  className="w-full px-4 py-2.5 rounded-xl bg-[#120609] border border-white/20 text-white text-xs resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddCatModal(false)}
                  className="px-4 py-2 rounded-xl bg-[#120609] text-white/65 text-xs font-bold uppercase"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 rounded-xl bg-[#FBBF24] hover:bg-[#F59E0B] text-[#120609] font-black text-xs uppercase"
                >
                  CREATE CATEGORY
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}
