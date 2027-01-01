import React from "react";
import Link from "next/link";
import { ArrowRight, Flame, Lock, ShieldCheck, Split, Vote, Zap } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

export default function RulesPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#120609] text-white">
      <Navbar />

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
        <div className="text-center space-y-3">
          <h1 className="text-3xl sm:text-5xl font-display font-extrabold uppercase text-white">
            HOW <span className="text-[#FBBF24]">VOTING WORKS</span>
          </h1>
          <p className="text-xs sm:text-sm text-white/70 font-mono max-w-xl mx-auto">
            Everything you need to know about nominating, voting, and winning at NSAwards &apos;27.
          </p>
        </div>

        <div className="space-y-6">
          <section className="p-6 sm:p-8 rounded-3xl bg-[#1D0A10] border border-white/15 space-y-3">
            <div className="flex items-center space-x-3 text-[#FBBF24]">
              <Vote className="w-6 h-6" />
              <h2 className="text-xl font-display font-extrabold uppercase text-white">
                1. 10 Votes Per Category
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-white/75 font-mono leading-relaxed">
              Every fan gets <strong className="text-white">10 votes in every category</strong>. Once you vote in a category, a short wait timer starts — when it finishes, you get 10 fresh votes to vote again!
            </p>
          </section>

          <section className="p-6 sm:p-8 rounded-3xl bg-[#1D0A10] border-2 border-[#E4E4E7]/50 space-y-3">
            <div className="flex items-center space-x-3 text-[#E4E4E7]">
              <Zap className="w-6 h-6 fill-current" />
              <h2 className="text-xl font-display font-extrabold uppercase text-white">
                2. Power Hour (Triple Votes — 30 Votes!)
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-[#E4E4E7]/90 font-mono leading-relaxed">
              During surprise <strong className="text-white">POWER HOURS</strong>, everyone&apos;s votes triple to <strong className="text-white underline">30 VOTES PER CATEGORY</strong>! Keep an eye out and rally your fandom when Power Hour goes live.
            </p>
          </section>

          <section className="p-6 sm:p-8 rounded-3xl bg-[#1D0A10] border border-white/15 space-y-3">
            <div className="flex items-center space-x-3 text-[#FFFFFF]">
              <Split className="w-6 h-6" />
              <h2 className="text-xl font-display font-extrabold uppercase text-white">
                3. Give All 10 or Split Them Up
              </h2>
            </div>
            <ul className="list-disc pl-5 space-y-2 text-xs sm:text-sm text-white/75 font-mono">
              <li><strong className="text-white">All-In:</strong> Put all 10 votes on your #1 favorite.</li>
              <li><strong className="text-white">Split Votes:</strong> Share your 10 votes between multiple faves in the same category.</li>
              <li><strong className="text-white">Come Back &amp; Vote Again:</strong> Once the wait timer ends, you can cast another round of votes.</li>
            </ul>
          </section>

          <section className="p-6 sm:p-8 rounded-3xl bg-[#1D0A10] border border-white/15 space-y-3">
            <div className="flex items-center space-x-3 text-[#FBBF24]">
              <ShieldCheck className="w-6 h-6" />
              <h2 className="text-xl font-display font-extrabold uppercase text-white">
                4. Fair Play Only
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-white/75 font-mono leading-relaxed">
              No fake spam or trying to trick the timer by typing random usernames on the same phone — only real fan votes count.
            </p>
          </section>

          <section className="p-6 sm:p-8 rounded-3xl bg-[#1D0A10] border border-white/15 space-y-3">
            <div className="flex items-center space-x-3 text-[#FFFFFF]">
              <Lock className="w-6 h-6" />
              <h2 className="text-xl font-display font-extrabold uppercase text-white">
                5. When Winners Are Revealed
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-white/75 font-mono leading-relaxed">
              Results stay secret until show night! When winners are announced, everyone gets clean Winner, Runner-Up, and Finalist cards to share on X (no vote numbers shown).
            </p>
          </section>
        </div>

        <div className="text-center pt-4">
          <Link
            href="/vote"
            className="inline-flex items-center gap-2 px-8 py-4 rounded-full bg-[#FBBF24] hover:bg-[#F59E0B] text-[#120609] font-display font-extrabold text-xs uppercase tracking-widest shadow-[0_0_25px_rgba(251,191,36,0.45)]"
          >
            <Flame className="w-4 h-4" />
            <span>Enter Voting Booth</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </main>

      <Footer />
    </div>
  );
}
