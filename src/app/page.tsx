"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  BarChart3,
  Bell,
  Camera,
  CheckCircle2,
  Crown,
  Disc3,
  Film,
  Flame,
  Laugh,
  Mic,
  Music,
  Palette,
  Sparkles,
  TrendingUp,
  Trophy,
  Tv,
  Upload,
  Users,
  Video,
  Vote,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { HeroSideClips, MobileHeroPopStrip, ScrollSidePopGallery } from "@/components/AmbientSideReels";
import { NOIR_STAN_CATEGORIES, getFormConfig } from "@/lib/categories";
import { readAndCompressPhoto, submitNomination } from "@/lib/dataService";

const ICON_MAP: Record<string, React.ElementType> = {
  Users,
  Bell,
  TrendingUp,
  BarChart3,
  Palette,
  Film,
  Laugh,
  Sparkles,
  Crown,
  Flame,
  Trophy,
  Mic,
  Disc3,
  Music,
  Video,
};

const MOVING_BIG_ACCOUNTS = [
  { id: 1, name: "buffys", handle: "@buffys", avatar: "/accounts/buffys.jpg" },
  { id: 2, name: "arianatorswildt", handle: "@arianatorswildt", avatar: "/accounts/arianatorswildt.jpg" },
  { id: 3, name: "erenfromtargets", handle: "@erenfromtargets", avatar: "/accounts/erenfromtargets.jpg" },
  { id: 4, name: "pinknoir_4", handle: "@pinknoir_4", avatar: "/accounts/pinknoir_4.jpg" },
  { id: 5, name: "everpinkarea", handle: "@everpinkarea", avatar: "/accounts/everpinkarea.jpg" },
  { id: 6, name: "willnights1", handle: "@willnights1", avatar: "/accounts/willnights1.jpg" },
  { id: 7, name: "yk2aii", handle: "@yk2aii", avatar: "/accounts/yk2aii.jpg" },
  { id: 8, name: "truestoryarix", handle: "@truestoryarix", avatar: "/accounts/truestoryarix.jpg" },
  { id: 9, name: "lalisatto", handle: "@lalisatto", avatar: "/accounts/lalisatto.jpg" },
  { id: 10, name: "dieforyous", handle: "@dieforyous", avatar: "/accounts/dieforyous.jpg" },
];

