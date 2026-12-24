"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Volume2, Home, Sparkles, ArrowRight } from "lucide-react";
import type { GharAanaDB } from "@/lib/types";
import { speakWithSarvam } from "@/lib/audio";
import { VoiceRecorder } from "@/components/VoiceRecorder";

function TapContent() {
  const params = useSearchParams();
  const zone = (params.get("zone") as "door" | "fridge" | "photo" | "tea") || "door";
  const memberParam = params.get("member") || "aarav-blr";
  const storyParam = params.get("story");

  const [db, setDb] = useState<GharAanaDB | null>(null);
  const [statusMsg, setStatusMsg] = useState("Connecting to GharAana...");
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

      // Log NFC pulse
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
          setStatusMsg(`Talking Photo Frame: ${story.title}`);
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
          ? `Welcome home, ${member.name}! Family notified 🏠`
          : `Namaste ${member.name}! Playing today's family updates...`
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
      <div className="min-h-screen flex items-center justify-center text-[#8C7A6B]">
        Reading NFC Tag...
      </div>
    );
  }

  const member =
    db.members.find(
      (m) => m.magicToken === memberParam || m.id === memberParam
    ) ?? db.members[0];

  const matchedStory = storyParam
    ? db.stories.find((s) => s.nfcTagId === storyParam || s.id === storyParam) ??
      db.stories[0]
    : null;

  return (
    <div className="max-w-lg mx-auto px-4 py-10 space-y-6">
      <div className="bg-white rounded-3xl p-7 border-2 border-[#F3DFC8] shadow-md text-center space-y-4">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FFF3E6] text-[#B34728] text-xs font-bold uppercase tracking-wider">
          <Sparkles className="w-3.5 h-3.5" /> GharAana NFC Tap
        </div>

        <div className="text-5xl">{member.avatarEmoji}</div>
        <h1 className="font-display text-2xl font-bold text-[#2B2118]">
          {statusMsg}
        </h1>

        {matchedStory && (
          <div className="bg-[#FAF5EF] p-4 rounded-2xl border border-[#EFE0D0] text-left space-y-1">
            <p className="text-xs font-bold text-[#B34728]">
              {matchedStory.yearLabel}
            </p>
            <p className="text-sm text-[#2B2118] leading-relaxed">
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
          className="w-full py-4 rounded-2xl bg-[#2B2118] text-white font-bold text-lg inline-flex items-center justify-center gap-2 cursor-pointer"
        >
          <Volume2 className={`w-5 h-5 ${speaking ? "animate-bounce" : ""}`} />
          <span>{speaking ? "Speaking..." : "Replay Voice Briefing"}</span>
        </button>

        <VoiceRecorder
          large
          label="Send Quick Voice Reply"
          onRecorded={async (blob) => {
            const form = new FormData();
            form.append("audio", blob, "nfc-reply.webm");
            form.append("memberId", member.id);
            form.append("languageCode", member.preferredLang);
            await fetch("/api/sarvam/checkin", { method: "POST", body: form });
            setStatusMsg("✓ Voice reply sent to family!");
          }}
        />

        <Link
          href={`/?member=${member.magicToken}`}
          className="inline-flex items-center justify-center gap-2 text-sm font-bold text-[#D95D39] hover:underline pt-2"
        >
          <Home className="w-4 h-4" />
          <span>Open Full GharAana Hub</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}

export default function TapPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center text-[#8C7A6B]">
          Loading NFC experience...
        </div>
      }
    >
      <TapContent />
    </Suspense>
  );
}
