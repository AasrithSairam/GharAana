"use client";

import { useState } from "react";
import Link from "next/link";
import { useFamilyState } from "@/lib/useFamilyState";
import { PageShell } from "./PageShell";
import { SeniorModeView } from "./SeniorModeView";
import {
  PostcardIcon,
  AlbumBookIcon,
  LetterScanIcon,
  BrassTagIcon,
  HandArrow,
  HandUnderline,
} from "./VintageIcons";

export function FamilyHome() {
  const {
    data,
    activeMember,
    seniorMode,
    setSeniorMode,
    selectMember,
    loadData,
  } = useFamilyState();
  const [copiedLink, setCopiedLink] = useState(false);

  if (!data || !activeMember) {
    return (
      <div className="min-h-screen flex items-center justify-center font-display text-lg text-[var(--ink-muted)]">
        Opening GharAana...
      </div>
    );
  }

  if (seniorMode) {
    return (
      <SeniorModeView
        db={data}
        member={activeMember}
        onRefresh={async () => {
          await loadData();
        }}
        onExitSeniorMode={() => setSeniorMode(false)}
      />
    );
  }

  const modules = [
    {
      num: "01",
      href: "/aaj-ka-haal",
      title: "Aaj Ka Haal",
      desc: "Record or read today's family voice check-ins in your own language.",
      count: `${data.checkins.length} notes today`,
      icon: PostcardIcon,
      accentBorder: "border-l-4 border-l-[var(--accent)]",
    },
    {
      num: "02",
      href: "/katha-vault",
      title: "Katha Vault",
      desc: "Sit down for a guided memory chat and save stories to the family album.",
      count: `${data.stories.length} stories saved`,
      icon: AlbumBookIcon,
      accentBorder: "border-l-4 border-l-[var(--brass)]",
    },
    {
      num: "03",
      href: "/purani-yaadein",
      title: "Purani Yaadein",
      desc: "Snap old handwritten letters or recipes and hear them read aloud.",
      count: `${data.artifacts.length} papers`,
      icon: LetterScanIcon,
      accentBorder: "border-l-4 border-l-[var(--ink)]",
    },
    {
      num: "04",
      href: "/nfc-pulse",
      title: "NFC & Pulse",
      desc: "Doorway arrival stickers, talking photo frames, and quiet home updates.",
      count: `${data.pulses.length} recent taps`,
      icon: BrassTagIcon,
      accentBorder: "border-l-4 border-l-[var(--leaf)]",
    },
  ];

  function copyElderLink() {
    const dadi =
      data?.members.find((m) => m.role === "grandparent") ?? activeMember!;
    const url = `${window.location.origin}/?member=${dadi.magicToken}`;
    void navigator.clipboard.writeText(url);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2200);
  }

  return (
    <PageShell
      db={data}
      activeMember={activeMember}
      onSelectMember={(id) => selectMember(id, true)}
      onOpenSenior={() => setSeniorMode(true)}
    >
      <div className="page-enter space-y-10">
        {/* Simple Greeting */}
        <div className="max-w-[44ch]">
          <p className="font-display text-3xl sm:text-4xl font-bold text-[var(--ink)] leading-[1.15]">
            Namaste, {activeMember.name}.
          </p>
          <HandUnderline className="w-36 h-3 text-[var(--accent)] mt-1.5" />
          <p className="text-base text-[var(--ink-muted)] mt-3">
            Pick a room below to talk, listen, or leave a note for home.
          </p>
        </div>

        {/* 4 Big Tactile Module Buttons */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {modules.map((mod) => {
            const Icon = mod.icon;
            return (
              <Link
                key={mod.href}
                href={mod.href}
                className={`paper-press stamp-thump group bg-[var(--paper-card)] border-2 border-[var(--ink)] ${mod.accentBorder} p-7 flex flex-col justify-between min-h-[190px]`}
              >
                <div className="flex items-start justify-between gap-3">
                  <span className="text-xs font-bold tracking-[0.2em] text-[var(--brass)] tabular-nums">
                    {mod.num}
                  </span>
                  <Icon className="w-6 h-6 text-[var(--accent)]" />
                </div>

                <div className="space-y-2 my-4">
                  <h2 className="font-display text-2xl sm:text-3xl font-bold text-[var(--ink)]">
                    {mod.title}
                  </h2>
                  <p className="text-sm text-[var(--ink-muted)] leading-relaxed">
                    {mod.desc}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-[var(--rule)] text-xs font-bold">
                  <span className="text-[var(--ink-faint)] tabular-nums">
                    {mod.count}
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-[var(--accent)] group-hover:translate-x-1 transition-transform">
                    <span>Open</span>
                    <HandArrow className="w-4 h-4" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>

        {/* Quiet Footer Action */}
        <div className="pt-4 border-t border-[var(--rule)] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-[var(--ink-muted)]">
          <span>
            Want to invite a grandparent with zero login?
          </span>
          <button
            type="button"
            onClick={copyElderLink}
            className="paper-press px-3.5 py-2 bg-[var(--paper-card)] border border-[var(--ink)] font-bold text-[var(--ink)] cursor-pointer"
          >
            {copiedLink ? "Link copied for Dadi" : "Copy link for Dadi"}
          </button>
        </div>
      </div>
    </PageShell>
  );
}
