"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import type { GharAanaDB } from "@/lib/types";
import { speakWithSarvam } from "@/lib/audio";
import { VoiceRecorder } from "@/components/VoiceRecorder";
import {
  GharAanaSeal,
  HornSpeakIcon,
  HandArrow,
  MonogramStamp,
} from "@/components/VintageIcons";

function TapContent() {
  const params = useSearchParams();
  const zone =
    (params.get("zone") as "door" | "fridge" | "photo" | "tea") || "door";
  const memberParam = params.get("member") || "aarav-blr";
  const storyParam = params.get("story");

  const [db, setDb] = useState<GharAanaDB | null>(null);
  const [statusMsg, setStatusMsg] = useState("Reading your family tag...");
  const [speaking, setSpeaking] = useState(false);

  useEffect(() => {
    async function runTap() {
      const res = await fetch("/api/family", { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as GharAanaDB;
      setDb(data);

      const member =
        data.members.find(
          (m) => m.magicToken === memberParam || m.id === memberParam
        ) ?? data.members[0];

      const pulseZone = storyParam ? "photo" : zone;
      await fetch("/api/pulse", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ memberId: member.id, zone: pulseZone }),
      });

      if (storyParam) {
        const story =
          data.stories.find(
            (s) => s.nfcTagId === storyParam || s.id === storyParam
          ) ?? data.stories[0];
        if (story) {
          setStatusMsg(story.title);
          const text =
            story.translations[member.preferredLang] || story.polishedStory;
          setSpeaking(true);
          void speakWithSarvam(text, member.preferredLang, () =>
            setSpeaking(false)
          );
          return;
        }
      }

      setStatusMsg(
        zone === "door"
          ? `Welcome home, ${member.name}. Everyone knows you arrived safely.`
          : `Namaste ${member.name}. Reading today's family notes aloud.`
      );

      const latestUpdates = data.checkins
        .slice(0, 2)
        .map((c) => {
          const author = data.members.find((m) => m.id === c.memberId)?.name;
          const text = c.translations[member.preferredLang] || c.originalText;
          return `${author}: ${text}`;
        })
        .join(". ");

      if (latestUpdates) {
        setSpeaking(true);
        void speakWithSarvam(latestUpdates, member.preferredLang, () =>
          setSpeaking(false)
        );
      }
    }

    void runTap();
  }, [zone, memberParam, storyParam]);

  if (!db) {
    return (
      <div className="min-h-screen flex items-center justify-center font-display text-lg text-[var(--ink-muted)]">
        Opening GharAana...
      </div>
    );
  }

  const member =
    db.members.find(
      (m) => m.magicToken === memberParam || m.id === memberParam
    ) ?? db.members[0];

  const matchedStory = storyParam
    ? db.stories.find(
        (s) => s.nfcTagId === storyParam || s.id === storyParam
      ) ?? db.stories[0]
    : null;

  return (
    <div className="max-w-lg mx-auto px-5 py-12 space-y-6">
      <div className="ticket-stub p-7 space-y-6">
        <div className="flex items-center justify-between border-b border-[var(--rule)] pb-4">
          <div className="flex items-center gap-3">
            <GharAanaSeal className="w-8 h-8 text-[var(--accent)]" />
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[var(--brass)]">
                Doorway & Frame Note
              </p>
              <p className="font-display font-bold text-lg text-[var(--ink)]">
                GharAana
              </p>
            </div>
          </div>
          <MonogramStamp name={member.name} active size="md" />
        </div>

        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[var(--ink)] leading-snug">
          {statusMsg}
        </h1>

        {matchedStory && (
          <div className="bg-[var(--paper)] p-4 border-l-4 border-[var(--brass)] space-y-1.5">
            <p className="text-xs font-bold uppercase tracking-widest text-[var(--accent)] tabular-nums">
              {matchedStory.yearLabel}
            </p>
            <p className="text-base text-[var(--ink)] leading-relaxed">
              {matchedStory.translations[member.preferredLang] ||
                matchedStory.polishedStory}
            </p>
          </div>
        )}

        <button
          type="button"
          onClick={() => {
            const text = matchedStory
              ? matchedStory.translations[member.preferredLang] ||
                matchedStory.polishedStory
              : db.checkins
                  .slice(0, 2)
                  .map(
                    (c) =>
                      c.translations[member.preferredLang] || c.originalText
                  )
                  .join(". ");
            setSpeaking(true);
            void speakWithSarvam(text, member.preferredLang, () =>
              setSpeaking(false)
            );
          }}
          className="paper-press w-full min-h-[54px] py-3.5 px-5 bg-[var(--ink)] text-[var(--paper-card)] border border-[var(--ink)] font-display font-bold text-lg inline-flex items-center justify-center gap-3 cursor-pointer"
        >
          <HornSpeakIcon className="w-5 h-5" />
          <span>{speaking ? "Speaking now..." : "Listen Again"}</span>
        </button>

        <VoiceRecorder
          large
          label="Send a Quick Voice Reply"
          onRecorded={async (blob) => {
            const form = new FormData();
            form.append("audio", blob, "nfc-reply.webm");
            form.append("memberId", member.id);
            form.append("languageCode", member.preferredLang);
            await fetch("/api/sarvam/checkin", { method: "POST", body: form });
            setStatusMsg("Sent your voice note to everyone at home.");
          }}
        />

        <div className="pt-2 border-t border-dashed border-[var(--rule)] text-center">
          <Link
            href={`/?member=${member.magicToken}`}
            className="inline-flex items-center gap-2 text-sm font-bold text-[var(--accent)] hover:underline"
          >
            <span>Open Full Family Ledger</span>
            <HandArrow className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function TapPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center font-display text-lg text-[var(--ink-muted)]">
          Opening GharAana...
        </div>
      }
    >
      <TapContent />
    </Suspense>
  );
}
