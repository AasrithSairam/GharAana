"use client";

import { useState } from "react";
import { FileText, Upload, Volume2, Loader2, Sparkles } from "lucide-react";
import type { FamilyMember, GharAanaDB, SarvamLangCode } from "@/lib/types";
import { SUPPORTED_LANGUAGES, getLangMeta } from "@/lib/languages";
import { speakWithSarvam } from "@/lib/audio";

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
    <div className="space-y-6">
      {/* Upload Handwritten Letter / Recipe */}
      <form
        onSubmit={handleUpload}
        className="bg-white rounded-3xl p-6 border border-[#EFE0D0] shadow-sm space-y-4"
      >
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#B34728] bg-[#FFF3E6] px-3 py-1 rounded-full">
            <Sparkles className="w-3.5 h-3.5" /> Purani Yaadein · Letter & Recipe Scanner
          </span>
          <p className="text-xs text-[#7D6B5D] mt-1">
            Powered by sarvam-vision-v1 (Doc AI) · sarvam-translate:v1 · bulbul:v4-flash
          </p>
        </div>

        <div className="grid sm:grid-cols-3 gap-3">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Title (e.g. Dadi's 1984 Letter)"
            className="px-3.5 py-2.5 rounded-xl border border-[#E7C9AA] text-sm"
          />
          <select
            value={kind}
            onChange={(e) =>
              setKind(e.target.value as "letter" | "recipe" | "invite")
            }
            className="px-3.5 py-2.5 rounded-xl border border-[#E7C9AA] text-sm bg-white"
          >
            <option value="letter">Handwritten Letter</option>
            <option value="recipe">Family Recipe Card</option>
            <option value="invite">Old Wedding Invite</option>
          </select>
          <select
            value={sourceLang}
            onChange={(e) => setSourceLang(e.target.value as SarvamLangCode)}
            className="px-3.5 py-2.5 rounded-xl border border-[#E7C9AA] text-sm bg-white"
          >
            {SUPPORTED_LANGUAGES.map((l) => (
              <option key={l.code} value={l.code}>
                Script: {l.name}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
          <label className="flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-2xl border-2 border-dashed border-[#E7C9AA] bg-[#FAF5EF] hover:bg-[#FFF3E6] cursor-pointer text-sm font-medium text-[#6B4E37]">
            <Upload className="w-4 h-4 text-[#D95D39]" />
            <span>
              {file
                ? file.name
                : "Upload photo or PDF of an old letter / recipe"}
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
            className="px-5 py-3 rounded-2xl bg-[#D95D39] hover:bg-[#C14926] text-white font-bold text-sm inline-flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
          >
            {uploading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Scanning with Sarvam Vision...</span>
              </>
            ) : (
              <span>Extract & Read Aloud</span>
            )}
          </button>
        </div>
      </form>

      {/* Digitized Artifacts */}
      <div className="space-y-4">
        {db.artifacts.map((art) => {
          const localized =
            art.translations[activeMember.preferredLang] || art.extractedText;
          return (
            <div
              key={art.id}
              className="bg-white rounded-3xl p-6 border border-[#EFE0D0] shadow-sm space-y-3"
            >
              <div className="flex items-start justify-between gap-3 flex-wrap">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-[#B34728]">
                    {art.kind}
                  </span>
                  <h3 className="font-display text-xl font-bold text-[#2B2118] flex items-center gap-2">
                    <FileText className="w-5 h-5 text-[#D95D39]" />
                    {art.title}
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
                  className="px-3.5 py-2 rounded-xl bg-[#2B2118] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Volume2 className="w-4 h-4" />
                  <span>
                    {speakingId === art.id
                      ? "Reading..."
                      : `Read Aloud (${getLangMeta(activeMember.preferredLang).name})`}
                  </span>
                </button>
              </div>
              <p className="text-base leading-relaxed text-[#2B2118] bg-[#FAF5EF] p-4 rounded-2xl border border-[#F2E6D8]">
                {localized}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
