import { NextRequest, NextResponse } from "next/server";
import { readDB, writeDB } from "@/lib/store";
import {
  classifyCheckInWithPrism,
  transcribeAudio,
  translateText,
} from "@/lib/sarvam";
import type { DailyCheckIn, SarvamLangCode } from "@/lib/types";

export async function POST(req: NextRequest) {
  try {
    const contentType = req.headers.get("content-type") || "";
    const db = readDB();

    let memberId = "dadi";
    let text = "";
    let detectedLang: SarvamLangCode = "hi-IN";
    let usedLive = false;

    if (contentType.includes("multipart/form-data")) {
      const form = await req.formData();
      memberId = String(form.get("memberId") || "dadi");
      const audio = form.get("audio") as Blob | null;
      const hintLang = String(form.get("languageCode") || "unknown");

      if (audio) {
        const stt = await transcribeAudio(audio, "checkin.webm", hintLang);
        text = stt.transcript;
        detectedLang = stt.languageCode;
        usedLive = stt.live;
      } else {
        text = String(form.get("text") || "");
      }
    } else {
      const body = (await req.json()) as {
        memberId: string;
        text?: string;
        languageCode?: SarvamLangCode;
        reaction?: { checkinId: string; emoji: string };
      };

      if (body.reaction) {
        const target = db.checkins.find((c) => c.id === body.reaction!.checkinId);
        if (target) {
          target.reactions.push({
            memberId: body.memberId,
            emoji: body.reaction.emoji,
          });
          writeDB(db);
        }
        return NextResponse.json({ ok: true });
      }

      memberId = body.memberId || "dadi";
      text = body.text || "";
      detectedLang = body.languageCode || "en-IN";
    }

    if (!text.trim()) {
      return NextResponse.json(
        { error: "Could not capture speech or text" },
        { status: 400 }
      );
    }

    // Translate into all unique family member languages via Mayura v1
    const uniqueLangs = Array.from(
      new Set(db.members.map((m) => m.preferredLang))
    );
    const translations: Partial<Record<SarvamLangCode, string>> = {
      [detectedLang]: text,
    };

    const [prism] = await Promise.all([
      classifyCheckInWithPrism(text),
      ...uniqueLangs.map(async (lang) => {
        if (lang === detectedLang) return;
        const tr = await translateText(text, detectedLang, lang, "mayura:v1");
        translations[lang] = tr.translatedText;
        if (tr.live) usedLive = true;
      }),
    ]);

    const newCheckIn: DailyCheckIn = {
      id: `chk-${Date.now()}`,
      prompt: db.dailyPrompt,
      memberId,
      originalText: text,
      detectedLang,
      translations,
      moodSignal: prism.signal,
      reactions: [],
      createdAt: new Date().toISOString(),
    };

    db.checkins.unshift(newCheckIn);
    const member = db.members.find((m) => m.id === memberId);
    if (member) {
      member.lastSeenAt = new Date().toISOString();
    }
    writeDB(db);

    return NextResponse.json({ checkin: newCheckIn, live: usedLive });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Check-in failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
