"use client";

import Link from "next/link";
import type { FamilyMember, GharAanaDB } from "@/lib/types";
import { getLangMeta } from "@/lib/languages";
import { GharAanaSeal, HandArrow, ToranGarland } from "./VintageIcons";

interface PageShellProps {
  db: GharAanaDB;
  activeMember: FamilyMember;
  onSelectMember: (id: string) => void;
  onOpenSenior: () => void;
  backHref?: string;
  pageTitle?: string;
  children: React.ReactNode;
}

export function PageShell({
  db,
  activeMember,
  onSelectMember,
  onOpenSenior,
  backHref,
  pageTitle,
  children,
}: PageShellProps) {
  return (
    <div className="max-w-4xl mx-auto px-5 sm:px-8 py-6 sm:py-9 min-h-screen flex flex-col">
      {/* Minimal Masthead */}
      <header className="border-b-2 border-[var(--ink)] pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          {backHref ? (
            <Link
              href={backHref}
              className="paper-press px-3 py-2 border-[1.5px] border-[var(--ink)] bg-[var(--paper-card)] text-xs font-bold inline-flex items-center gap-1.5"
            >
              <span className="rotate-180 inline-flex">
                <HandArrow className="w-3.5 h-3.5" />
              </span>
              <span>Home</span>
            </Link>
          ) : (
            <GharAanaSeal className="w-9 h-9 text-[var(--accent)] shrink-0" />
          )}

          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[var(--ink-muted)]">
              {db.familyName}
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[var(--ink)] leading-tight">
              {pageTitle || "GharAana"}
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <select
            aria-label="Choose active family member"
            value={activeMember.id}
            onChange={(e) => onSelectMember(e.target.value)}
            className="px-3 py-2 bg-[var(--paper-card)] border-[1.5px] border-[var(--ink)] text-sm font-semibold text-[var(--ink)]"
          >
            {db.members.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name} ({getLangMeta(m.preferredLang).nativeName})
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={onOpenSenior}
            className="paper-press stamp-thump px-3.5 py-2 bg-[var(--ink)] text-[var(--paper-card)] border-[1.5px] border-[var(--ink)] text-xs font-bold cursor-pointer"
          >
            Senior Mode
          </button>
        </div>
      </header>

      <ToranGarland />

      <main className="flex-1">{children}</main>
    </div>
  );
}
