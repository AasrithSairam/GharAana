"use client";

import { useState } from "react";
import { BookOpen, Volume2, Sparkles, Tag, Send } from "lucide-react";
import type { FamilyMember, GharAanaDB } from "@/lib/types";
import { getLangMeta } from "@/lib/languages";
import { speakWithSarvam } from "@/lib/audio";
import { VoiceRecorder } from "./VoiceRecorder";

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
      content: `Namaste ${activeMember.name}! ${STORY_PROMPTS[0]} Speak or type your memory, and I'll help turn it into a keepsake story.`,
    },
  ]);
  const [draftInput, setDraftInput] = useState("");
  const [title, setTitle] = useState("");
  const [yearLabel, setYearLabel] = useState("Summer · 1995");
  const [busy, setBusy] = useState(false);
  const [speakingId, setSpeakingId] = useState<string | null>(null);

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
        }),
      });
      if (res.ok) {
        setTitle("");
        setMessages([
          {
            role: "assistant",
            content:
              "Saved to Katha Vault! Pick another prompt whenever you want to record a new memory.",
          },
        ]);
        await onRefresh();
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Guided Voice Story Interviewer */}
      <div className="bg-white rounded-3xl p-6 border border-[#EFE0D0] shadow-sm space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#B34728] bg-[#FFF3E6] px-3 py-1 rounded-full">
              <Sparkles className="w-3.5 h-3.5" /> Katha Vault · AI Storyteller
            </span>
            <p className="text-xs text-[#7D6B5D] mt-1">
              Powered by sarvam-105b-conversations · sarvam-105b · sarvam-translate:v1
            </p>
          </div>
          <select
            value={selectedPrompt}
            onChange={(e) => setSelectedPrompt(e.target.value)}
            className="text-xs bg-[#FAF5EF] border border-[#E7C9AA] rounded-xl px-3 py-2 font-medium"
          >
            {STORY_PROMPTS.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </div>

        {/* Chat thread */}
        <div className="space-y-2.5 max-h-60 overflow-y-auto bg-[#FAF5EF] p-4 rounded-2xl border border-[#F2E6D8]">
          {messages.map((m, idx) => (
            <div
              key={idx}
              className={`p-3 rounded-2xl text-sm max-w-[85%] ${
                m.role === "assistant"
                  ? "bg-white border border-[#EFE0D0] text-[#2B2118]"
                  : "bg-[#D95D39] text-white ml-auto"
              }`}
            >
              {m.content}
            </div>
          ))}
        </div>

        {/* Voice / Text input */}
        <div className="flex flex-col sm:flex-row gap-2.5">
          <VoiceRecorder
            label="Record Answer"
            stopLabel="Stop"
            disabled={busy}
            onRecorded={handleVoiceStory}
          />
          <div className="flex-1 flex gap-2">
            <input
              type="text"
              value={draftInput}
              onChange={(e) => setDraftInput(e.target.value)}
              placeholder="Or type your memory..."
              className="flex-1 px-4 py-2 rounded-xl border border-[#E7C9AA] text-sm"
            />
            <button
              type="button"
              disabled={busy || !draftInput.trim()}
              onClick={() => void sendTurn(draftInput)}
              className="px-4 py-2 rounded-xl bg-[#2B2118] text-white text-sm font-semibold inline-flex items-center gap-1 disabled:opacity-50 cursor-pointer"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Publish as Keepsake Card */}
        <div className="pt-2 border-t border-[#F2E6D8] flex flex-col sm:flex-row gap-2 items-stretch sm:items-center">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Story Title (e.g. Our First Scooter)"
            className="flex-1 px-3 py-2 rounded-xl border border-[#E7C9AA] text-sm"
          />
          <input
            type="text"
            value={yearLabel}
            onChange={(e) => setYearLabel(e.target.value)}
            placeholder="Year / Occasion"
            className="sm:w-40 px-3 py-2 rounded-xl border border-[#E7C9AA] text-sm"
          />
          <button
            type="button"
            disabled={
              busy || messages.filter((m) => m.role === "user").length === 0
            }
            onClick={publishStory}
            className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-bold disabled:opacity-50 cursor-pointer"
          >
            Publish Keepsake Story
          </button>
        </div>
      </div>

      {/* Published Family Stories */}
      <div className="grid gap-4">
        {db.stories.map((story) => {
          const author = db.members.find((m) => m.id === story.authorId);
          const localized =
            story.translations[activeMember.preferredLang] ||
            story.polishedStory;
          return (
            <div
              key={story.id}
              className="bg-white rounded-3xl p-6 border border-[#EFE0D0] shadow-sm space-y-3"
            >
              <div className="flex items-start justify-between gap-3 flex-wrap">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-[#B34728]">
                    {story.yearLabel} · {author?.name}
                  </span>
                  <h3 className="font-display text-xl font-bold text-[#2B2118] flex items-center gap-2">
                    <BookOpen className="w-5 h-5 text-[#D95D39]" />
                    {story.title}
                  </h3>
                </div>
                <div className="flex items-center gap-2">
                  {story.nfcTagId && (
                    <a
                      href={`/tap?story=${story.nfcTagId}&member=${activeMember.magicToken}`}
                      className="px-3 py-1.5 rounded-xl bg-[#FAF5EF] border border-[#E7C9AA] text-xs font-semibold text-[#6B4E37] inline-flex items-center gap-1 hover:bg-[#FDE2C8]"
                    >
                      <Tag className="w-3.5 h-3.5" />
                      NFC Photo Link
                    </a>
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
                    className="px-3.5 py-2 rounded-xl bg-[#D95D39] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Volume2 className="w-4 h-4" />
                    <span>
                      {speakingId === story.id
                        ? "Playing..."
                        : `Listen (${getLangMeta(activeMember.preferredLang).name})`}
                    </span>
                  </button>
                </div>
              </div>
              <p className="text-base leading-relaxed text-[#3B2E22]">
                {localized}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
