"use client";

import React, { useEffect, useRef, useState } from "react";
import { Music, Volume2, VolumeX } from "lucide-react";

export function GlobalSongPlayer() {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const manuallyOffRef = useRef(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    audio.volume = 0.7;

    const tryPlay = () => {
      if (manuallyOffRef.current || !audioRef.current) return;
      const p = audioRef.current.play();
      if (p && typeof p.then === "function") {
        p.then(() => {
          setIsPlaying(true);
          cleanupUnlockListeners();
        }).catch(() => {
          // Browser blocked autoplay until first user touch/click
        });
      }
    };

    const handleFirstInteraction = () => {
      tryPlay();
    };

    const cleanupUnlockListeners = () => {
      window.removeEventListener("pointerdown", handleFirstInteraction);
      window.removeEventListener("touchstart", handleFirstInteraction);
      window.removeEventListener("click", handleFirstInteraction);
      window.removeEventListener("keydown", handleFirstInteraction);
    };

    // Attempt immediate play; if blocked, start on first touch/click anywhere
    tryPlay();
    window.addEventListener("pointerdown", handleFirstInteraction, { passive: true });
    window.addEventListener("touchstart", handleFirstInteraction, { passive: true });
    window.addEventListener("click", handleFirstInteraction, { passive: true });
    window.addEventListener("keydown", handleFirstInteraction, { passive: true });

    return () => {
      cleanupUnlockListeners();
    };
  }, []);

  const toggleSound = (e: React.MouseEvent) => {
    e.stopPropagation();
    const audio = audioRef.current;
    if (!audio) return;

    if (isPlaying) {
      manuallyOffRef.current = true;
      audio.pause();
      setIsPlaying(false);
    } else {
      manuallyOffRef.current = false;
      audio
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => {});
    }
  };

  if (hasError) return null;

  return (
    <>
      <audio
        ref={audioRef}
        src="/ceremony-track.mp3"
        loop
        preload="auto"
        playsInline
        onError={() => setHasError(true)}
      />

      <div className="fixed bottom-4 left-4 z-50">
        <button
          type="button"
          onClick={toggleSound}
          aria-label={isPlaying ? "Turn off music" : "Play music"}
          className={`px-3.5 py-2 rounded-full font-display font-bold text-[11px] uppercase tracking-wider flex items-center gap-2 shadow-2xl backdrop-blur-md border transition-all active:scale-95 ${
            isPlaying
              ? "bg-[#FBBF24] text-[#120609] border-[#FBBF24] shadow-[0_0_20px_rgba(251,191,36,0.45)]"
              : "bg-[#1D0A10]/90 text-[#FFFFFF] border-[#FBBF24]/45 hover:border-[#FBBF24]"
          }`}
        >
          {isPlaying ? (
            <>
              <Volume2 className="w-3.5 h-3.5" />
              <span>Sound On</span>
            </>
          ) : (
            <>
              <VolumeX className="w-3.5 h-3.5 text-[#FBBF24]" />
              <span>Sound Off</span>
              <Music className="w-3 h-3 text-[#FBBF24]" />
            </>
          )}
        </button>
      </div>
    </>
  );
}
