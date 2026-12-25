"use client";

import { useState } from "react";
import type { FamilyMember, GharAanaDB } from "@/lib/types";
import { getSeniorStrings, getLangMeta } from "@/lib/languages";
import { speakWithSarvam } from "@/lib/audio";
import { VoiceRecorder } from "./VoiceRecorder";
import {
  HornSpeakIcon,
  DoorArchIcon,
  AlbumBookIcon,
  MonogramStamp,
} from "./VintageIcons";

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
        const author =
          db.members.find((m) => m.id === c.memberId)?.name ?? "Family";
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
      setStatusBanner("Your voice note has been shared with the family.");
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
        ? "Family notified: You reached home safely."
        : "Sent your warm blessings to the family."
    );
    await onRefresh();
  }

  const latestStory = db.stories[0];

  return (
    <div className="max-w-xl mx-auto px-5 py-8 space-y-7">
      {/* Masthead */}
      <header className="border-b-2 border-[var(--ink)] pb-5 flex items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <MonogramStamp name={member.name} active size="lg" />
          <div>
            <p className="text-sm font-semibold uppercase tracking-widest text-[var(--accent)]">
              {getLangMeta(member.preferredLang).nativeName}
            </p>
            <h1 className="font-display text-3xl font-bold text-[var(--ink)] leading-tight">
              {member.name}
            </h1>
            <p className="text-lg text-[var(--ink-muted)] mt-0.5">
              {strings.greeting}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onExitSeniorMode}
          className="paper-press min-h-[44px] px-4 py-2 border-[1.5px] border-[var(--ink)] bg-[var(--paper-card)] text-sm font-bold text-[var(--ink)] cursor-pointer"
        >
          Full View
        </button>
      </header>

      {/* Today's Prompt in Large Type */}
      <section className="bg-[var(--paper-card)] border-l-4 border-[var(--accent)] border-y border-r border-[var(--rule)] p-5">
        <p className="text-xs font-bold uppercase tracking-widest text-[var(--ink-muted)] mb-1">
          {strings.todaysQuestion}
        </p>
        <p className="font-display text-[32px] leading-[1.2] font-bold text-[var(--ink)]">
          {strings.localizedDailyPrompt}
        </p>
      </section>

      {statusBanner && (
        <div
          role="status"
          className="border-2 border-[var(--leaf)] bg-[var(--paper-card)] text-[var(--leaf)] p-4 text-lg font-bold text-center"
        >
          {statusBanner}
        </div>
      )}

      {/* Primary Two Actions: Listen & Speak */}
      <div className="space-y-4">
        <button
          type="button"
          onClick={listenToAllUpdates}
          className="paper-press w-full min-h-[68px] py-5 px-6 border-2 border-[var(--ink)] bg-[var(--ink)] text-[var(--paper-card)] font-display font-bold text-2xl flex items-center justify-center gap-4 cursor-pointer"
          style={{ borderRadius: "3px" }}
        >
          <HornSpeakIcon className="w-7 h-7" />
          <span>
            {speakingId === "all" ? "Speaking now..." : strings.tapToListen}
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

      {/* Quick 1-Tap Notes */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <button
          type="button"
          onClick={() => sendQuickPulse("door")}
          className="paper-press min-h-[60px] py-4 px-5 border-[1.5px] border-[var(--ink)] bg-[var(--paper-card)] hover:bg-[var(--brass-wash)] font-bold text-lg text-[var(--ink)] flex items-center justify-center gap-3 cursor-pointer"
        >
          <DoorArchIcon className="w-6 h-6 text-[var(--accent)]" />
          <span>{strings.reachedHome}</span>
        </button>
        <button
          type="button"
          onClick={() => sendQuickPulse("tea")}
          className="paper-press min-h-[60px] py-4 px-5 border-[1.5px] border-[var(--ink)] bg-[var(--paper-card)] hover:bg-[var(--brass-wash)] font-bold text-lg text-[var(--ink)] flex items-center justify-center gap-3 cursor-pointer"
        >
          <HornSpeakIcon className="w-6 h-6 text-[var(--accent)]" />
          <span>{strings.blessings}</span>
        </button>
      </div>

      {/* Family Updates */}
      <section className="space-y-4 pt-2">
        <h2 className="font-display text-2xl font-bold text-[var(--ink)] border-b border-[var(--rule)] pb-2">
          {strings.familyUpdates}
        </h2>
        {db.checkins.slice(0, 4).map((chk) => {
          const author = db.members.find((m) => m.id === chk.memberId);
          const localized =
            chk.translations[member.preferredLang] || chk.originalText;
          return (
            <article
              key={chk.id}
              className="bg-[var(--paper-card)] border-[1.5px] border-[var(--ink)] p-5 space-y-3"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <MonogramStamp name={author?.name ?? "FM"} size="md" />
                  <span className="text-xl font-bold text-[var(--ink)]">
                    {author?.name}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setSpeakingId(chk.id);
                    void speakWithSarvam(localized, member.preferredLang, () =>
                      setSpeakingId(null)
                    );
                  }}
                  className="paper-press min-h-[44px] px-4 py-2 border-[1.5px] border-[var(--ink)] bg-[var(--brass-wash)] text-[var(--ink)] font-bold text-base inline-flex items-center gap-2 cursor-pointer"
                >
                  <HornSpeakIcon className="w-5 h-5" />
                  <span>{speakingId === chk.id ? "Playing" : "Listen"}</span>
                </button>
              </div>
              <p className="text-xl leading-relaxed text-[var(--ink)]">
                {localized}
              </p>
            </article>
          );
        })}
      </section>

      {/* Latest Family Story */}
      {latestStory && (
        <section className="bg-[var(--paper-deep)] border-2 border-[var(--ink)] p-6 space-y-3">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-2 text-[var(--accent)] font-bold text-xl">
              <AlbumBookIcon className="w-6 h-6" />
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
              className="paper-press min-h-[44px] px-4 py-2 bg-[var(--accent)] text-[var(--paper-card)] border-[1.5px] border-[var(--ink)] font-bold text-base inline-flex items-center gap-2 cursor-pointer"
            >
              <HornSpeakIcon className="w-5 h-5" />
              <span>{strings.hearStory}</span>
            </button>
          </div>
          <p className="text-lg leading-relaxed text-[var(--ink)]">
            {latestStory.translations[member.preferredLang] ||
              latestStory.polishedStory}
          </p>
        </section>
      )}
    </div>
  );
}