function MovingSquareAccountCard({ acc }: { acc: (typeof MOVING_BIG_ACCOUNTS)[0] }) {
  return (
    <div className="mx-3 w-48 sm:w-52 aspect-square rounded-2xl overflow-hidden bg-[#1D0A10] border border-white/15 hover:border-[#FBBF24] transition-all shadow-2xl shrink-0 relative group">
      {acc.avatar ? (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img
          src={acc.avatar}
          alt={acc.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
      ) : (
        <div className="w-full h-full bg-gradient-to-br from-[#2B1018] via-[#1D0A10] to-[#2B1018] flex items-center justify-center">
          <span className="font-display font-bold text-5xl text-white/15">
            {acc.id < 10 ? `0${acc.id}` : acc.id}
          </span>
        </div>
      )}

      <div className="absolute inset-0 bg-gradient-to-t from-[#0A0305] via-[#0A0305]/30 to-transparent" />

      <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2">
        <p className="font-display font-bold text-base text-white tracking-wide truncate">
          {acc.handle}
        </p>
        <BadgeCheck className="w-4 h-4 text-[#FBBF24] shrink-0" />
      </div>
    </div>
  );
}

export default function HomePage() {
  const [selectedCat, setSelectedCat] = useState(NOIR_STAN_CATEGORIES[0].id);
  const [xUsername, setXUsername] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [photoUrl, setPhotoUrl] = useState("");
  const [submittedMsg, setSubmittedMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const activeCategoryObj =
    NOIR_STAN_CATEGORIES.find((c) => c.id === selectedCat) || NOIR_STAN_CATEGORIES[0];
  const fieldConfig = getFormConfig(activeCategoryObj.kind);

  const handleDemoSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittedMsg(null);
    setErrorMsg(null);

    if (!xUsername.trim() || !displayName.trim() || !photoUrl.trim()) {
      setErrorMsg("Please fill in all fields (username/title, display name/artist, and photo) before submitting.");
      return;
    }

    const label =
      fieldConfig.showAt && xUsername.trim()
        ? "@" + xUsername.trim().replace(/^@/, "")
        : xUsername.trim();

    const res = await submitNomination({
      category_id: selectedCat,
      handle: label,
      display_name: displayName.trim(),
      photo_url: photoUrl,
    });

    if (!res.ok) {
      setErrorMsg(res.error || "Could not submit nomination. Please try again.");
      return;
    }

    setSubmittedMsg(`Nomination received for ${label} in ${activeCategoryObj.title}!`);
    setXUsername("");
    setDisplayName("");
    setPhotoUrl("");
    setTimeout(() => setSubmittedMsg(null), 5000);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#120609] text-[#FFFFFF] relative overflow-x-hidden">
      <Navbar />

      <div
        className="fixed inset-0 pointer-events-none opacity-75 z-0"
        style={{
          background:
            "radial-gradient(circle at 50% 10%, rgba(225,29,72,0.32), transparent 50%), radial-gradient(circle at 20% 35%, rgba(251,113,133,0.18), transparent 42%), radial-gradient(circle at 80% 40%, rgba(253,224,71,0.16), transparent 42%)",
        }}
      />

      <main className="flex-1 relative z-10">
        <section className="relative w-full overflow-hidden -mt-16 pt-28 sm:pt-36 pb-12 px-4 sm:px-6 lg:px-8">
          {/* Full-Bleed Velvet Stage Curtain Background */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/stage-hero.jpg"
            alt=""
            aria-hidden="true"
            className="absolute inset-0 w-full h-full object-cover object-center pointer-events-none"
          />
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                "linear-gradient(180deg, rgba(10,3,5,0.42) 0%, rgba(10,3,5,0.32) 48%, rgba(18,6,9,0.92) 92%, #120609 100%)",
            }}
          />

          <div className="relative z-10 max-w-7xl mx-auto text-center space-y-7">
            <HeroSideClips />

            <div className="relative z-10 max-w-2xl mx-auto pt-4 sm:pt-8">
              <h1 className="font-display font-bold text-4xl sm:text-6xl uppercase tracking-tight leading-none text-white drop-shadow-[0_4px_24px_rgba(0,0,0,0.75)]">
                THE CULTURE. THE CHAOS.{" "}
                <span className="text-[#FBBF24]">
                  THE CROWN.
                </span>
              </h1>
            </div>

            <div className="relative z-10 flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
              <a
                href="#nominate-section"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 rounded-full bg-[#FBBF24] hover:bg-[#F59E0B] text-[#120609] font-display font-bold text-sm uppercase tracking-widest shadow-[0_0_28px_rgba(251,191,36,0.45)] transition-all"
              >
                <Sparkles className="w-4 h-4" />
                <span>SUBMIT A NOMINATION</span>
              </a>

              <Link
                href="/vote"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 rounded-full bg-[#120609]/80 hover:bg-[#2B1018] backdrop-blur-md border border-white/35 text-white font-display font-bold text-sm uppercase tracking-widest transition-all"
              >
                <Vote className="w-4 h-4 text-[#FBBF24]" />
                <span>ENTER VOTING BOOTH</span>
              </Link>
            </div>

            <div className="pt-1 relative z-10">
              <Link
                href="/rules"
                className="inline-flex items-center gap-1.5 font-mono text-xs text-white/90 hover:text-[#FBBF24] uppercase tracking-wider transition-colors drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)]"
              >
                <span>OFFICIAL RULES &amp; CONDUCT</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <MobileHeroPopStrip />
          </div>
        </section>

        <section className="py-8 my-6 bg-[#0A0305]/85 border-y border-white/10 overflow-hidden">
          <p className="text-center font-display font-bold text-lg sm:text-xl uppercase tracking-wider text-zinc-200 mb-5 px-4">
            Make yourself an iconic stan acc
          </p>
          <div className="marquee-wrapper overflow-hidden">
            <div className="animate-marquee-left">
              {[...MOVING_BIG_ACCOUNTS, ...MOVING_BIG_ACCOUNTS].map((acc, idx) => (
                <MovingSquareAccountCard key={`sq-${idx}`} acc={acc} />
              ))}
            </div>
          </div>
        </section>

        <section className="py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto relative">
          <ScrollSidePopGallery />

          <div id="nominate-section" className="max-w-2xl mx-auto space-y-6 relative z-10">
            <div className="text-center space-y-2">
              <h2 className="text-3xl sm:text-5xl font-display font-bold uppercase text-white tracking-tight">
                SUBMIT YOUR NOMINEES
              </h2>
              <p className="text-xs sm:text-sm text-zinc-400 font-mono">
                Nominate your favorite Stan Twitter creators, songs, albums, and music videos below!
              </p>
            </div>

            <form
              onSubmit={handleDemoSubmit}
              className="p-6 sm:p-8 rounded-3xl bg-[#1D0A10] border border-white/15 space-y-5 shadow-2xl text-left"
            >
              {errorMsg && (
                <div className="p-3.5 rounded-xl bg-red-500/15 border border-red-400/50 text-red-200 text-xs font-mono">
                  {errorMsg}
                </div>
              )}

              {submittedMsg && (
                <div className="p-3.5 rounded-xl bg-emerald-500/15 border border-emerald-400/50 text-emerald-200 text-xs font-mono flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>{submittedMsg}</span>
                </div>
              )}

              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <label className="block text-xs font-mono font-bold uppercase tracking-wider text-zinc-200">
                    1. Select Award Category
                  </label>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#FBBF24]/15 border border-[#FBBF24]/40 text-[#FBBF24] font-mono text-[10px] font-bold uppercase">
                    {fieldConfig.badge}
                  </span>
                </div>
                <select
                  value={selectedCat}
                  onChange={(e) => setSelectedCat(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-[#120609] border border-white/20 text-white font-mono text-xs focus:outline-none focus:border-[#FBBF24]"
                >
                  {NOIR_STAN_CATEGORIES.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.title}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-mono font-bold uppercase tracking-wider text-zinc-300">
                  {fieldConfig.firstLabel}
                </label>
                <div className="relative">
                  {fieldConfig.showAt && (
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500 font-mono text-sm">
                      @
                    </span>
                  )}
                  <input
                    type="text"
                    value={xUsername}
                    onChange={(e) => setXUsername(e.target.value)}
                    placeholder={fieldConfig.firstPlaceholder}
                    className={`w-full ${
                      fieldConfig.showAt ? "pl-8 pr-4" : "px-4"
                    } py-3 rounded-xl bg-[#120609] border border-white/20 text-white placeholder-zinc-600 font-mono text-xs focus:outline-none focus:border-[#FBBF24]`}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-mono font-bold uppercase tracking-wider text-zinc-300">
                  {fieldConfig.secondLabel}
                </label>
                <input
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder={fieldConfig.secondPlaceholder}
                  className="w-full px-4 py-3 rounded-xl bg-[#120609] border border-white/20 text-white placeholder-zinc-600 font-mono text-xs focus:outline-none focus:border-[#FBBF24]"
                />
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-mono font-bold uppercase tracking-wider text-zinc-300">
                  {fieldConfig.photoLabel}
                </label>
                <div className="flex flex-col sm:flex-row items-center gap-4">
                  <div className="w-16 h-16 rounded-xl bg-[#120609] border border-white/20 overflow-hidden flex items-center justify-center shrink-0">
                    {photoUrl ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img src={photoUrl} alt="Nominee preview" className="w-full h-full object-cover" />
                    ) : (
                      <Camera className="w-6 h-6 text-zinc-500" />
                    )}
                  </div>
                  <div className="flex-1 w-full space-y-2">
                    <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#120609] border border-white/20 text-zinc-200 hover:text-white hover:border-[#FBBF24] cursor-pointer font-mono text-xs transition-colors">
                      <Upload className="w-4 h-4 text-[#FBBF24]" />
                      <span>Upload Photo</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          const compressed = await readAndCompressPhoto(file);
                          if (compressed) setPhotoUrl(compressed);
                        }}
                        className="hidden"
                      />
                    </label>
                    <input
                      type="url"
                      value={photoUrl.startsWith("data:") ? "" : photoUrl}
                      onChange={(e) => setPhotoUrl(e.target.value)}
                      placeholder="or paste direct image URL (https://...)"
                      className="w-full px-3 py-2 rounded-lg bg-[#120609] border border-white/20 text-white placeholder-zinc-600 font-mono text-xs focus:outline-none focus:border-[#FBBF24]"
                    />
                  </div>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-4 rounded-xl bg-[#FBBF24] hover:bg-[#F59E0B] text-[#120609] font-display font-bold text-sm uppercase tracking-widest shadow-[0_0_25px_rgba(251,191,36,0.4)] transition-all"
              >
                {fieldConfig.submitText}
              </button>
            </form>
          </div>
        </section>

        <section
          id="categories-section"
          className="py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-8 relative z-10"
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-white/10 pb-6">
            <div>
              <div className="font-mono text-xs font-bold uppercase tracking-widest text-[#FBBF24] flex items-center gap-2">
                <Tv className="w-4 h-4" />
                <span>2027 CATEGORIES</span>
              </div>
              <h2 className="text-3xl sm:text-5xl font-display font-bold uppercase text-white tracking-tight mt-1">
                AWARD CATEGORIES
              </h2>
            </div>
            <Link
              href="/vote"
              className="inline-flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-widest text-zinc-300 hover:text-[#FBBF24] transition-colors"
            >
              <span>VIEW LIVE BALLOTS</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {NOIR_STAN_CATEGORIES.map((cat) => {
              const Icon = ICON_MAP[cat.iconName] || Trophy;
              return (
                <div
                  key={cat.id}
                  className="p-6 rounded-2xl bg-[#1D0A10] border border-white/15 hover:border-[#FBBF24] transition-all flex flex-col justify-between group space-y-4"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="w-10 h-10 rounded-xl bg-[#120609] border border-white/15 flex items-center justify-center text-zinc-200 group-hover:bg-[#FBBF24] group-hover:text-[#120609] group-hover:border-[#FBBF24] transition-all">
                        <Icon className="w-5 h-5" />
                      </div>
                      <span className="font-mono text-xs text-zinc-500 font-bold">#{cat.num}</span>
                    </div>

                    <h3 className="font-display font-bold text-xl text-white uppercase tracking-wide group-hover:text-[#FBBF24] transition-colors">
                      {cat.title}
                    </h3>
                    <p className="text-xs text-zinc-400 font-mono leading-relaxed line-clamp-2">
                      {cat.description}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-white/10 flex items-center justify-between font-mono text-xs">
                    <span className="text-zinc-500 font-semibold">10 VOTE UNITS</span>
                    <Link
                      href={`/vote?category=${cat.id}`}
                      className="text-zinc-200 hover:text-[#FBBF24] font-bold uppercase tracking-wider flex items-center gap-1 transition-colors"
                    >
                      <span>VOTE</span>
                      <ArrowRight className="w-3 h-3" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
