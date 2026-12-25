"use client";

import { useState } from "react";
import type { FamilyMember, GharAanaDB } from "@/lib/types";
import {
  BrassTagIcon,
  DoorArchIcon,
  AlbumBookIcon,
  HandUnderline,
  HandArrow,
} from "./VintageIcons";

interface NfcPulseTabProps {
  db: GharAanaDB;
  activeMember: FamilyMember;
  onRefresh: () => Promise<void>;
}

export function NfcPulseTab({ db, activeMember, onRefresh }: NfcPulseTabProps) {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const origin =
    typeof window !== "undefined"
      ? window.location.origin
      : "http://localhost:3000";

  const nfcPresets = [
    {
      key: "door",
      stamp: "TAG 01 · DOORWAY",
      title: "Front Door Sticker",
      desc: "Tap when you step inside. Lets the family know you are home safe and reads today's notes aloud.",
      url: `${origin}/tap?zone=door&member=${activeMember.magicToken}`,
      icon: DoorArchIcon,
      tilt: "album-tilt-left",
    },
    {
      key: "fridge",
      stamp: "TAG 02 · KITCHEN",
      title: "Grandparent Fridge Sticker",
      desc: "Elders tap their phone to the fridge to open large-type Senior Mode and hear family updates.",
      url: `${origin}/tap?zone=fridge&member=dadi-jaipur`,
      icon: BrassTagIcon,
      tilt: "album-tilt-right",
    },
    {
      key: "photo",
      stamp: "TAG 03 · FRAME",
      title: "Talking Photo Frame",
      desc: "Tuck behind a printed family photo. Anyone who taps it hears the story behind that picture.",
      url: `${origin}/tap?story=${db.stories[0]?.nfcTagId ?? "diwali-1998"}&member=${activeMember.magicToken}`,
      icon: AlbumBookIcon,
      tilt: "album-tilt-left",
    },
  ];

  function copyUrl(key: string, url: string) {
    void navigator.clipboard.writeText(url);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  }

  async function simulatePulse(zone: "door" | "fridge" | "photo" | "tea") {
    await fetch("/api/pulse", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ memberId: activeMember.id, zone }),
    });
    await onRefresh();
  }

  return (
    <div className="page-enter space-y-8">
      {/* Ticket-Stub NFC Stickers */}
      <section className="space-y-4">
        <div className="border-b border-[var(--rule)] pb-3">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[var(--accent)]">
            Doorway Stickers & Talking Frames
          </p>
          <HandUnderline className="w-32 h-2.5 text-[var(--brass)] mt-0.5" />
          <h2 className="font-display text-2xl font-bold text-[var(--ink)] mt-2">
            Write these links onto any paper-backed NFC sticker
          </h2>
        </div>

        <div className="grid md:grid-cols-3 gap-5">
          {nfcPresets.map((preset) => {
            const Icon = preset.icon;
            return (
              <div
                key={preset.key}
                className={`ticket-stub ${preset.tilt} p-5 flex flex-col justify-between gap-4`}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-[11px] font-bold tracking-widest text-[var(--brass)] tabular-nums">
                    <span>{preset.stamp}</span>
                    <Icon className="w-4 h-4 text-[var(--accent)]" />
                  </div>
                  <h3 className="font-display text-lg font-bold text-[var(--ink)]">
                    {preset.title}
                  </h3>
                  <p className="text-xs text-[var(--ink-muted)] leading-relaxed">
                    {preset.desc}
                  </p>
                </div>

                <div className="flex items-center gap-2 pt-2 border-t border-dashed border-[var(--rule)]">
                  <a
                    href={preset.url}
                    className="paper-press flex-1 text-center py-2 px-3 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--paper-card)] border border-[var(--ink)] text-xs font-bold inline-flex items-center justify-center gap-1.5"
                  >
                    <span>Test Tap</span>
                    <HandArrow className="w-3.5 h-3.5" />
                  </a>
                  <button
                    type="button"
                    onClick={() => copyUrl(preset.key, preset.url)}
                    className="paper-press px-3 py-2 bg-[var(--paper)] border border-[var(--ink)] text-xs font-bold text-[var(--ink)] cursor-pointer"
                  >
                    {copiedKey === preset.key ? "Copied" : "Copy URL"}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Ghar Ka Pulse Ledger */}
      <section className="bg-[var(--paper-card)] border-2 border-[var(--ink)] p-6 space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-3 border-b border-[var(--rule)] pb-3">
          <div>
            <h3 className="font-display text-xl font-bold text-[var(--ink)]">
              Ghar Ka Pulse
            </h3>
            <p className="text-xs text-[var(--ink-muted)]">
              Quiet arrival and tea-time notes from everyone at home
            </p>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => simulatePulse("door")}
              className="paper-press px-3 py-1.5 bg-[var(--brass-wash)] border border-[var(--ink)] text-[var(--ink)] text-xs font-bold cursor-pointer"
            >
              + Reached Home
            </button>
            <button
              type="button"
              onClick={() => simulatePulse("tea")}
              className="paper-press px-3 py-1.5 bg-[var(--brass-wash)] border border-[var(--ink)] text-[var(--ink)] text-xs font-bold cursor-pointer"
            >
              + Chai Time
            </button>
          </div>
        </div>

        <div className="divide-y divide-[var(--rule)]">
          {db.pulses.map((p) => (
            <div
              key={p.id}
              className="flex items-center justify-between gap-3 py-3 text-sm"
            >
              <span className="text-[var(--ink)] font-medium">
                {p.message.replace(/[\u{1F300}-\u{1FAFF}]/gu, "").trim()}
              </span>
              <span className="text-xs text-[var(--ink-faint)] tabular-nums shrink-0">
                {new Date(p.createdAt).toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
