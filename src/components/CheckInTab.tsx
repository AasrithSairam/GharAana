"use client";

import { useState } from "react";
import type { FamilyMember, GharAanaDB } from "@/lib/types";
import { getLangMeta } from "@/lib/languages";
import { speakWithSarvam } from "@/lib/audio";
import { VoiceRecorder } from "./VoiceRecorder";
import {
  HornSpeakIcon,
  HandUnderline,
  MonogramStamp,
} from "./VintageIcons";

interface CheckInTabProps {
  db: GharAanaDB;
  activeMember: FamilyMember;
  onRefresh: () => Promise<void>;
}

const STAMP_REACTIONS = [
  { key: "blessing", label: "Blessing" },
  { key: "warmth", label: "Warmth" },
  { key: "smile", label: "Smiled" },
];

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

  async function sendReaction(checkinId: string, label: string) {
    await fetch("/api/sarvam/checkin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        memberId: activeMember.id,
        reaction: { checkinId, emoji: label },
      }),
    });
    await onRefresh();
  }

  const activeLangMeta = getLangMeta(activeMember.preferredLang);

  return (
    <div className="space-y-8">
      {/* Daily Prompt — Matchbox Postcard Treatment */}
      <section className="bg-[var(--paper-card)] border-2 border-[var(--ink)] p-6 sm:p-7 relative">
        <div className="flex items-baseline justify-between gap-3 border-b border-[var(--rule)] pb-3 mb-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[var(--accent)]">
              Aaj Ka Haal · Daily Postcard
            </p>
            <HandUnderline className="w-28 h-2.5 text-[var(--brass)] mt-0.5" />
          </div>
          <span className="text-xs text-[var(--ink-faint)] tabular-nums">
            Speaking as {activeMember.name} ({activeLangMeta.nativeName})
          </span>
        </div>

        <h2 className="font-display text-2xl sm:text-3xl font-bold text-[var(--ink)] leading-tight max-w-[34ch] mb-5">
          {db.dailyPrompt}
        </h2>

        <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
          <VoiceRecorder
            label={`Speak in ${activeLangMeta.name}`}
            stopLabel="Finish & Send"
            onRecorded={handleVoice}
          />
          <form onSubmit={handleTextSubmit} className="flex-1 flex gap-2">
            <input
              type="text"
              value={textInput}
              onChange={(e) => setTextInput(e.target.value)}
              placeholder={`Write a quick line in ${activeLangMeta.name}...`}
              className="flex-1 px-3.5 py-2.5 bg-[var(--paper)] border-[1.5px] border-[var(--ink)] text-sm text-[var(--ink)] placeholder:text-[var(--ink-faint)] focus:outline-none focus:border-[var(--accent)]"
              style={{ borderRadius: "2px" }}
            />
            <button
              type="submit"
              disabled={submitting || !textInput.trim()}
              className="paper-press px-4 py-2.5 bg-[var(--ink)] text-[var(--paper-card)] border-[1.5px] border-[var(--ink)] text-sm font-bold disabled:opacity-45 cursor-pointer"
              style={{ borderRadius: "2px" }}
            >
              Send
            </button>
          </form>
        </div>
      </section>

      {/* Asymmetric Feed of Ruled-Paper Family Notes */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {db.checkins.map((chk, idx) => {
          const author = db.members.find((m) => m.id === chk.memberId);
          const translated =
            chk.translations[activeMember.preferredLang] || chk.originalText;
          const isDifferentLang = chk.detectedLang !== activeMember.preferredLang;
          const spanClass = idx % 2 === 0 ? "lg:col-span-7" : "lg:col-span-5";

          return (
            <article
              key={chk.id}
              className={`${spanClass} bg-[var(--paper-card)] border border-[var(--ink)] border-l-4 border-l-[var(--accent)] p-5 space-y-4`}
            >
              <div className="flex items-start justify-between gap-3 border-b border-[var(--rule)] pb-3">
                <div className="flex items-center gap-3">
                  <MonogramStamp name={author?.name ?? "FM"} size="md" />
                  <div>
                    <p className="font-display font-bold text-base text-[var(--ink)]">
                      {author?.name ?? "Family"}
                    </p>
                    <p className="text-xs text-[var(--ink-muted)] tabular-nums">
                      {author?.relation} · {getLangMeta(chk.detectedLang).name} ·{" "}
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
                  className="paper-press px-3 py-1.5 bg-[var(--brass-wash)] hover:bg-[var(--paper-deep)] border border-[var(--ink)] text-[var(--ink)] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shrink-0"
                >
                  <HornSpeakIcon className="w-3.5 h-3.5" />
                  <span>
                    {speakingId === chk.id
                      ? "Playing..."
                      : `Hear (${activeLangMeta.name})`}
                  </span>
                </button>
              </div>

              <p className="ruled-paper text-base text-[var(--ink)] max-w-[65ch] pb-1">
                {translated}
              </p>

              {isDifferentLang && (
                <p className="text-xs text-[var(--ink-muted)] bg-[var(--paper)] px-3 py-2 border-l-2 border-[var(--brass)]">
                  <span className="font-bold uppercase tracking-wider text-[10px] mr-1.5">
                    Original ({getLangMeta(chk.detectedLang).nativeName}):
                  </span>
                  {chk.originalText}
                </p>
              )}

              {/* Ink-Stamp Reactions */}
              <div className="flex items-center flex-wrap gap-2 pt-1">
                {STAMP_REACTIONS.map((stamp) => {
                  const count = chk.reactions.filter(
                    (r) => r.emoji === stamp.label || r.emoji === stamp.key
                  ).length;
                  return (
                    <button
                      key={stamp.key}
                      type="button"
                      onClick={() => sendReaction(chk.id, stamp.label)}
                      className="paper-press px-2.5 py-1 border border-dashed border-[var(--ink-faint)] hover:border-[var(--accent)] hover:text-[var(--accent)] text-xs font-semibold text-[var(--ink-muted)] cursor-pointer tabular-nums"
                    >
                      {stamp.label}
                      {count > 0 ? ` · ${count}` : ""}
                    </button>
                  );
                })}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
