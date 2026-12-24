import { NextRequest, NextResponse } from "next/server";
import { readDB, writeDB } from "@/lib/store";
import { parseDocumentWithVision, translateText } from "@/lib/sarvam";
import type { SarvamLangCode, YaadArtifact } from "@/lib/types";

export async function POST(req: NextRequest) {
  try {
    const form = await req.formData();
    const file = form.get("file") as Blob | null;
    const filename = String(form.get("filename") || "letter.jpg");
    const uploaderId = String(form.get("uploaderId") || "dadi");
    const title = String(form.get("title") || "Old Family Letter");
    const kind = (String(form.get("kind") || "letter") as
      | "letter"
      | "recipe"
      | "invite");
    const sourceLang = (String(form.get("language") || "hi-IN") as SarvamLangCode);

    if (!file) {
      return NextResponse.json({ error: "Image/PDF file is required" }, { status: 400 });
    }

    const vision = await parseDocumentWithVision(file, filename, sourceLang);
    const db = readDB();

    const uniqueLangs = Array.from(
      new Set(db.members.map((m) => m.preferredLang))
    );
    const translations: Partial<Record<SarvamLangCode, string>> = {
      [sourceLang]: vision.extractedText,
    };

    await Promise.all(
      uniqueLangs.map(async (targetLang) => {
        if (targetLang === sourceLang) return;
        const tr = await translateText(
          vision.extractedText,
          sourceLang,
          targetLang,
          "sarvam-translate:v1"
        );
        translations[targetLang] = tr.translatedText;
      })
    );

    const artifact: YaadArtifact = {
      id: `art-${Date.now()}`,
      uploaderId,
      title,
      kind,
      extractedText: vision.extractedText,
      translations,
      createdAt: new Date().toISOString(),
    };

    db.artifacts.unshift(artifact);
    writeDB(db);

    return NextResponse.json({ artifact, live: vision.live });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Vision scan failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
