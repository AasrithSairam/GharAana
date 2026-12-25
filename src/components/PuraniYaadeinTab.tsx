"use client";

import { useState } from "react";
import type { FamilyMember, GharAanaDB, SarvamLangCode } from "@/lib/types";
import { SUPPORTED_LANGUAGES, getLangMeta } from "@/lib/languages";
import { speakWithSarvam } from "@/lib/audio";
import {
  LetterScanIcon,
  HornSpeakIcon,
  HandUnderline,
  InkWaveform,
} from "./VintageIcons";

interface PuraniYaadeinTabProps {
  db: GharAanaDB;
  activeMember: FamilyMember;
  onRefresh: () => Promise<void>;
}

export function PuraniYaadeinTab({
  db,
  activeMember,
  onRefresh,
}: PuraniYaadeinTabProps) {
  const [title, setTitle] = useState("");
  const [kind, setKind] = useState<"letter" | "recipe" | "invite">("letter");
  const [sourceLang, setSourceLang] = useState<SarvamLangCode>("hi-IN");
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [speakingId, setSpeakingId] = useState<string | null>(null);

  async function handleUpload(e: React.FormEvent) {
    e.preventDefault();
    if (!file) return;
    setUploading(true);
    try {
      const form = new FormData();
      form.append("file", file);
      form.append("filename", file.name);
      form.append("uploaderId", activeMember.id);
      form.append("title", title || file.name);
      form.append("kind", kind);
      form.append("language", sourceLang);

      const res = await fetch("/api/sarvam/vision", {
        method: "POST",
        body: form,
      });
      if (res.ok) {
        setTitle("");
        setFile(null);
        await onRefresh();
      }
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="page-enter space-y-8">
      {/* Letter & Recipe Archive Desk */}
      <form
        onSubmit={handleUpload}
        className="bg-[var(--paper-card)] border-2 border-[var(--ink)] p-6 space-y-5"
      >
        <div className="border-b border-[var(--rule)] pb-3">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[var(--accent)]">
            Purani Yaadein · Old Letters & Recipes
          </p>
          <HandUnderline className="w-28 h-2.5 text-[var(--brass)] mt-0.5" />
          <p className="text-sm text-[var(--ink-muted)] mt-2 max-w-[60ch]">
            Snap a photo of a handwritten letter, wedding card, or Nani&apos;s
            recipe. We will read it out loud in your language.
          </p>
        </div>

        <div className="grid sm:grid-cols-3 gap-3">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Title (e.g. Dadi's 1984 Letter)"
            className="px-3.5 py-2.5 bg-[var(--paper)] border border-[var(--ink)] text-sm"
          />
          <select
            value={kind}
            onChange={(e) =>
              setKind(e.target.value as "letter" | "recipe" | "invite")
            }
            className="px-3.5 py-2.5 bg-[var(--paper)] border border-[var(--ink)] text-sm"
          >
            <option value="letter">Handwritten Letter</option>
            <option value="recipe">Family Recipe Card</option>
            <option value="invite">Old Wedding Invite</option>
          </select>
          <select
            value={sourceLang}
            onChange={(e) => setSourceLang(e.target.value as SarvamLangCode)}
            className="px-3.5 py-2.5 bg-[var(--paper)] border border-[var(--ink)] text-sm"
          >
            {SUPPORTED_LANGUAGES.map((l) => (
              <option key={l.code} value={l.code}>
                Written in: {l.name}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
          <label className="flex-1 flex items-center justify-center gap-2.5 px-4 py-3 border-[1.5px] border-dashed border-[var(--brass)] bg-[var(--paper)] hover:bg-[var(--brass-wash)] cursor-pointer text-sm font-semibold text-[var(--ink)]">
            <LetterScanIcon className="w-4 h-4 text-[var(--accent)]" />
            <span>
              {file
                ? file.name
                : "Choose a photo or PDF of an old letter or recipe"}
            </span>
            <input
              type="file"
              accept="image/*,.pdf"
              className="hidden"
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            />
          </label>
          <button
            type="submit"
            disabled={!file || uploading}
            className="paper-press px-5 py-3 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--paper-card)] border border-[var(--ink)] font-bold text-sm disabled:opacity-45 cursor-pointer"
          >
            {uploading ? "Reading the page..." : "Read & Keep"}
          </button>
        </div>
      </form>

      {/* Digitized Family Papers */}
      <div className="space-y-5">
        {db.artifacts.map((art) => {
          const localized =
            art.translations[activeMember.preferredLang] || art.extractedText;
          return (
            <article
              key={art.id}
              className="bg-[var(--paper-card)] border border-[var(--ink)] border-l-4 border-l-[var(--brass)] p-6 space-y-4"
            >
              <div className="flex items-start justify-between gap-3 flex-wrap border-b border-[var(--rule)] pb-3">
                <div>
                  <p className="text-xs font-bold uppercase tracking-widest text-[var(--accent)]">
                    {art.kind}
                  </p>
                  <h3 className="font-display text-xl font-bold text-[var(--ink)] flex items-center gap-2 mt-0.5">
                    <LetterScanIcon className="w-4 h-4 text-[var(--brass)]" />
                    <span>{art.title}</span>
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setSpeakingId(art.id);
                    void speakWithSarvam(
                      localized,
                      activeMember.preferredLang,
                      () => setSpeakingId(null)
                    );
                  }}
                  className="paper-press stamp-thump px-3.5 py-2 bg-[var(--ink)] text-[var(--paper-card)] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  {speakingId === art.id ? (
                    <InkWaveform active />
                  ) : (
                    <HornSpeakIcon className="w-3.5 h-3.5" />
                  )}
                  <span>
                    {speakingId === art.id
                      ? "Reading aloud..."
                      : `Read Aloud (${getLangMeta(activeMember.preferredLang).name})`}
                  </span>
                </button>
              </div>
              <p className="ruled-paper text-base text-[var(--ink)] max-w-[65ch] pb-1">
                {localized}
              </p>
            </article>
          );
        })}
      </div>
    </div>
  );
}
