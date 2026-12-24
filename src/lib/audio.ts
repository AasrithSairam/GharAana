import type { SarvamLangCode } from "./types";

let currentAudio: HTMLAudioElement | null = null;

export function stopSpeaking() {
  if (currentAudio) {
    currentAudio.pause();
    currentAudio = null;
  }
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }
}

/**
 * Plays speech via Sarvam Bulbul v4 Flash (/api/sarvam/tts),
 * falling back to browser speechSynthesis only in Demo Mode (no API key).
 */
export async function speakWithSarvam(
  text: string,
  languageCode: SarvamLangCode,
  onEnd?: () => void
): Promise<{ live: boolean }> {
  stopSpeaking();

  const res = await fetch("/api/sarvam/tts", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text, languageCode }),
  });

  if (res.ok) {
    const data = (await res.json()) as {
      audioBase64: string | null;
      live: boolean;
    };
    if (data.audioBase64) {
      const audio = new Audio(`data:audio/wav;base64,${data.audioBase64}`);
      currentAudio = audio;
      audio.onended = () => {
        currentAudio = null;
        onEnd?.();
      };
      await audio.play();
      return { live: true };
    }
  }

  // Demo fallback when SARVAM_API_KEY is not configured
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = languageCode;
    utter.rate = 0.95;
    utter.onend = () => onEnd?.();
    window.speechSynthesis.speak(utter);
  } else {
    onEnd?.();
  }
  return { live: false };
}
