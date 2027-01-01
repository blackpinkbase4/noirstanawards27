import React from "react";

export function BeachHeroView() {
  return (
    <div className="relative w-full max-w-3xl mx-auto rounded-3xl overflow-hidden border border-white/30 shadow-[0_20px_60px_rgba(14,165,233,0.35)] bg-gradient-to-b from-[#38BDF8] via-[#FB7185]/75 to-[#0284C7]">
      {/* Scenic 35mm California Beach Sunset & Ocean View */}
      <div className="relative h-56 sm:h-72 w-full overflow-hidden">
        {/* Sky -> Golden Sunset -> Ocean Horizon */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, #0EA5E9 0%, #7DD3FC 34%, #FDE68A 62%, #FB7185 74%, #0369A1 75%, #06B6D4 88%, #FDE68A 100%)",
          }}
        />

        {/* Glowing Summer Sun */}
        <div className="absolute left-1/2 top-[44%] -translate-x-1/2 -translate-y-1/2 w-28 h-28 sm:w-36 sm:h-36 rounded-full bg-gradient-to-b from-[#FFFBEB] via-[#FDE047] to-[#FB923C] shadow-[0_0_70px_rgba(253,224,71,0.95)] opacity-95" />

        {/* Sun Reflection on Ocean */}
        <div
          className="absolute left-1/2 top-[75%] -translate-x-1/2 w-32 sm:w-44 h-14 opacity-60 blur-[2px]"
          style={{
            background:
              "radial-gradient(ellipse at top, rgba(254,240,138,0.95), rgba(251,146,60,0.4) 55%, transparent 80%)",
          }}
        />

        {/* Soft Summer Clouds */}
        <div className="absolute top-6 left-8 w-28 h-7 rounded-full bg-white/45 blur-md" />
        <div className="absolute top-12 right-10 w-36 h-8 rounded-full bg-white/40 blur-md" />

        {/* SVG Palm Trees + Ocean Waves + Sandy Shore */}
        <svg
          viewBox="0 0 800 300"
          preserveAspectRatio="none"
          className="absolute inset-0 w-full h-full"
          aria-hidden="true"
        >
          {/* Left Palm Tree Silhouette */}
          <path d="M55 300 Q70 210 95 125 L108 128 Q84 212 72 300 Z" fill="#082F49" opacity="0.9" />
          <path d="M100 128 Q50 100 15 125 Q55 125 98 134 Z" fill="#082F49" />
          <path d="M100 128 Q60 75 30 78 Q70 96 100 132 Z" fill="#082F49" />
          <path d="M102 128 Q105 68 145 72 Q115 95 104 132 Z" fill="#082F49" />
          <path d="M102 128 Q150 96 185 125 Q142 118 102 134 Z" fill="#082F49" />
          <path d="M100 132 Q62 142 35 168 Q72 152 100 136 Z" fill="#082F49" />

          {/* Right Palm Tree Silhouette */}
          <path d="M745 300 Q725 205 698 115 L686 118 Q710 208 726 300 Z" fill="#082F49" opacity="0.9" />
          <path d="M692 118 Q742 90 782 116 Q740 116 694 124 Z" fill="#082F49" />
          <path d="M692 118 Q732 62 764 66 Q724 84 692 122 Z" fill="#082F49" />
          <path d="M690 118 Q686 58 646 62 Q676 85 688 122 Z" fill="#082F49" />
          <path d="M690 118 Q640 88 608 116 Q650 108 690 124 Z" fill="#082F49" />
          <path d="M692 122 Q732 132 760 158 Q722 142 692 126 Z" fill="#082F49" />

          {/* Shimmering Ocean Wave Lines */}
          <path d="M0 245 Q120 232 240 245 T480 245 T720 245 T800 242 L800 300 L0 300 Z" fill="#06B6D4" opacity="0.65" />
          <path d="M0 264 Q150 250 300 264 T600 264 T800 260 L800 300 L0 300 Z" fill="#FEF3C7" opacity="0.88" />
          <path d="M0 278 Q180 268 360 278 T720 278 T800 275 L800 300 L0 300 Z" fill="#FDE68A" />
        </svg>

        {/* Bottom Glass Caption */}
        <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between gap-2 z-10">
          <span className="px-3 py-1 rounded-full bg-[#082F49]/80 backdrop-blur-md border border-white/25 text-[10px] font-mono font-bold uppercase tracking-widest text-[#FEF08A]">
            NSAWARDS &apos;27 • SUMMER BEACH EDITION
          </span>
          <span className="px-3 py-1 rounded-full bg-white/85 backdrop-blur-md text-[10px] font-mono font-bold uppercase tracking-wider text-[#082F49]">
            RIGHT BACK ERA
          </span>
        </div>
      </div>
    </div>
  );
}
