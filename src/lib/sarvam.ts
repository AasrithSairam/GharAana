import type { MoodSignal, SarvamLangCode } from "./types";

const SARVAM_BASE_URL = "https://api.sarvam.ai";

export function hasSarvamKey(): boolean {
  const key = process.env.SARVAM_API_KEY;
  return Boolean(key && key.trim() && key !== "your_sarvam_api_key_here");
}

function getHeaders(json = true): Record<string, string> {
  const key = process.env.SARVAM_API_KEY ?? "";
  const headers: Record<string, string> = {
    "api-subscription-key": key,
  };
  if (json) {
    headers["Content-Type"] = "application/json";
  }
  return headers;
}

/**
 * Speech-to-Text using Saaras v4 (22 Indian languages + English, code-mixing).
 */
export async function transcribeAudio(
  file: Blob,
  filename: string,
  languageCode: string = "unknown"
): Promise<{ transcript: string; languageCode: SarvamLangCode; live: boolean }> {
  if (!hasSarvamKey()) {
    return {
      transcript:
        "Just reached home safely! Everything is great here, missing everyone at home.",
      languageCode: "en-IN",
      live: false,
    };
  }

  const form = new FormData();
  form.append("file", file, filename);
  form.append("model", "saaras:v4");
  if (languageCode && languageCode !== "unknown") {
    form.append("language_code", languageCode);
  }

  const res = await fetch(`${SARVAM_BASE_URL}/speech-to-text`, {
    method: "POST",
    headers: getHeaders(false),
    body: form,
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Sarvam STT (${res.status}): ${errText}`);
  }

  const data = (await res.json()) as {
    transcript?: string;
    language_code?: string;
  };

  return {
    transcript: data.transcript?.trim() || "",
    languageCode: (data.language_code as SarvamLangCode) || "hi-IN",
    live: true,
  };
}

/**
 * Text-to-Speech using Bulbul v4 Flash (sub-250ms natural Indian voices).
 */
export async function synthesizeSpeech(
  text: string,
  targetLanguageCode: SarvamLangCode,
  speaker = "anushka"
): Promise<{ audioBase64: string | null; live: boolean }> {
  if (!hasSarvamKey()) {
    return { audioBase64: null, live: false };
  }

  const cleanText = text.slice(0, 1500);
  const res = await fetch(`${SARVAM_BASE_URL}/text-to-speech`, {
    method: "POST",
    headers: getHeaders(true),
    body: JSON.stringify({
      text: cleanText,
      target_language_code: targetLanguageCode,
      model: "bulbul:v3",
      speaker,
      pace: 0.95,
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Sarvam TTS (${res.status}): ${errText}`);
  }

  const data = (await res.json()) as { audios?: string[] };
  return {
    audioBase64: data.audios?.[0] ?? null,
    live: true,
  };
}

/**
 * Text Translation using Mayura v1 (conversational/code-mixed) or Sarvam-Translate v1.
 */
