import React from "react";

export function AwardLogo27({ className = "w-64 sm:w-72" }: { className?: string }) {
  return (
    <div className={`relative flex items-center justify-center mx-auto ${className}`}>
      {/* 35mm Golden-Hour & Blossom Pink Stage Glow */}
      <div
        className="absolute -inset-4 rounded-3xl blur-3xl opacity-60 pointer-events-none"
        style={{
          background:
            "radial-gradient(circle at 50% 40%, rgba(244,185,66,0.42), rgba(244,114,182,0.22) 52%, rgba(52,211,153,0.12) 72%, transparent 85%)",
        }}
      />

      {/* Glowing Golden-Hour Poster Card */}
      <div className="relative w-full aspect-[3/4] rounded-2xl sm:rounded-3xl overflow-hidden border border-[#F4B942]/45 shadow-[0_18px_50px_rgba(244,185,66,0.28)] bg-[#09110D] group transition-transform duration-500 hover:scale-[1.02]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/nsawards-27-trophy.jpg"
          alt="NSAwards '27 Official Trophy"
          className="w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#09110D]/80 via-transparent to-transparent pointer-events-none" />
      </div>
    </div>
  );
}
