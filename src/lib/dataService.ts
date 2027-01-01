"use client";

import { supabase } from "./supabase";

export interface NominationRecord {
  id: string;
  category_id: string;
  handle: string;
  display_name: string;
  photo_url: string;
  status: string;
  created_at: string;
}

export interface NomineeRecord {
  id: string;
  category_id: string;
  handle: string;
  display_name: string;
  photo_url: string;
  votes_count: number;
  created_at: string;
}

export interface WinnerRecord {
  category_id: string;
  nominee_id?: string | null;
  handle: string;
  display_name: string;
  photo_url: string;
  runner_up_handle?: string;
  third_place_handle?: string;
}

const LS_NOMINATIONS = "nsa27_nominations";
const LS_NOMINEES = "nsa27_nominees";
const LS_WINNERS = "nsa27_winners";

function readLocal<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeLocal<T>(key: string, val: T) {
  try {
    localStorage.setItem(key, JSON.stringify(val));
  } catch {}
}

export async function submitNomination(input: {
  category_id: string;
  handle: string;
  display_name: string;
  photo_url: string;
}): Promise<{ ok: boolean; error?: string }> {
  const cleanHandle = input.handle.trim();
  const cleanName = input.display_name.trim() || cleanHandle;
  const record: NominationRecord = {
    id: crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`,
    category_id: input.category_id,
    handle: cleanHandle,
    display_name: cleanName,
    photo_url: input.photo_url.trim(),
    status: "pending",
    created_at: new Date().toISOString(),
  };

  if (supabase) {
    const { error } = await supabase.from("nominations").insert({
      category_id: record.category_id,
      handle: record.handle,
      display_name: record.display_name,
      photo_url: record.photo_url,
      status: "pending",
    });
    if (error) return { ok: false, error: error.message };
    return { ok: true };
  }

  const existing = readLocal<NominationRecord[]>(LS_NOMINATIONS, []);
  writeLocal(LS_NOMINATIONS, [record, ...existing]);
  return { ok: true };
}

export async function fetchNominations(): Promise<NominationRecord[]> {
  if (supabase) {
    const { data } = await supabase
      .from("nominations")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(300);
    return (data as NominationRecord[]) || [];
  }
  return readLocal<NominationRecord[]>(LS_NOMINATIONS, []);
}

export async function deleteNomination(id: string): Promise<void> {
  if (supabase) {
    await supabase.from("nominations").delete().eq("id", id);
    return;
  }
  const existing = readLocal<NominationRecord[]>(LS_NOMINATIONS, []);
  writeLocal(
    LS_NOMINATIONS,
    existing.filter((n) => n.id !== id)
  );
}

export async function approveNomination(nom: NominationRecord): Promise<NomineeRecord | null> {
  if (supabase) {
    const { data } = await supabase
      .from("nominees")
      .insert({
        category_id: nom.category_id,
        handle: nom.handle,
        display_name: nom.display_name,
        photo_url: nom.photo_url,
        votes_count: 0,
      })
      .select()
      .single();

    await supabase.from("nominations").update({ status: "approved" }).eq("id", nom.id);
    return (data as NomineeRecord) || null;
  }

  const created: NomineeRecord = {
    id: crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}`,
    category_id: nom.category_id,
    handle: nom.handle,
    display_name: nom.display_name,
    photo_url: nom.photo_url,
    votes_count: 0,
    created_at: new Date().toISOString(),
  };
  const nominees = readLocal<NomineeRecord[]>(LS_NOMINEES, []);
  writeLocal(LS_NOMINEES, [created, ...nominees]);
  return created;
}

export async function fetchNominees(): Promise<NomineeRecord[]> {
  if (supabase) {
    const { data } = await supabase
      .from("nominees")
      .select("*")
      .order("votes_count", { ascending: false });
    return (data as NomineeRecord[]) || [];
  }
  return readLocal<NomineeRecord[]>(LS_NOMINEES, []);
}

export async function addNominee(input: {
  category_id: string;
  handle: string;
  display_name: string;
  photo_url: string;
}): Promise<NomineeRecord | null> {
  if (supabase) {
    const { data } = await supabase
      .from("nominees")
      .insert({
        category_id: input.category_id,
        handle: input.handle.trim(),
        display_name: input.display_name.trim() || input.handle.trim(),
        photo_url: input.photo_url.trim(),
        votes_count: 0,
      })
      .select()
      .single();
    return (data as NomineeRecord) || null;
  }

  const created: NomineeRecord = {
    id: crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}`,
    category_id: input.category_id,
    handle: input.handle.trim(),
    display_name: input.display_name.trim() || input.handle.trim(),
    photo_url: input.photo_url.trim(),
    votes_count: 0,
    created_at: new Date().toISOString(),
  };
  const existing = readLocal<NomineeRecord[]>(LS_NOMINEES, []);
  writeLocal(LS_NOMINEES, [created, ...existing]);
  return created;
}

export async function deleteNominee(id: string): Promise<void> {
  if (supabase) {
    await supabase.from("nominees").delete().eq("id", id);
    return;
  }
  const existing = readLocal<NomineeRecord[]>(LS_NOMINEES, []);
  writeLocal(
    LS_NOMINEES,
    existing.filter((n) => n.id !== id)
  );
}

export async function castVote(input: {
  category_id: string;
  nominee_id: string;
  weight: number;
  voter_token: string;
}): Promise<{ ok: boolean; newCount?: number; error?: string }> {
  if (supabase) {
    const { data, error } = await supabase.rpc("cast_vote", {
      p_category_id: input.category_id,
      p_nominee_id: input.nominee_id,
      p_weight: input.weight,
      p_voter_token: input.voter_token,
    });
    if (error) return { ok: false, error: error.message };
    return { ok: true, newCount: typeof data === "number" ? data : undefined };
  }

  const existing = readLocal<NomineeRecord[]>(LS_NOMINEES, []);
  let updatedCount = 0;
  const next = existing.map((n) => {
    if (n.id === input.nominee_id) {
      updatedCount = n.votes_count + input.weight;
      return { ...n, votes_count: updatedCount };
    }
    return n;
  });
  writeLocal(LS_NOMINEES, next);
  return { ok: true, newCount: updatedCount };
}

export async function fetchWinners(): Promise<WinnerRecord[]> {
  if (supabase) {
    const { data } = await supabase.from("winners").select("*");
    return (data as WinnerRecord[]) || [];
  }
  return readLocal<WinnerRecord[]>(LS_WINNERS, []);
}

export async function saveWinner(winner: WinnerRecord): Promise<void> {
  if (supabase) {
    await supabase.from("winners").upsert({
      ...winner,
      updated_at: new Date().toISOString(),
    });
    return;
  }
  const existing = readLocal<WinnerRecord[]>(LS_WINNERS, []);
  const filtered = existing.filter((w) => w.category_id !== winner.category_id);
  writeLocal(LS_WINNERS, [...filtered, winner]);
}

export function readAndCompressPhoto(file: File, maxSize = 240): Promise<string> {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onerror = () => resolve("");
    reader.onload = () => {
      const dataUrl = typeof reader.result === "string" ? reader.result : "";
      if (!dataUrl) return resolve("");

      const img = new Image();
      img.onerror = () => resolve(dataUrl);
      img.onload = () => {
        const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        if (!ctx) return resolve(dataUrl);
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL("image/jpeg", 0.76));
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  });
}
