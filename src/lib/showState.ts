"use client";

import { useEffect, useState } from "react";
import { supabase } from "./supabase";

export interface ShowSettings {
  nominations_open: boolean;
  nominees_visible: boolean;
  voting_open: boolean;
  winners_published: boolean;
  ceremony_mode: "countdown" | "live" | "unlocked";
  countdown_target: string;
  power_hour_active: boolean;
  cooldown_hours: number;
}

export const DEFAULT_SHOW_SETTINGS: ShowSettings = {
  nominations_open: true,
  nominees_visible: false,
  voting_open: false,
  winners_published: false,
  ceremony_mode: "countdown",
  countdown_target: "2027-10-31T18:00:00+05:30",
  power_hour_active: false,
  cooldown_hours: 3,
};

const STORAGE_KEY = "nsa27_show_settings";
const EVENT_NAME = "nsa27_show_settings_changed";

function normalizeRow(row: Record<string, unknown> | null | undefined): ShowSettings {
  if (!row) return DEFAULT_SHOW_SETTINGS;
  return {
    nominations_open: Boolean(row.nominations_open ?? DEFAULT_SHOW_SETTINGS.nominations_open),
    nominees_visible: Boolean(row.nominees_visible ?? DEFAULT_SHOW_SETTINGS.nominees_visible),
    voting_open: Boolean(row.voting_open ?? DEFAULT_SHOW_SETTINGS.voting_open),
    winners_published: Boolean(row.winners_published ?? DEFAULT_SHOW_SETTINGS.winners_published),
    ceremony_mode:
      row.ceremony_mode === "live" || row.ceremony_mode === "unlocked"
        ? row.ceremony_mode
        : "countdown",
    countdown_target:
      typeof row.countdown_target === "string" && row.countdown_target
        ? row.countdown_target
        : DEFAULT_SHOW_SETTINGS.countdown_target,
    power_hour_active: Boolean(row.power_hour_active ?? DEFAULT_SHOW_SETTINGS.power_hour_active),
    cooldown_hours:
      typeof row.cooldown_hours === "number" ? row.cooldown_hours : DEFAULT_SHOW_SETTINGS.cooldown_hours,
  };
}

export function readShowSettings(): ShowSettings {
  if (typeof window === "undefined") return DEFAULT_SHOW_SETTINGS;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_SHOW_SETTINGS;
    return { ...DEFAULT_SHOW_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_SHOW_SETTINGS;
  }
}

export function cacheShowSettings(next: ShowSettings) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    window.dispatchEvent(new Event(EVENT_NAME));
  } catch {}
}

export function writeShowSettings(patch: Partial<ShowSettings>): ShowSettings {
  const next = { ...readShowSettings(), ...patch };
  cacheShowSettings(next);

  if (supabase) {
    supabase
      .from("show_settings")
      .upsert({
        id: 1,
        ...next,
        updated_at: new Date().toISOString(),
      })
      .then(() => {});
  }

  return next;
}

export function useShowSettings() {
  const [settings, setSettings] = useState<ShowSettings>(DEFAULT_SHOW_SETTINGS);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setSettings(readShowSettings());
    setHydrated(true);

    const syncLocal = () => setSettings(readShowSettings());
    window.addEventListener(EVENT_NAME, syncLocal);
    window.addEventListener("storage", syncLocal);

    let channel: ReturnType<NonNullable<typeof supabase>["channel"]> | null = null;

    if (supabase) {
      supabase
        .from("show_settings")
        .select("*")
        .eq("id", 1)
        .maybeSingle()
        .then(({ data }) => {
          if (data) {
            const normalized = normalizeRow(data as Record<string, unknown>);
            cacheShowSettings(normalized);
            setSettings(normalized);
          }
        });

      channel = supabase
        .channel("nsa27_show_settings_realtime")
        .on(
          "postgres_changes",
          { event: "*", schema: "public", table: "show_settings", filter: "id=eq.1" },
          (payload) => {
            if (payload.new) {
              const normalized = normalizeRow(payload.new as Record<string, unknown>);
              cacheShowSettings(normalized);
              setSettings(normalized);
            }
          }
        )
        .subscribe();
    }

    return () => {
      window.removeEventListener(EVENT_NAME, syncLocal);
      window.removeEventListener("storage", syncLocal);
      if (channel && supabase) {
        supabase.removeChannel(channel);
      }
    };
  }, []);

  const updateSettings = (patch: Partial<ShowSettings>) => {
    const next = writeShowSettings(patch);
    setSettings(next);
  };

  return { settings, hydrated, updateSettings };
}
