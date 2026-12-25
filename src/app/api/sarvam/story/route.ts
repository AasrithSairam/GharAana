import { NextRequest, NextResponse } from "next/server";
import { readDB, writeDB } from "@/lib/store";
import {
  chatWithSarvam,
  transcribeAudio,
  translateText,
} from "@/lib/sarvam";
import type { KathaStory, SarvamLangCode } from "@/lib/types";

export async function POST(req: NextRequest) {
  try {
    const contentType = req.headers.get("content-type") || "";
    const db = readDB();

    if (contentType.includes("multipart/form-data")) {
      const form = await req.formData();
      const audio = form.get("audio") as Blob | null;
      const hintLang = String(form.get("languageCode") || "unknown");
      if (!audio) {
        return NextResponse.json({ error: "Audio required" }, { status: 400 });
      }
      const stt = await transcribeAudio(audio, "story.webm", hintLang);
      return NextResponse.json(stt);
    }

    const body = (await req.json()) as {
      action: "interview" | "publish";
      memberId: string;
      prompt?: string;
      history?: Array<{ role: "user" | "assistant"; content: string }>;
      transcript?: string;
      title?: string;
      yearLabel?: string;
      photoDataUrl?: string;
      nfcTagId?: string;
    };

    const member = db.members.find((m) => m.id === body.memberId);
    const lang = member?.preferredLang ?? "hi-IN";

    if (body.action === "interview") {
      const res = await chatWithSarvam(
        [
          {
            role: "system",
            content: `You are a warm, patient Indian family interviewer on GharAana helping ${
              member?.name ?? "an elder"
            } preserve a family memory. Reply in ${lang} (simple, affectionate, respectful tone). Ask 1 short gentle follow-up question in 2 sentences max.`,
          },
          ...(body.history ?? []),
        ],
        "sarvam-105b-conversations"
      );
      return NextResponse.json({ reply: res.content, live: res.live });
    }

    // Publish polished Katha Story Card using sarvam-105b + sarvam-translate:v1
    const rawTranscript = body.transcript?.trim() || "";
    if (!rawTranscript) {
      return NextResponse.json(
        { error: "Transcript is required" },
        { status: 400 }
      );
    }

    const polish = await chatWithSarvam(
      [
        {
          role: "system",
          content:
            "Turn this raw spoken family memory into a warm, vivid 3-4 sentence keepsake story in English. Keep all names, places, and emotions faithful. Return ONLY the story paragraph.",
        },
        { role: "user", content: rawTranscript },
      ],
      "sarvam-105b"
    );

    const polishedEnglish =
      polish.live && polish.content ? polish.content : rawTranscript;

    const uniqueLangs = Array.from(
      new Set(db.members.map((m) => m.preferredLang))
    );
    const translations: Partial<Record<SarvamLangCode, string>> = {
      "en-IN": polishedEnglish,
    };

    await Promise.all(
      uniqueLangs.map(async (targetLang) => {
        if (targetLang === "en-IN") return;
        const tr = await translateText(
          polishedEnglish,
          "en-IN",
          targetLang,
          "sarvam-translate:v1"
        );
        translations[targetLang] = tr.translatedText;
      })
    );

    const story: KathaStory = {
      id: `story-${Date.now()}`,
      authorId: body.memberId,
      title: body.title?.trim() || "A Cherished Family Memory",
      prompt: body.prompt || "Share a memory close to your heart.",
      originalTranscript: rawTranscript,
      polishedStory: polishedEnglish,
      translations,
      yearLabel: body.yearLabel?.trim() || "Family Keepsake",
      photoDataUrl: body.photoDataUrl,
      nfcTagId: body.nfcTagId?.trim() || `story-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };

    db.stories.unshift(story);
    writeDB(db);

    return NextResponse.json({ story, live: polish.live });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Story failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
