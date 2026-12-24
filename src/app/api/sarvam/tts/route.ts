import { NextRequest, NextResponse } from "next/server";
import { synthesizeSpeech } from "@/lib/sarvam";
import type { SarvamLangCode } from "@/lib/types";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      text: string;
      languageCode: SarvamLangCode;
      speaker?: string;
    };

    if (!body.text?.trim()) {
      return NextResponse.json({ error: "Text is required" }, { status: 400 });
    }

    const result = await synthesizeSpeech(
      body.text,
      body.languageCode || "hi-IN",
      body.speaker || "anushka"
    );

    return NextResponse.json(result);
  } catch (err) {
    const message = err instanceof Error ? err.message : "TTS failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
