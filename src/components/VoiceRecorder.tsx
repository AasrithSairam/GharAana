"use client";

import { useRef, useState } from "react";
import { Mic, Square, Loader2 } from "lucide-react";

interface VoiceRecorderProps {
  label: string;
  listeningLabel?: string;
  stopLabel?: string;
  large?: boolean;
  disabled?: boolean;
  onRecorded: (audioBlob: Blob) => Promise<void>;
}

export function VoiceRecorder({
  label,
  listeningLabel = "Listening... speak now",
  stopLabel = "Stop & Send",
  large = false,
  disabled = false,
  onRecorded,
}: VoiceRecorderProps) {
  const [recording, setRecording] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);

  async function start() {
    setError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunksRef.current, { type: "audio/webm" });
        setProcessing(true);
        try {
          await onRecorded(blob);
        } catch (err) {
          setError(err instanceof Error ? err.message : "Failed to send voice");
        } finally {
          setProcessing(false);
        }
      };

      recorderRef.current = recorder;
      recorder.start();
      setRecording(true);
    } catch {
      setError("Microphone access denied. You can also type below.");
    }
  }

  function stop() {
    if (recorderRef.current && recording) {
      recorderRef.current.stop();
      setRecording(false);
    }
  }

  if (large) {
    return (
      <div className="flex flex-col items-center gap-3 w-full">
        <button
          type="button"
          disabled={disabled || processing}
          onClick={recording ? stop : start}
          className={`w-full py-6 px-6 rounded-3xl font-bold text-2xl shadow-lg transition-all flex items-center justify-center gap-4 cursor-pointer ${
            recording
              ? "bg-red-600 hover:bg-red-700 text-white animate-pulse"
              : "bg-[#D95D39] hover:bg-[#C14926] text-white"
          } disabled:opacity-60`}
        >
          {processing ? (
            <Loader2 className="w-8 h-8 animate-spin" />
          ) : recording ? (
            <Square className="w-8 h-8 fill-current" />
          ) : (
            <Mic className="w-8 h-8" />
          )}
          <span>
            {processing
              ? "Saaras v4 Processing..."
              : recording
                ? stopLabel
                : label}
          </span>
        </button>
        {recording && (
          <p className="text-lg font-medium text-[#D95D39]">{listeningLabel}</p>
        )}
        {error && <p className="text-sm text-red-600">{error}</p>}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-1">
      <button
        type="button"
        disabled={disabled || processing}
        onClick={recording ? stop : start}
        className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl font-semibold text-sm transition-all cursor-pointer ${
          recording
            ? "bg-red-600 hover:bg-red-700 text-white animate-pulse"
            : "bg-[#D95D39] hover:bg-[#C14926] text-white shadow-sm"
        } disabled:opacity-60`}
      >
        {processing ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : recording ? (
          <Square className="w-4 h-4 fill-current" />
        ) : (
          <Mic className="w-4 h-4" />
        )}
        <span>
          {processing ? "Transcribing..." : recording ? stopLabel : label}
        </span>
      </button>
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}
