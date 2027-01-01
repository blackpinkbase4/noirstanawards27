"use client";

import React from "react";

interface YouTubeClipProps {
  videoId: string;
  title: string;
  artist: string;
  tilt?: string;
}

function YouTubeReelFrame({ videoId, title, artist, tilt = "" }: YouTubeClipProps) {
  const embedUrl = `https://www.youtube.com/embed/${videoId}?autoplay=1&mute=1&loop=1&playlist=${videoId}&controls=0&modestbranding=1&rel=0&playsinline=1`;

  return (
    <div
      className={`relative w-[280px] aspect-video rounded-2xl overflow-hidden border border-[#FBBF24]/30 shadow-[0_15px_35px_rgba(0,0,0,0.85)] bg-[#120609] ${tilt}`}
    >
      {/* Instant MV thumbnail so there is zero blank wait while video buffers */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={`https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`}
        alt={`${artist} - ${title}`}
        className="absolute inset-0 w-full h-full object-cover pointer-events-none"
      />
      <iframe
        src={embedUrl}
        title={`${artist} - ${title}`}
        allow="autoplay; encrypted-media; picture-in-picture"
        style={{ width: "100%", height: "100%" }}
        className="absolute inset-0 z-[1] w-full h-full pointer-events-none border-0"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-black/15 pointer-events-none" />
      <div className="absolute bottom-2 left-2.5 right-2.5 pointer-events-none">
        <p className="font-display font-bold text-xs text-white uppercase leading-tight truncate tracking-wide">
          {title}
        </p>
        <p className="text-[9px] font-mono text-[#FBBF24] font-bold uppercase truncate">
          {artist}
        </p>
      </div>
    </div>
  );
}

export function HeroSideClips() {
  return (
    <>
      <div className="hidden lg:block absolute left-2 xl:left-4 top-28 z-10 animate-float-glow">
        <YouTubeReelFrame
          videoId="qDf7G83rcH8"
          title="Met My Match"
          artist="Say Now"
          tilt="-rotate-3"
        />
      </div>

      <div
        className="hidden lg:block absolute right-2 xl:right-4 top-28 z-10 animate-float-glow"
        style={{ animationDelay: "1.4s" }}
      >
        <YouTubeReelFrame
          videoId="tzGw9LOZhDA"
          title="Right Back!"
          artist="KARLEE GIRL"
          tilt="rotate-3"
        />
      </div>
    </>
  );
}

export function MobileHeroPopStrip() {
  const clips = [
    { videoId: "qDf7G83rcH8", title: "Met My Match", artist: "Say Now" },
    { videoId: "tzGw9LOZhDA", title: "Right Back!", artist: "KARLEE GIRL" },
    { videoId: "Zh4t2TaeA38", title: "Melatonin", artist: "Tinashe" },
    { videoId: "FyS5dAywkEo", title: "SaWaDiKa", artist: "LISA" },
  ];

  return (
    <div className="lg:hidden pt-4 -mx-4 sm:-mx-6 px-4 sm:px-6 overflow-x-auto snap-x snap-mandatory flex items-center gap-3 scrollbar-none">
      {clips.map((clip) => (
        <div key={clip.videoId} className="shrink-0 snap-start">
          <YouTubeReelFrame
            videoId={clip.videoId}
            title={clip.title}
            artist={clip.artist}
          />
        </div>
      ))}
    </div>
  );
}

export function ScrollSidePopGallery() {
  return (
    <div className="hidden xl:flex justify-between items-center max-w-7xl mx-auto px-2 -my-6 relative z-10 pointer-events-none">
      <div className="-rotate-2 pointer-events-auto">
        <YouTubeReelFrame videoId="Zh4t2TaeA38" title="Melatonin" artist="Tinashe" />
      </div>
      <div className="rotate-2 pointer-events-auto">
        <YouTubeReelFrame videoId="FyS5dAywkEo" title="SaWaDiKa" artist="LISA" />
      </div>
    </div>
  );
}
