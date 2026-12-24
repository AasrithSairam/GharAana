"use client";

import { useState } from "react";
import { Nfc, Home, Coffee, Image as ImageIcon, Copy, Check } from "lucide-react";
import type { FamilyMember, GharAanaDB } from "@/lib/types";

interface NfcPulseTabProps {
  db: GharAanaDB;
  activeMember: FamilyMember;
  onRefresh: () => Promise<void>;
}

export function NfcPulseTab({ db, activeMember, onRefresh }: NfcPulseTabProps) {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const origin =
    typeof window !== "undefined" ? window.location.origin : "http://localhost:3000";

  const nfcPresets = [
    {
      key: "door",
      title: "Front Door 'Ghar Aana' Sticker",
      desc: "Tap when you get home → auto-logs safe arrival + plays today's family voice notes in your language.",
      url: `${origin}/tap?zone=door&member=${activeMember.magicToken}`,
      icon: Home,
    },
    {
      key: "fridge",
      title: "Grandparent Fridge / Bedside Sticker",
      desc: "Elders tap their phone → opens Senior Mode & immediately reads family updates aloud.",
      url: `${origin}/tap?zone=fridge&member=dadi-jaipur`,
      icon: Coffee,
    },
    {
      key: "photo",
      title: "Talking Photo Frame Sticker",
      desc: "Stick behind a printed family photo → tapping plays Dadi's Katha Vault story behind that photo.",
      url: `${origin}/tap?story=${db.stories[0]?.nfcTagId ?? "diwali-1998"}&member=${activeMember.magicToken}`,
      icon: ImageIcon,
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
    <div className="space-y-6">
      {/* NFC Sticker Studio */}
      <div className="bg-white rounded-3xl p-6 border border-[#EFE0D0] shadow-sm space-y-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#B34728] bg-[#FFF3E6] px-3 py-1 rounded-full">
            <Nfc className="w-3.5 h-3.5" /> Physical NFC Stickers + Ambient Pulse
          </span>
          <h2 className="font-display text-xl font-bold text-[#2B2118] mt-2">
            Write these URLs onto any ₹20 NTAG215 NFC sticker (or test live)
          </h2>
        </div>

        <div className="grid md:grid-cols-3 gap-4">
          {nfcPresets.map((preset) => {
            const Icon = preset.icon;
            return (
              <div
                key={preset.key}
                className="bg-[#FAF5EF] rounded-2xl p-4 border border-[#F2E6D8] flex flex-col justify-between gap-3"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2 font-bold text-[#2B2118]">
                    <Icon className="w-4 h-4 text-[#D95D39]" />
                    <span className="text-sm">{preset.title}</span>
                  </div>
                  <p className="text-xs text-[#6B5B4D] leading-relaxed">
                    {preset.desc}
                  </p>
                </div>

                <div className="flex items-center gap-2 pt-2">
                  <a
                    href={preset.url}
                    className="flex-1 text-center py-2 px-3 rounded-xl bg-[#D95D39] hover:bg-[#C14926] text-white text-xs font-bold"
                  >
                    Simulate NFC Tap
                  </a>
                  <button
                    type="button"
                    onClick={() => copyUrl(preset.key, preset.url)}
                    className="p-2 rounded-xl bg-white border border-[#E7C9AA] text-[#6B4E37] hover:bg-[#FFF3E6] cursor-pointer"
                    title="Copy NFC URL"
                  >
                    {copiedKey === preset.key ? (
                      <Check className="w-4 h-4 text-emerald-600" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Ghar Ka Pulse Feed */}
      <div className="bg-white rounded-3xl p-6 border border-[#EFE0D0] shadow-sm space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <h3 className="font-display text-lg font-bold text-[#2B2118]">
            Ghar Ka Pulse (Ambient Arrival & Ritual Log)
          </h3>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => simulatePulse("door")}
              className="px-3 py-1.5 rounded-xl bg-[#FFF3E6] text-[#B34728] text-xs font-bold cursor-pointer"
            >
              + Reached Home 🏠
            </button>
            <button
              type="button"
              onClick={() => simulatePulse("tea")}
              className="px-3 py-1.5 rounded-xl bg-[#FFF3E6] text-[#B34728] text-xs font-bold cursor-pointer"
            >
              + Chai Time ☕
            </button>
          </div>
        </div>

        <div className="space-y-2.5">
          {db.pulses.map((p) => (
            <div
              key={p.id}
              className="flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-[#FAF5EF] border border-[#F2E6D8]"
            >
              <span className="text-sm font-medium text-[#2B2118]">
                {p.message}
              </span>
              <span className="text-xs text-[#8C7A6B] shrink-0">
                {new Date(p.createdAt).toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
