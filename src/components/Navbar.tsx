"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/nominate", label: "Nominate" },
  { href: "/nominees", label: "Nominees" },
  { href: "/vote", label: "Vote", highlight: true },
  { href: "/winners", label: "Winners" },
  { href: "/rules", label: "Rules" },
  { href: "/admin", label: "Admin" },
];

export function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 w-full bg-[#0A0305]/35 backdrop-blur-md border-b border-white/15">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center space-x-1.5 whitespace-nowrap">
          <span className="font-display font-bold text-xl sm:text-2xl text-[#FFFFFF] tracking-wider uppercase">
            NSAWARDS
          </span>
          <span className="font-display font-bold text-xl sm:text-2xl text-[#FBBF24]">
            &apos;27
          </span>
        </Link>

        <nav className="hidden md:flex items-center space-x-6 text-sm font-medium">
          {NAV_LINKS.map((link) => {
            const isActive = pathname === link.href;

            if (link.highlight) {
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className="px-5 py-1.5 rounded-full bg-[#FBBF24] hover:bg-[#F59E0B] text-[#120609] font-bold text-xs uppercase tracking-wider transition-all shadow-[0_0_20px_rgba(251,191,36,0.4)]"
                >
                  {link.label}
                </Link>
              );
            }

            return (
              <Link
                key={link.href}
                href={link.href}
                className={`transition-colors text-xs font-semibold uppercase tracking-wider ${
                  isActive ? "text-[#FBBF24]" : "text-zinc-300 hover:text-white"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="md:hidden p-2 text-zinc-300 hover:text-white"
          aria-label="Toggle navigation"
        >
          {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {open && (
        <div className="md:hidden border-t border-white/10 bg-[#120609] px-5 py-4 space-y-2.5">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              className={`block py-1.5 text-xs font-bold uppercase tracking-wider ${
                link.highlight || pathname === link.href ? "text-[#FBBF24]" : "text-zinc-300"
              }`}
            >
              {link.label}
            </Link>
          ))}
        </div>
      )}
    </header>
  );
}