export async function translateText(
  input: string,
  sourceLanguageCode: SarvamLangCode | "auto",
  targetLanguageCode: SarvamLangCode,
  model: "mayura:v1" | "sarvam-translate:v1" = "mayura:v1"
): Promise<{ translatedText: string; live: boolean }> {
  if (!input.trim()) return { translatedText: "", live: false };
  if (sourceLanguageCode === targetLanguageCode) {
    return { translatedText: input, live: false };
  }

  if (!hasSarvamKey()) {
    return {
      translatedText: `[Demo ${targetLanguageCode}] ${input}`,
      live: false,
    };
  }

  const res = await fetch(`${SARVAM_BASE_URL}/translate`, {
    method: "POST",
    headers: getHeaders(true),
    body: JSON.stringify({
      input: input.slice(0, 1000),
      source_language_code: sourceLanguageCode,
      target_language_code: targetLanguageCode,
      model,
      mode: "modern-colloquial",
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Sarvam Translate (${res.status}): ${errText}`);
  }

  const data = (await res.json()) as { translated_text?: string };
  return {
    translatedText: data.translated_text?.trim() || input,
    live: true,
  };
}

/**
 * Conversational & Reasoning LLM using Sarvam-105B / Sarvam-105B-Conversations.
 */
export async function chatWithSarvam(
  messages: Array<{ role: "system" | "user" | "assistant"; content: string }>,
  model: "sarvam-105b" | "sarvam-105b-conversations" = "sarvam-105b-conversations"
): Promise<{ content: string; live: boolean }> {
  if (!hasSarvamKey()) {
    const lastUser = messages.filter((m) => m.role === "user").pop()?.content ?? "";
    return {
      content:
        lastUser.length > 0
          ? `What a lovely memory! Tell me more about who was there with you and how it felt.`
          : `Namaste! Tell me about a favorite childhood memory or festival.`,
      live: false,
    };
  }

  const res = await fetch(`${SARVAM_BASE_URL}/v2/chat/completions`, {
    method: "POST",
    headers: getHeaders(true),
    body: JSON.stringify({
      model,
      messages,
      temperature: 0.7,
      max_tokens: 450,
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Sarvam Chat (${res.status}): ${errText}`);
  }

  const data = (await res.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };

  return {
    content: data.choices?.[0]?.message?.content?.trim() || "",
    live: true,
  };
}

/**
 * Document AI / OCR using Sarvam Vision (sarvam-vision-v1 via /doc-ai/v1/job/parse).
 */
export async function parseDocumentWithVision(
  file: Blob,
  filename: string,
  language: SarvamLangCode = "hi-IN"
): Promise<{ extractedText: string; live: boolean }> {
  if (!hasSarvamKey()) {
    return {
      extractedText:
        "प्रिय बेटा, घर की बहुत याद आती है। इस रविवार को सब मिलकर बात करेंगे। अपना ख्याल रखना। — दादी",
      live: false,
    };
  }

  const form = new FormData();
  form.append("file", file, filename);
  form.append("language", language);
  form.append("output_format", "md");

  const startRes = await fetch(`${SARVAM_BASE_URL}/doc-ai/v1/job/parse`, {
    method: "POST",
    headers: getHeaders(false),
    body: form,
  });

  if (!startRes.ok) {
    const errText = await startRes.text();
    throw new Error(`Sarvam Vision Start (${startRes.status}): ${errText}`);
  }

  const { job_id } = (await startRes.json()) as { job_id: string };

  // Poll up to 20 seconds for hackathon responsiveness
  for (let i = 0; i < 10; i++) {
    await new Promise((r) => setTimeout(r, 2000));
    const statusRes = await fetch(
      `${SARVAM_BASE_URL}/doc-ai/v1/job/${job_id}/status`,
      { headers: getHeaders(false) }
    );
    if (!statusRes.ok) continue;
    const statusData = (await statusRes.json()) as { status?: string };
    if (statusData.status === "completed") {
      const resultsRes = await fetch(
        `${SARVAM_BASE_URL}/doc-ai/v1/job/${job_id}/results`,
        { headers: getHeaders(false) }
      );
      if (resultsRes.ok) {
        const resultJson = (await resultsRes.json()) as unknown;
        const text =
          typeof resultJson === "string"
            ? resultJson
            : JSON.stringify(resultJson);
        return { extractedText: text, live: true };
      }
    }
    if (statusData.status === "failed") {
      throw new Error("Sarvam Vision job failed");
    }
  }

  throw new Error("Sarvam Vision job timed out");
}

/**
 * Fast family-mood classification using Sarvam Prism (POST /v2/systemone).
 * Helps GharAana gently nudge relatives when an elder sounds lonely or unwell.
 */
export async function classifyCheckInWithPrism(
  text: string
): Promise<{ signal: MoodSignal; live: boolean }> {
  const lower = text.toLowerCase();
  const heuristic = (): MoodSignal => {
    if (
      lower.includes("miss") ||
      lower.includes("alone") ||
      lower.includes("याद") ||
      lower.includes("अकेला") ||
      lower.includes("call") ||
      lower.includes("मिஸ்")
    ) {
      return "missing_family";
    }
    if (
      lower.includes("pain") ||
      lower.includes("doctor") ||
      lower.includes("fever") ||
      lower.includes("दवा") ||
      lower.includes("तबीयत")
    ) {
      return "health";
    }
    if (
      lower.includes("halwa") ||
      lower.includes("smile") ||
      lower.includes("happy") ||
      lower.includes("अच्छा") ||
      lower.includes("मजा")
    ) {
      return "celebration";
    }
    return "routine";
  };

  if (!hasSarvamKey()) {
    return { signal: heuristic(), live: false };
  }

  try {
    const res = await fetch(`${SARVAM_BASE_URL}/v2/systemone`, {
      method: "POST",
      headers: getHeaders(true),
      body: JSON.stringify({
        model: "sarvam-prism",
        state: text.slice(0, 800),
        questions: {
          mood: {
            type: "choice",
            instructions:
              "Classify the emotional intent of this family check-in message.",
            criteria: {
              celebration: "Sharing joy, good food, or a happy moment",
              routine: "Normal everyday update or arrival notice",
              missing_family:
                "Missing relatives, feeling lonely, or hoping someone calls",
              health: "Mentioning feeling unwell, tired, or needing care",
            },
          },
        },
      }),
    });

    if (!res.ok) {
      return { signal: heuristic(), live: false };
    }

    const data = (await res.json()) as {
      answers?: { mood?: { choice?: MoodSignal } };
    };
    const choice = data.answers?.mood?.choice;
    if (
      choice === "celebration" ||
      choice === "routine" ||
      choice === "missing_family" ||
      choice === "health"
    ) {
      return { signal: choice, live: true };
    }
    return { signal: heuristic(), live: false };
  } catch {
    return { signal: heuristic(), live: false };
  }
}
