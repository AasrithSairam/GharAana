"use client";

import { useState } from "react";
import type { FamilyMember, GharAanaDB } from "@/lib/types";
import { getLangMeta } from "@/lib/languages";
import { speakWithSarvam } from "@/lib/audio";
import { VoiceRecorder } from "./VoiceRecorder";
import {
  AlbumBookIcon,
  BrassTagIcon,
  HornSpeakIcon,
  HandUnderline,
  InkWaveform,
} from "./VintageIcons";

interface KathaVaultTabProps {
  db: GharAanaDB;
  activeMember: FamilyMember;
  onRefresh: () => Promise<void>;
}

const STORY_PROMPTS = [
  "Tell us about your favorite childhood festival.",
  "What was your first job or college memory?",
  "How did our family celebrate weddings back then?",
];

export function KathaVaultTab({
  db,
  activeMember,
  onRefresh,
}: KathaVaultTabProps) {
  const [selectedPrompt, setSelectedPrompt] = useState(STORY_PROMPTS[0]);
  const [messages, setMessages] = useState<
    Array<{ role: "user" | "assistant"; content: string }>
  >([
    {
      role: "assistant",
      content: `Namaste ${activeMember.name}. ${STORY_PROMPTS[0]} Speak or write a few lines, and we will keep it in the family album.`,
    },
  ]);
  const [draftInput, setDraftInput] = useState("");
  const [title, setTitle] = useState("");
  const [yearLabel, setYearLabel] = useState("Summer · 1995");
  const [photoDataUrl, setPhotoDataUrl] = useState<string | undefined>();
  const [busy, setBusy] = useState(false);
  const [speakingId, setSpeakingId] = useState<string | null>(null);

  function handlePhotoPick(file: File | null) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setPhotoDataUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  }

  async function sendTurn(userText: string) {
    if (!userText.trim()) return;
    const nextHistory = [
      ...messages,
      { role: "user" as const, content: userText.trim() },
    ];
    setMessages(nextHistory);
    setDraftInput("");
    setBusy(true);

    try {
      const res = await fetch("/api/sarvam/story", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "interview",
          memberId: activeMember.id,
          prompt: selectedPrompt,
          history: nextHistory,
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as { reply: string };
        setMessages((prev) => [
          ...prev,
          { role: "assistant", content: data.reply },
        ]);
        void speakWithSarvam(data.reply, activeMember.preferredLang);
      }
    } finally {
      setBusy(false);
    }
  }

  async function handleVoiceStory(blob: Blob) {
    const form = new FormData();
    form.append("audio", blob, "story.webm");
    form.append("languageCode", activeMember.preferredLang);
    const res = await fetch("/api/sarvam/story", {
      method: "POST",
      body: form,
    });
    if (res.ok) {
      const data = (await res.json()) as { transcript: string };
      if (data.transcript) {
        await sendTurn(data.transcript);
      }
    }
  }

  async function publishStory() {
    const userTranscript = messages
      .filter((m) => m.role === "user")
      .map((m) => m.content)
      .join(" ");
    if (!userTranscript.trim()) return;

    setBusy(true);
    try {
      const res = await fetch("/api/sarvam/story", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "publish",
          memberId: activeMember.id,
          prompt: selectedPrompt,
          transcript: userTranscript,
          title: title || "A Cherished Family Memory",
          yearLabel,
          photoDataUrl,
        }),
      });
      if (res.ok) {
        setTitle("");
        setPhotoDataUrl(undefined);
        setMessages([
          {
            role: "assistant",
            content:
              "Saved to the family album. Choose another question whenever you want to add a memory.",
          },
        ]);
        await onRefresh();
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="page-enter space-y-10">
      {/* Guided Story Desk */}
      <section className="bg-[var(--paper-card)] border-2 border-[var(--ink)] p-5 sm:p-7 space-y-5">
        <div className="flex items-start justify-between flex-wrap gap-3 border-b border-[var(--rule)] pb-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[var(--accent)]">
              Katha Vault · Family Story Desk
            </p>
            <HandUnderline className="w-28 h-2.5 text-[var(--brass)] mt-0.5" />
          </div>
          <select
            value={selectedPrompt}
            onChange={(e) => setSelectedPrompt(e.target.value)}
            className="text-xs bg-[var(--paper)] border border-[var(--ink)] px-3 py-2 font-semibold text-[var(--ink)] max-w-full"
          >
            {STORY_PROMPTS.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </div>

        {/* Conversation Ledger */}
        <div className="space-y-3 max-h-60 overflow-y-auto bg-[var(--paper)] p-4 border border-[var(--rule)]">
          {messages.map((m, idx) => (
            <div
              key={idx}
              className={`p-3.5 text-sm max-w-[85%] leading-relaxed ${
                m.role === "assistant"
                  ? "bg-[var(--paper-card)] border-l-2 border-[var(--brass)] text-[var(--ink)]"
                  : "bg-[var(--ink)] text-[var(--paper-card)] ml-auto"
              }`}
            >
              {m.content}
            </div>
          ))}
        </div>

        {/* Voice / Text input */}
        <div className="flex flex-col sm:flex-row gap-3">
          <VoiceRecorder
            label="Speak Your Memory"
            stopLabel="Stop"
            disabled={busy}
            onRecorded={handleVoiceStory}
          />
          <div className="flex-1 flex gap-2">
            <input
              type="text"
              value={draftInput}
              onChange={(e) => setDraftInput(e.target.value)}
              placeholder="Or jot down a memory..."
              className="flex-1 min-w-0 px-3.5 py-2 bg-[var(--paper)] border-b-2 border-[var(--ink)] text-sm focus:outline-none focus:border-[var(--accent)]"
            />
            <button
              type="button"
              disabled={busy || !draftInput.trim()}
              onClick={() => void sendTurn(draftInput)}
              className="paper-press stamp-thump px-4 py-2 bg-[var(--ink)] text-[var(--paper-card)] text-sm font-bold disabled:opacity-45 cursor-pointer"
            >
              Add
            </button>
          </div>
        </div>

        {/* Bind into Album */}
        <div className="pt-4 border-t border-dashed border-[var(--rule)] grid sm:grid-cols-4 gap-2.5 items-center">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Album Title"
            className="sm:col-span-2 px-3 py-2 bg-[var(--paper)] border border-[var(--ink)] text-sm"
          />
          <input
            type="text"
            value={yearLabel}
            onChange={(e) => setYearLabel(e.target.value)}
            placeholder="Year (e.g. 1995)"
            className="px-3 py-2 bg-[var(--paper)] border border-[var(--ink)] text-sm tabular-nums"
          />
          <label className="px-3 py-2 bg-[var(--paper)] border border-dashed border-[var(--brass)] text-xs font-bold text-center cursor-pointer hover:bg-[var(--brass-wash)]">
            {photoDataUrl ? "Photo attached" : "+ Attach Photo"}
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => handlePhotoPick(e.target.files?.[0] ?? null)}
            />
          </label>
          <button
            type="button"
            disabled={
              busy || messages.filter((m) => m.role === "user").length === 0
            }
            onClick={publishStory}
            className="sm:col-span-4 paper-press stamp-thump px-5 py-2.5 bg-[var(--leaf)] text-[var(--paper-card)] border border-[var(--ink)] text-sm font-bold disabled:opacity-45 cursor-pointer"
          >
            Save to Family Album
          </button>
        </div>
      </section>

      {/* Photo-Album Keepsake Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-7">
        {db.stories.map((story, idx) => {
          const author = db.members.find((m) => m.id === story.authorId);
          const localized =
            story.translations[activeMember.preferredLang] ||
            story.polishedStory;
          const tiltClass =
            idx % 2 === 0 ? "album-tilt-left" : "album-tilt-right";
          const isSpeaking = speakingId === story.id;

          return (
            <article
              key={story.id}
              className={`${tiltClass} bg-[var(--paper-card)] border-2 border-[var(--ink)] p-6 space-y-4 relative`}
            >
              <span
                className="absolute top-2 right-2 w-3 h-3 border-t-2 border-r-2 border-[var(--brass)]"
                aria-hidden="true"
              />
              <span
                className="absolute bottom-2 left-2 w-3 h-3 border-b-2 border-l-2 border-[var(--brass)]"
                aria-hidden="true"
              />

              {story.photoDataUrl && (
                <div className="border border-[var(--ink)] p-1.5 bg-[var(--paper)]">
                  <img
                    src={story.photoDataUrl}
                    alt={story.title}
                    className="w-full h-44 object-cover sepia-[0.2]"
                  />
                </div>
              )}

              <div className="border-b border-[var(--rule)] pb-3">
                <p className="text-xs font-bold uppercase tracking-widest text-[var(--accent)] tabular-nums">
                  {story.yearLabel} · {author?.name}
                </p>
                <h3 className="font-display text-xl font-bold text-[var(--ink)] flex items-center gap-2 mt-1">
                  <AlbumBookIcon className="w-4 h-4 text-[var(--brass)] shrink-0" />
                  <span>{story.title}</span>
                </h3>
              </div>

              <p className="text-base leading-relaxed text-[var(--ink)] max-w-[65ch]">
                {localized}
              </p>

              <div className="flex items-center justify-between gap-2 pt-2 border-t border-dashed border-[var(--rule)]">
                {story.nfcTagId ? (
                  <a
                    href={`/tap?story=${story.nfcTagId}&member=${activeMember.magicToken}`}
                    className="paper-press px-3 py-1.5 bg-[var(--paper)] border border-[var(--ink)] text-xs font-bold text-[var(--ink)] inline-flex items-center gap-1.5"
                  >
                    <BrassTagIcon className="w-3.5 h-3.5 text-[var(--brass)]" />
                    <span>Photo Frame Link</span>
                  </a>
                ) : (
                  <span />
                )}

                <button
                  type="button"
                  onClick={() => {
                    setSpeakingId(story.id);
                    void speakWithSarvam(
                      localized,
                      activeMember.preferredLang,
                      () => setSpeakingId(null)
                    );
                  }}
                  className="paper-press stamp-thump px-3.5 py-1.5 bg-[var(--accent)] text-[var(--paper-card)] border border-[var(--ink)] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  {isSpeaking ? (
                    <InkWaveform active />
                  ) : (
                    <HornSpeakIcon className="w-3.5 h-3.5" />
                  )}
                  <span>
                    {isSpeaking
                      ? "Playing..."
                      : `Listen (${getLangMeta(activeMember.preferredLang).name})`}
                  </span>
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
