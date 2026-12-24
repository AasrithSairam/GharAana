"use client";

import { useState } from "react";
import { Volume2, Home, BookOpen, Heart, Sparkles } from "lucide-react";
import type { FamilyMember, GharAanaDB } from "@/lib/types";
import { getSeniorStrings } from "@/lib/languages";
import { speakWithSarvam } from "@/lib/audio";
import { VoiceRecorder } from "./VoiceRecorder";

interface SeniorModeViewProps {
  db: GharAanaDB;
  member: FamilyMember;
  onRefresh: () => Promise<void>;
  onExitSeniorMode: () => void;
}

export function SeniorModeView({
  db,
  member,
  onRefresh,
  onExitSeniorMode,
}: SeniorModeViewProps) {
  const strings = getSeniorStrings(member.preferredLang);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [statusBanner, setStatusBanner] = useState<string | null>(null);

  async function listenToAllUpdates() {
    setSpeakingId("all");
    const lines = db.checkins
      .slice(0, 4)
      .map((c) => {
        const author = db.members.find((m) => m.id === c.memberId)?.name ?? "Family";
        const text = c.translations[member.preferredLang] || c.originalText;
        return `${author}: ${text}`;
      })
      .join(". ");

    await speakWithSarvam(
      lines || db.dailyPrompt,
      member.preferredLang,
      () => setSpeakingId(null)
    );
  }

  async function handleVoiceReply(audioBlob: Blob) {
    const form = new FormData();
    form.append("audio", audioBlob, "senior-reply.webm");
    form.append("memberId", member.id);
    form.append("languageCode", member.preferredLang);

    const res = await fetch("/api/sarvam/checkin", {
      method: "POST",
      body: form,
    });
    if (res.ok) {
      setStatusBanner("✓ Sent to family in everyone's language!");
      await onRefresh();
    }
  }

  async function sendQuickPulse(zone: "door" | "tea") {
    await fetch("/api/pulse", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ memberId: member.id, zone }),
    });
    setStatusBanner(
      zone === "door"
        ? "🏠 Family notified: Reached home safe!"
        : "☕ Family notified: Having chai!"
    );
    await onRefresh();
  }

  const latestStory = db.stories[0];

  return (
    <div className="max-w-xl mx-auto px-4 py-6 space-y-6">
      {/* Header */}
      <div className="bg-white rounded-3xl p-6 shadow-sm border-2 border-[#F3DFC8] flex items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <span className="text-5xl">{member.avatarEmoji}</span>
          <div>
            <p className="text-sm font-semibold text-[#D95D39] uppercase tracking-wide">
              Senior Mode · {member.preferredLang}
            </p>
            <h1 className="text-2xl font-bold text-[#2B2118]">{member.name}</h1>
            <p className="text-base text-[#6B5B4D]">{strings.greeting}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={onExitSeniorMode}
          className="px-3 py-2 text-xs font-semibold rounded-xl bg-[#FFF3E6] text-[#8C4A27] hover:bg-[#FDE2C8] cursor-pointer"
        >
          Full View
        </button>
      </div>

      {statusBanner && (
        <div className="bg-emerald-50 border-2 border-emerald-200 text-emerald-900 rounded-2xl p-4 text-lg font-semibold text-center">
          {statusBanner}
        </div>
      )}

      {/* Primary Big Buttons: Listen & Speak */}
      <div className="space-y-4">
        <button
          type="button"
          onClick={listenToAllUpdates}
          className="w-full py-6 px-6 rounded-3xl bg-[#2B2118] hover:bg-[#3F3124] text-white font-bold text-2xl shadow-lg flex items-center justify-center gap-4 cursor-pointer transition-all"
        >
          <Volume2
            className={`w-8 h-8 ${speakingId === "all" ? "animate-bounce text-[#F7B267]" : ""}`}
          />
          <span>
            {speakingId === "all" ? "Speaking..." : strings.tapToListen}
          </span>
        </button>

        <VoiceRecorder
          large
          label={strings.tapToSpeak}
          listeningLabel={strings.listening}
          stopLabel={strings.stopRecording}
          onRecorded={handleVoiceReply}
        />
      </div>

      {/* Quick 1-Tap Rituals */}
      <div className="grid grid-cols-2 gap-4">
        <button
          type="button"
          onClick={() => sendQuickPulse("door")}
          className="py-5 px-4 rounded-2xl bg-white border-2 border-[#EED6BE] hover:border-[#D95D39] font-bold text-lg text-[#2B2118] flex flex-col items-center gap-2 cursor-pointer"
        >
          <Home className="w-7 h-7 text-[#D95D39]" />
          <span>{strings.reachedHome}</span>
        </button>
        <button
          type="button"
          onClick={() => sendQuickPulse("tea")}
          className="py-5 px-4 rounded-2xl bg-white border-2 border-[#EED6BE] hover:border-[#D95D39] font-bold text-lg text-[#2B2118] flex flex-col items-center gap-2 cursor-pointer"
        >
          <Heart className="w-7 h-7 text-[#D95D39]" />
          <span>{strings.blessings} 🙏🏽</span>
        </button>
      </div>

      {/* Today's Updates in Elder's Language */}
      <div className="space-y-3">
        <h2 className="text-xl font-bold text-[#2B2118] flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-[#D95D39]" />
          {strings.familyUpdates}
        </h2>
        {db.checkins.slice(0, 4).map((chk) => {
          const author = db.members.find((m) => m.id === chk.memberId);
          const localized =
            chk.translations[member.preferredLang] || chk.originalText;
          return (
            <div
              key={chk.id}
              className="bg-white rounded-2xl p-5 border-2 border-[#F3DFC8] space-y-3"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="text-3xl">{author?.avatarEmoji ?? "👤"}</span>
                  <span className="text-lg font-bold">{author?.name}</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setSpeakingId(chk.id);
                    void speakWithSarvam(localized, member.preferredLang, () =>
                      setSpeakingId(null)
                    );
                  }}
                  className="px-4 py-2 rounded-xl bg-[#FFF3E6] text-[#D95D39] font-bold text-base flex items-center gap-2 cursor-pointer"
                >
                  <Volume2 className="w-5 h-5" />
                  <span>{speakingId === chk.id ? "..." : "🔊"}</span>
                </button>
              </div>
              <p className="text-xl leading-relaxed text-[#2B2118]">
                {localized}
              </p>
            </div>
          );
        })}
      </div>

      {/* Latest Story Card */}
      {latestStory && (
        <div className="bg-[#FFF3E6] rounded-3xl p-6 border-2 border-[#F0CFA9] space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-[#B34728] font-bold text-lg">
              <BookOpen className="w-6 h-6" />
              <span>{latestStory.title}</span>
            </div>
            <button
              type="button"
              onClick={() => {
                const storyText =
                  latestStory.translations[member.preferredLang] ||
                  latestStory.polishedStory;
                setSpeakingId(latestStory.id);
                void speakWithSarvam(storyText, member.preferredLang, () =>
                  setSpeakingId(null)
                );
              }}
              className="px-4 py-2 rounded-xl bg-[#D95D39] text-white font-bold flex items-center gap-2 cursor-pointer"
            >
              <Volume2 className="w-5 h-5" />
              <span>{strings.hearStory}</span>
            </button>
          </div>
          <p className="text-lg leading-relaxed text-[#3B2E22]">
            {latestStory.translations[member.preferredLang] ||
              latestStory.polishedStory}
          </p>
        </div>
      )}
    </div>
  );
}
