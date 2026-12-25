"use client";

import { useRef, useState } from "react";
import { MicStrokeIcon, StopStrokeIcon, InkWaveform } from "./VintageIcons";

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
  listeningLabel = "Listening... speak whenever you are ready",
  stopLabel = "Finish & Send",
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
          setError(
            err instanceof Error ? err.message : "Could not send your voice note."
          );
        } finally {
          setProcessing(false);
        }
      };

      recorderRef.current = recorder;
      recorder.start();
      setRecording(true);
    } catch {
      setError("Microphone is blocked — you can type your note below instead.");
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
      <div className="flex flex-col items-stretch gap-3 w-full">
        <button
          type="button"
          disabled={disabled || processing}
          onClick={recording ? stop : start}
          className={`paper-press w-full min-h-[68px] py-5 px-6 border-2 font-display font-bold text-2xl flex items-center justify-center gap-4 cursor-pointer ${
            recording
              ? "bg-[var(--ink)] text-[var(--paper-card)] border-[var(--ink)]"
              : "bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--paper-card)] border-[var(--ink)]"
          } disabled:opacity-60`}
          style={{ borderRadius: "3px" }}
        >
          {recording ? (
            <>
              <StopStrokeIcon className="w-7 h-7" />
              <InkWaveform active />
            </>
          ) : (
            <MicStrokeIcon className="w-7 h-7" />
          )}
          <span>
            {processing
              ? "Writing down your words..."
              : recording
                ? stopLabel
                : label}
          </span>
        </button>
        {recording && (
          <p className="text-lg font-semibold text-[var(--accent)] text-center">
            {listeningLabel}
          </p>
        )}
        {error && (
          <p className="text-base text-[var(--accent)] text-center">{error}</p>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-1">
      <button
        type="button"
        disabled={disabled || processing}
        onClick={recording ? stop : start}
        className={`paper-press inline-flex items-center gap-2.5 px-4 py-2.5 border-[1.5px] font-semibold text-sm cursor-pointer ${
          recording
            ? "bg-[var(--ink)] text-[var(--paper-card)] border-[var(--ink)]"
            : "bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--paper-card)] border-[var(--ink)]"
        } disabled:opacity-60`}
        style={{ borderRadius: "2px" }}
      >
        {recording ? (
          <>
            <StopStrokeIcon className="w-4 h-4" />
            <InkWaveform active />
          </>
        ) : (
          <MicStrokeIcon className="w-4 h-4" />
        )}
        <span>
          {processing
            ? "Listening..."
            : recording
              ? stopLabel
              : label}
        </span>
      </button>
      {error && <p className="text-xs text-[var(--accent)]">{error}</p>}
    </div>
  );
}
