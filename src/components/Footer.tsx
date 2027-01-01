import React from "react";
import Link from "next/link";

export function Footer() {
  return (
    <footer className="py-10 text-center text-[11px] font-mono text-zinc-500 border-t border-white/10 mt-16 space-y-4 bg-[#0A0305] relative z-10">
      <div className="flex flex-wrap items-center justify-center gap-6 text-xs uppercase tracking-wider font-semibold text-zinc-400">
        <Link className="hover:text-[#FBBF24] transition-colors" href="/">
          Home
        </Link>
        <Link className="hover:text-[#FBBF24] transition-colors" href="/nominate">
          Nominate
        </Link>
        <Link className="hover:text-[#FBBF24] transition-colors" href="/nominees">
          Nominees
        </Link>
        <Link className="hover:text-[#FBBF24] transition-colors" href="/vote">
          Vote
        </Link>
        <Link className="hover:text-[#FBBF24] transition-colors" href="/winners">
          Winners
        </Link>
        <Link className="hover:text-white transition-colors text-zinc-200" href="/rules">
          Rules &amp; FAQ
        </Link>
        <Link className="hover:text-[#FBBF24] transition-colors" href="/admin">
          Admin
        </Link>
      </div>
      <div>&copy; 2027 Noir Stan Awards &bull; The Culture. The Chaos. The Crown.</div>
    </footer>
  );
}
