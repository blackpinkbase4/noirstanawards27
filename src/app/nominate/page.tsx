"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { NOIR_STAN_CATEGORIES, getFormConfig } from "@/lib/categories";
import { readAndCompressPhoto, submitNomination } from "@/lib/dataService";
import { useShowSettings } from "@/lib/showState";
import { Sparkles, Camera, Upload, CheckCircle2, Lock, ArrowRight } from "lucide-react";

export default function NominatePage() {
  const { settings } = useShowSettings();
  const [categoryId, setCategoryId] = useState(NOIR_STAN_CATEGORIES[0].id);
  const [firstValue, setFirstValue] = useState("");
  const [secondValue, setSecondValue] = useState("");
  const [photoUrl, setPhotoUrl] = useState("");
  const [submittedMsg, setSubmittedMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const activeCategory =
    NOIR_STAN_CATEGORIES.find((c) => c.id === categoryId) || NOIR_STAN_CATEGORIES[0];
  const formConfig = getFormConfig(activeCategory.kind);

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const compressed = await readAndCompressPhoto(file);
    if (compressed) setPhotoUrl(compressed);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittedMsg(null);
    setErrorMsg(null);

    if (!firstValue.trim() || !secondValue.trim() || !photoUrl.trim()) {
      setErrorMsg("Please fill in all fields (username/title, display name/artist, and photo) before submitting.");
      return;
    }

    const label =
      formConfig.showAt && firstValue.trim()
        ? `@${firstValue.trim().replace(/^@/, "")}`
        : firstValue.trim();

    const res = await submitNomination({
      category_id: categoryId,
      handle: label,
      display_name: secondValue.trim(),
      photo_url: photoUrl,
    });

    if (!res.ok) {
      setErrorMsg(res.error || "Could not submit nomination. Please try again.");
      return;
    }

    setSubmittedMsg(`Nomination received for ${label} in ${activeCategory.title}!`);
    setFirstValue("");
    setSecondValue("");
    setPhotoUrl("");
    setTimeout(() => setSubmittedMsg(null), 5000);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#120609] text-[#FFFFFF]">
      <Navbar />

      <main className="flex-1 max-w-2xl w-full mx-auto px-4 sm:px-6 py-12 space-y-8">
        <div className="text-center space-y-3">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#FBBF24]/20 border border-[#FBBF24]/50 text-[#FBBF24] font-mono text-xs font-bold uppercase tracking-widest">
            <Sparkles className="w-3.5 h-3.5" />
            <span>PHASE 1: CALL FOR NOMINATIONS</span>
          </div>
          <h1 className="text-4xl sm:text-5xl font-display font-bold uppercase tracking-tight chrome-text">
            SUBMIT YOUR NOMINEES
          </h1>
          <p className="text-xs sm:text-sm text-zinc-400 font-mono max-w-lg mx-auto">
            Nominate your favorite Stan Twitter accounts, songs, albums, artists, and music videos for the 2027 edition.
          </p>
        </div>

        {!settings.nominations_open ? (
          <div className="p-8 sm:p-10 rounded-3xl bg-[#1D0A10] border border-white/15 text-center space-y-5 shadow-2xl">
            <div className="w-14 h-14 rounded-2xl bg-[#120609] border border-white/15 flex items-center justify-center mx-auto text-[#FBBF24]">
              <Lock className="w-6 h-6" />
            </div>
            <div className="space-y-2">
              <h2 className="font-display font-bold text-2xl uppercase text-white">
                NOMINATIONS ARE CLOSED
              </h2>
              <p className="text-xs font-mono text-zinc-400 max-w-md mx-auto">
                The 2027 nomination window is currently closed by the organizers. Check out the official nominees or head to the voting booth!
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <Link
                href="/nominees"
                className="px-6 py-3 rounded-full bg-[#FBBF24] hover:bg-[#F59E0B] text-[#120609] font-mono text-xs font-bold uppercase inline-flex items-center gap-2"
              >
                <span>VIEW NOMINEES</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <Link
                href="/vote"
                className="px-6 py-3 rounded-full bg-[#120609] border border-white/20 text-white font-mono text-xs font-bold uppercase hover:border-[#FBBF24]"
              >
                ENTER VOTING BOOTH
              </Link>
            </div>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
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
                  {formConfig.badge}
                </span>
              </div>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-[#120609] border border-white/15 text-white font-mono text-xs focus:outline-none focus:border-[#FBBF24]"
              >
                {NOIR_STAN_CATEGORIES.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    #{cat.num} — {cat.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-mono font-bold uppercase tracking-wider text-zinc-200">
                {formConfig.firstLabel}
              </label>
              <div className="relative">
                {formConfig.showAt && (
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400 font-mono text-sm">
                    @
                  </span>
                )}
                <input
                  type="text"
                  value={firstValue}
                  onChange={(e) => setFirstValue(e.target.value)}
                  placeholder={formConfig.firstPlaceholder}
                  className={`w-full ${
                    formConfig.showAt ? "pl-8" : "pl-4"
                  } pr-4 py-3 rounded-xl bg-[#120609] border border-white/15 text-white placeholder-zinc-500 font-mono text-xs focus:outline-none focus:border-[#FBBF24]`}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-mono font-bold uppercase tracking-wider text-zinc-200">
                {formConfig.secondLabel}
              </label>
              <input
                type="text"
                value={secondValue}
                onChange={(e) => setSecondValue(e.target.value)}
                placeholder={formConfig.secondPlaceholder}
                className="w-full px-4 py-3 rounded-xl bg-[#120609] border border-white/15 text-white placeholder-zinc-500 font-mono text-xs focus:outline-none focus:border-[#FBBF24]"
              />
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-mono font-bold uppercase tracking-wider text-zinc-200">
                {formConfig.photoLabel}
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
                      onChange={handlePhotoUpload}
                      className="hidden"
                    />
                  </label>
                  <input
                    type="url"
                    value={photoUrl.startsWith("data:") ? "" : photoUrl}
                    onChange={(e) => setPhotoUrl(e.target.value)}
                    placeholder="or paste direct image URL (https://...)"
                    className="w-full px-3 py-2 rounded-lg bg-[#120609] border border-white/15 text-white placeholder-zinc-500 font-mono text-xs focus:outline-none focus:border-[#FBBF24]"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-4 rounded-xl bg-[#FBBF24] hover:bg-[#F59E0B] text-[#120609] font-display font-extrabold text-xs uppercase tracking-widest shadow-[0_0_25px_rgba(251,191,36,0.45)] hover:opacity-95 transition-all flex items-center justify-center gap-2"
            >
              <Sparkles className="w-4 h-4" />
              <span>{formConfig.submitText}</span>
            </button>
          </form>
        )}
      </main>

      <Footer />
    </div>
  );
}
