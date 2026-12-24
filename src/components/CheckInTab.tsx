"use client";

import { useState } from "react";
import { Volume2, Send, Sparkles, Languages } from "lucide-react";
import type { FamilyMember, GharAanaDB } from "@/lib/types";
import { getLangMeta } from "@/lib/languages";
import { speakWithSarvam } from "@/lib/audio";
import { VoiceRecorder } from "./VoiceRecorder";

interface CheckInTabProps {
  db: GharAanaDB;
  activeMember: FamilyMember;
  onRefresh: () => Promise<void>;
}

export function CheckInTab({ db, activeMember, onRefresh }: CheckInTabProps) {
  const [textInput, setTextInput] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [speakingId, setSpeakingId] = useState<string | null>(null);

  async function handleVoice(blob: Blob) {
    const form = new FormData();
    form.append("audio", blob, "checkin.webm");
    form.append("memberId", activeMember.id);
    form.append("languageCode", activeMember.preferredLang);

    const res = await fetch("/api/sarvam/checkin", {
      method: "POST",
      body: form,
    });
    if (res.ok) await onRefresh();
  }

  async function handleTextSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!textInput.trim()) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/sarvam/checkin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          memberId: activeMember.id,
          text: textInput.trim(),
          languageCode: activeMember.preferredLang,
        }),
      });
      if (res.ok) {
        setTextInput("");
        await onRefresh();
      }
    } finally {
      setSubmitting(false);
    }
  }

  async function sendReaction(checkinId: string, emoji: string) {
    await fetch("/api/sarvam/checkin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        memberId: activeMember.id,
        reaction: { checkinId, emoji },
      }),
    });
    await onRefresh();
  }

  const activeLangMeta = getLangMeta(activeMember.preferredLang);

  return (
    <div className="space-y-6">
      {/* Daily Prompt Card */}
      <div className="bg-gradient-to-br from-[#FFF3E6] to-[#FDE4CE] rounded-3xl p-6 border border-[#F3CFA9] shadow-sm">
        <div className="flex items-center justify-between flex-wrap gap-2 mb-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#B34728] bg-white/80 px-3 py-1 rounded-full">
            <Sparkles className="w-3.5 h-3.5" /> Today&apos;s Aaj Ka Haal
          </span>
          <span className="text-xs text-[#7D583E] font-medium">
            Powered by saaras:v4 · mayura:v1 · bulbul:v4-flash
          </span>
        </div>
        <h2 className="font-display text-2xl font-bold text-[#2B2118] mb-4">
          {db.dailyPrompt}
        </h2>

        <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
          <VoiceRecorder
            label={`Speak in ${activeLangMeta.name}`}
            stopLabel="Stop & Translate"
            onRecorded={handleVoice}
          />
          <form onSubmit={handleTextSubmit} className="flex-1 flex gap-2">
            <input
              type="text"
              value={textInput}
              onChange={(e) => setTextInput(e.target.value)}
              placeholder={`Or type a quick update in ${activeLangMeta.name}...`}
              className="flex-1 px-4 py-2.5 rounded-xl bg-white/90 border border-[#E7C9AA] text-sm focus:outline-none focus:ring-2 focus:ring-[#D95D39]"
            />
            <button
              type="submit"
              disabled={submitting || !textInput.trim()}
              className="px-4 py-2.5 rounded-xl bg-[#2B2118] hover:bg-[#3F3124] text-white text-sm font-semibold inline-flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
            >
              <Send className="w-4 h-4" />
              <span>Send</span>
            </button>
          </form>
        </div>
      </div>

      {/* Family Check-In Feed */}
      <div className="space-y-4">
        {db.checkins.map((chk) => {
          const author = db.members.find((m) => m.id === chk.memberId);
          const translated =
            chk.translations[activeMember.preferredLang] || chk.originalText;
          const isDifferentLang = chk.detectedLang !== activeMember.preferredLang;

          return (
            <div
              key={chk.id}
              className="bg-white rounded-2xl p-5 border border-[#EFE0D0] shadow-sm space-y-3"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="text-3xl">{author?.avatarEmoji ?? "👤"}</span>
                  <div>
                    <p className="font-bold text-[#2B2118]">
                      {author?.name ?? "Family"}{" "}
                      <span className="text-xs font-normal text-[#8C7A6B]">
                        · {author?.relation}
                      </span>
                    </p>
                    <p className="text-xs text-[#8C7A6B] flex items-center gap-1">
                      <Languages className="w-3 h-3" />
                      Spoke in {getLangMeta(chk.detectedLang).name} ·{" "}
                      {new Date(chk.createdAt).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setSpeakingId(chk.id);
                    void speakWithSarvam(
                      translated,
                      activeMember.preferredLang,
                      () => setSpeakingId(null)
                    );
                  }}
                  className="px-3.5 py-2 rounded-xl bg-[#FFF3E6] hover:bg-[#FDE2C8] text-[#B34728] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Volume2
                    className={`w-4 h-4 ${speakingId === chk.id ? "animate-pulse" : ""}`}
                  />
                  <span>
                    {speakingId === chk.id
                      ? "Playing..."
                      : `Hear in ${activeLangMeta.name}`}
                  </span>
                </button>
              </div>

              <p className="text-base leading-relaxed text-[#2B2118]">
                {translated}
              </p>

              {isDifferentLang && (
                <p className="text-xs text-[#7D6B5D] bg-[#FAF5EF] px-3 py-2 rounded-xl border border-[#F2E6D8]">
                  <span className="font-semibold">Original ({chk.detectedLang}):</span>{" "}
                  {chk.originalText}
                </p>
              )}

              {/* Reactions */}
              <div className="flex items-center gap-2 pt-1">
                {["❤️", "🙏🏽", "🥰", "😂"].map((emoji) => {
                  const count = chk.reactions.filter(
                    (r) => r.emoji === emoji
                  ).length;
                  return (
                    <button
                      key={emoji}
                      type="button"
                      onClick={() => sendReaction(chk.id, emoji)}
                      className="px-2.5 py-1 rounded-full bg-[#FAF5EF] hover:bg-[#FDE2C8] text-xs font-medium border border-[#EFE0D0] cursor-pointer"
                    >
                      {emoji} {count > 0 ? count : ""}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
