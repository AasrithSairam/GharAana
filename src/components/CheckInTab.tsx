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
  PostageStamp,
  InkWaveform,
  DoorArchIcon,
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
  const [editingPrompt, setEditingPrompt] = useState(false);
  const [promptDraft, setPromptDraft] = useState(db.dailyPrompt);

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

  async function savePrompt(e: React.FormEvent) {
    e.preventDefault();
    if (!promptDraft.trim()) return;
    const res = await fetch("/api/family", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ dailyPrompt: promptDraft.trim() }),
    });
    if (res.ok) {
      setEditingPrompt(false);
      await onRefresh();
    }
  }

  const activeLangMeta = getLangMeta(activeMember.preferredLang);

  // Sarvam Prism gentle care nudge if any recent check-in signals missing family or health
  const careCheckIn = db.checkins.find(
    (c) =>
      c.memberId !== activeMember.id &&
      (c.moodSignal === "missing_family" || c.moodSignal === "health")
  );
  const careAuthor = careCheckIn
    ? db.members.find((m) => m.id === careCheckIn.memberId)
    : null;

  return (
    <div className="page-enter space-y-10">
      {/* Gentle Call Nudge powered by Sarvam Prism */}
      {careAuthor && (
        <aside className="bg-[var(--brass-wash)] border-l-4 border-[var(--accent)] px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <DoorArchIcon className="w-5 h-5 text-[var(--accent)] shrink-0" />
            <p className="text-sm text-[var(--ink)]">
              <span className="font-bold">{careAuthor.name}</span> sounded like
              they&apos;d love a quick phone call today.
            </p>
          </div>
          <span className="text-[11px] font-bold uppercase tracking-widest text-[var(--ink-muted)] shrink-0">
            Gentle Nudge
          </span>
        </aside>
      )}

      {/* Daily Prompt — Open Postcard Sheet (no heavy box grid) */}
      <section className="bg-[var(--paper-card)] border-y-2 border-[var(--ink)] sm:border-2 p-5 sm:p-8 relative">
        <div className="flex items-start justify-between gap-4 mb-5">
          <div>
            <div className="flex items-center gap-3">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[var(--accent)]">
                Aaj Ka Haal · Daily Postcard
              </p>
              <button
                type="button"
                onClick={() => {
                  setPromptDraft(db.dailyPrompt);
                  setEditingPrompt((v) => !v);
                }}
                className="text-[11px] font-bold text-[var(--ink-muted)] hover:text-[var(--accent)] underline cursor-pointer"
              >
                {editingPrompt ? "Cancel" : "Change question"}
              </button>
            </div>
            <HandUnderline className="w-28 h-2.5 text-[var(--brass)] mt-1" />
          </div>
          <PostageStamp label="POST" className="hidden sm:flex w-12 h-14" />
        </div>

        {editingPrompt ? (
          <form onSubmit={savePrompt} className="flex gap-2 mb-6">
            <input
              type="text"
              value={promptDraft}
              onChange={(e) => setPromptDraft(e.target.value)}
              className="flex-1 px-3 py-2 bg-[var(--paper)] border-[1.5px] border-[var(--ink)] text-base font-display"
            />
            <button
              type="submit"
              className="paper-press px-4 py-2 bg-[var(--ink)] text-[var(--paper-card)] text-xs font-bold cursor-pointer"
            >
              Save Question
            </button>
          </form>
        ) : (
          <h2 className="font-display text-2xl sm:text-4xl font-bold text-[var(--ink)] leading-[1.15] max-w-[28ch] mb-6">
            {db.dailyPrompt}
          </h2>
        )}

        <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
          <VoiceRecorder
            label={`Speak (${activeLangMeta.nativeName})`}
            stopLabel="Finish & Send"
            onRecorded={handleVoice}
          />
          <form onSubmit={handleTextSubmit} className="flex-1 flex gap-2">
            <input
              type="text"
              value={textInput}
              onChange={(e) => setTextInput(e.target.value)}
              placeholder={`Write a line in ${activeLangMeta.name}...`}
              className="flex-1 min-w-0 px-3.5 py-2.5 bg-[var(--paper)] border-b-2 border-[var(--ink)] text-sm text-[var(--ink)] placeholder:text-[var(--ink-faint)] focus:outline-none focus:border-[var(--accent)]"
            />
            <button
              type="submit"
              disabled={submitting || !textInput.trim()}
              className="paper-press stamp-thump px-5 py-2.5 bg-[var(--ink)] text-[var(--paper-card)] text-sm font-bold disabled:opacity-40 cursor-pointer shrink-0"
            >
              Send
            </button>
          </form>
        </div>
      </section>

      {/* Open Editorial Notes Feed — separated by ink rules instead of uniform boxes */}
      <div className="divide-y divide-[var(--rule)] border-t border-[var(--rule)]">
        {db.checkins.map((chk, idx) => {
          const author = db.members.find((m) => m.id === chk.memberId);
          const translated =
            chk.translations[activeMember.preferredLang] || chk.originalText;
          const isDifferentLang = chk.detectedLang !== activeMember.preferredLang;
          const isSpeaking = speakingId === chk.id;

          return (
            <article
              key={chk.id}
              className={`py-7 ${idx % 2 === 0 ? "sm:pr-10" : "sm:pl-8"} space-y-4`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <MonogramStamp name={author?.name ?? "FM"} size="md" />
                  <div>
                    <p className="font-display font-bold text-lg text-[var(--ink)] leading-tight">
                      {author?.name ?? "Family"}
                    </p>
                    <p className="text-xs text-[var(--ink-muted)] tabular-nums">
                      {author?.relation} · {getLangMeta(chk.detectedLang).nativeName} ·{" "}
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
                  className="paper-press stamp-thump self-start sm:self-auto px-3.5 py-2 bg-[var(--paper-card)] hover:bg-[var(--brass-wash)] border-[1.5px] border-[var(--ink)] text-[var(--ink)] text-xs font-bold inline-flex items-center gap-2 cursor-pointer shrink-0"
                >
                  {isSpeaking ? (
                    <InkWaveform active />
                  ) : (
                    <HornSpeakIcon className="w-3.5 h-3.5" />
                  )}
                  <span>
                    {isSpeaking ? "Speaking..." : `Hear in ${activeLangMeta.name}`}
                  </span>
                </button>
              </div>

              <p className="ruled-paper text-base sm:text-lg text-[var(--ink)] max-w-[65ch] pb-1">
                {translated}
              </p>

              {isDifferentLang && (
                <p className="text-xs text-[var(--ink-muted)] bg-[var(--paper-card)] px-3.5 py-2.5 border-l-2 border-[var(--brass)] max-w-[65ch]">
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
                      className="paper-press stamp-thump px-3 py-1 border border-dashed border-[var(--ink-faint)] hover:border-[var(--accent)] hover:text-[var(--accent)] text-xs font-semibold text-[var(--ink-muted)] cursor-pointer tabular-nums"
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
