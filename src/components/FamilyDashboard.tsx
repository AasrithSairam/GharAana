"use client";

import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import type { GharAanaDB, MemberRole, SarvamLangCode } from "@/lib/types";
import { SUPPORTED_LANGUAGES, getLangMeta } from "@/lib/languages";
import { SeniorModeView } from "./SeniorModeView";
import { CheckInTab } from "./CheckInTab";
import { KathaVaultTab } from "./KathaVaultTab";
import { PuraniYaadeinTab } from "./PuraniYaadeinTab";
import { NfcPulseTab } from "./NfcPulseTab";
import {
  GharAanaSeal,
  PostcardIcon,
  AlbumBookIcon,
  LetterScanIcon,
  BrassTagIcon,
  MonogramStamp,
  HandUnderline,
} from "./VintageIcons";

interface FamilyResponse extends GharAanaDB {
  sarvamLive: boolean;
}

export function FamilyDashboard() {
  const searchParams = useSearchParams();
  const initialMemberToken = searchParams.get("member") ?? undefined;
  const initialTab = searchParams.get("tab");

  const [data, setData] = useState<FamilyResponse | null>(null);
  const [activeMemberId, setActiveMemberId] = useState<string>("aarav");
  const [seniorMode, setSeniorMode] = useState(false);
  const [tab, setTab] = useState<"checkin" | "katha" | "yaadein" | "nfc">(
    initialTab === "katha" ||
      initialTab === "yaadein" ||
      initialTab === "nfc"
      ? initialTab
      : "checkin"
  );
  const [copiedLink, setCopiedLink] = useState(false);
  const [showAddMember, setShowAddMember] = useState(false);
  const [newName, setNewName] = useState("");
  const [newRelation, setNewRelation] = useState("");
  const [newLang, setNewLang] = useState<SarvamLangCode>("hi-IN");
  const [newRole, setNewRole] = useState<MemberRole>("grandparent");

  const loadData = useCallback(async () => {
    const res = await fetch("/api/family", { cache: "no-store" });
    if (res.ok) {
      const json = (await res.json()) as FamilyResponse;
      setData(json);
      return json;
    }
    return null;
  }, []);

  useEffect(() => {
    void loadData().then((json) => {
      if (json && initialMemberToken) {
        const match = json.members.find(
          (m) =>
            m.magicToken === initialMemberToken || m.id === initialMemberToken
        );
        if (match) {
          setActiveMemberId(match.id);
          setSeniorMode(match.seniorModeDefault);
        }
      }
    });
  }, [loadData, initialMemberToken]);

  if (!data) {
    return (
      <div className="min-h-screen flex items-center justify-center font-display text-lg text-[var(--ink-muted)]">
        Opening the family ledger...
      </div>
    );
  }

  const activeMember =
    data.members.find((m) => m.id === activeMemberId) ?? data.members[0];

  function copyElderLink() {
    const dadi =
      data?.members.find((m) => m.role === "grandparent") ?? activeMember;
    const url = `${window.location.origin}/?member=${dadi.magicToken}`;
    void navigator.clipboard.writeText(url);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2200);
  }

  async function handleAddMember(e: React.FormEvent) {
    e.preventDefault();
    if (!newName.trim()) return;
    const res = await fetch("/api/family", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: newName.trim(),
        relation: newRelation.trim() || "Family",
        preferredLang: newLang,
        role: newRole,
      }),
    });
    if (res.ok) {
      const created = (await res.json()) as { member: { id: string } };
      setNewName("");
      setNewRelation("");
      setShowAddMember(false);
      await loadData();
      setActiveMemberId(created.member.id);
    }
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

  const navItems = [
    {
      id: "checkin" as const,
      label: "Aaj Ka Haal",
      short: "Haal",
      sub: "Daily voice notes",
      icon: PostcardIcon,
    },
    {
      id: "katha" as const,
      label: "Katha Vault",
      short: "Katha",
      sub: "Family story album",
      icon: AlbumBookIcon,
    },
    {
      id: "yaadein" as const,
      label: "Purani Yaadein",
      short: "Letters",
      sub: "Old letters & recipes",
      icon: LetterScanIcon,
    },
    {
      id: "nfc" as const,
      label: "NFC & Pulse",
      short: "Tags",
      sub: "Doorway & photo tags",
      icon: BrassTagIcon,
    },
  ];

  return (
    <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 pt-5 pb-24 lg:pb-10">
      {/* Editorial Almanac Masthead */}
      <header className="border-b-2 border-[var(--ink)] pb-4 mb-7 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="text-[var(--accent)] pt-0.5">
            <GharAanaSeal className="w-10 h-10 sm:w-11 sm:h-11" />
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[var(--ink-muted)]">
              {data.familyName} · Family Ledger
            </p>
            <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-[var(--ink)] leading-none mt-1">
              GharAana
            </h1>
            <HandUnderline className="w-32 sm:w-36 h-3 text-[var(--accent)] mt-1" />
          </div>
        </div>

        {/* Masthead Actions */}
        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Choose active family member"
            value={activeMember.id}
            onChange={(e) => {
              const next = data.members.find((m) => m.id === e.target.value);
              setActiveMemberId(e.target.value);
              if (next) setSeniorMode(next.seniorModeDefault);
            }}
            className="px-3 py-2 bg-[var(--paper-card)] border-[1.5px] border-[var(--ink)] text-sm font-semibold text-[var(--ink)]"
          >
            {data.members.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name} ({getLangMeta(m.preferredLang).nativeName})
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={copyElderLink}
            className="paper-press stamp-thump px-3.5 py-2 bg-[var(--paper-card)] hover:bg-[var(--brass-wash)] border-[1.5px] border-[var(--ink)] text-xs font-bold text-[var(--ink)] cursor-pointer"
          >
            {copiedLink ? "Link copied for Dadi" : "Send Dadi a link"}
          </button>

          <button
            type="button"
            onClick={() => setSeniorMode(true)}
            className="paper-press stamp-thump px-4 py-2 bg-[var(--ink)] text-[var(--paper-card)] border-[1.5px] border-[var(--ink)] text-xs font-bold cursor-pointer"
          >
            Senior Mode
          </button>
        </div>
      </header>

      {/* Asymmetric Two-Column Editorial Layout (Desktop) / Single Flow (Mobile) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Rail (Desktop) + Family Strip (Mobile) */}
        <aside className="lg:col-span-4 xl:col-span-3 space-y-6">
          {/* Desktop Index Navigation (hidden on phone — replaced by sticky bottom bar) */}
          <nav
            aria-label="Family sections"
            className="hidden lg:block border-y-2 border-[var(--ink)] divide-y divide-[var(--rule)]"
          >
            {navItems.map((item, idx) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={`w-full text-left px-3 py-3.5 flex items-center gap-3 transition-colors cursor-pointer ${
                    active
                      ? "bg-[var(--accent)] text-[var(--paper-card)]"
                      : "hover:bg-[var(--brass-wash)] text-[var(--ink)]"
                  }`}
                >
                  <span
                    className={`text-xs font-bold tabular-nums w-5 ${
                      active ? "text-[var(--paper-card)]" : "text-[var(--brass)]"
                    }`}
                  >
                    0{idx + 1}
                  </span>
                  <Icon className="w-4 h-4 shrink-0" />
                  <div className="min-w-0">
                    <p className="font-display font-bold text-base leading-tight">
                      {item.label}
                    </p>
                    <p
                      className={`text-xs ${
                        active
                          ? "text-[var(--paper)]/90"
                          : "text-[var(--ink-muted)]"
                      }`}
                    >
                      {item.sub}
                    </p>
                  </div>
                </button>
              );
            })}
          </nav>

          {/* Family Circle Ledger */}
          <section className="lg:-mr-2 bg-[var(--paper-deep)]/65 border-y border-[var(--ink)] sm:border p-4 space-y-3">
            <div className="flex items-center justify-between border-b border-[var(--rule)] pb-2">
              <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-[var(--ink-muted)]">
                At Home & Away
              </h2>
              <button
                type="button"
                onClick={() => setShowAddMember((v) => !v)}
                className="text-xs font-bold text-[var(--accent)] hover:underline cursor-pointer"
              >
                {showAddMember ? "Close" : "+ Add relative"}
              </button>
            </div>

            {showAddMember && (
              <form
                onSubmit={handleAddMember}
                className="bg-[var(--paper-card)] border border-[var(--ink)] p-3 space-y-2"
              >
                <input
                  type="text"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="Name (e.g. Nani)"
                  className="w-full px-2.5 py-1.5 bg-[var(--paper)] border border-[var(--rule)] text-xs"
                />
                <input
                  type="text"
                  value={newRelation}
                  onChange={(e) => setNewRelation(e.target.value)}
                  placeholder="Relation · City"
                  className="w-full px-2.5 py-1.5 bg-[var(--paper)] border border-[var(--rule)] text-xs"
                />
                <div className="grid grid-cols-2 gap-1.5">
                  <select
                    value={newLang}
                    onChange={(e) => setNewLang(e.target.value as SarvamLangCode)}
                    className="px-2 py-1.5 bg-[var(--paper)] border border-[var(--rule)] text-xs"
                  >
                    {SUPPORTED_LANGUAGES.map((l) => (
                      <option key={l.code} value={l.code}>
                        {l.name}
                      </option>
                    ))}
                  </select>
                  <select
                    value={newRole}
                    onChange={(e) => setNewRole(e.target.value as MemberRole)}
                    className="px-2 py-1.5 bg-[var(--paper)] border border-[var(--rule)] text-xs"
                  >
                    <option value="grandparent">Elder</option>
                    <option value="parent">Parent</option>
                    <option value="grandchild">Younger</option>
                  </select>
                </div>
                <button
                  type="submit"
                  className="w-full py-1.5 bg-[var(--ink)] text-[var(--paper-card)] text-xs font-bold cursor-pointer"
                >
                  Save to Circle
                </button>
              </form>
            )}

            <div className="grid grid-cols-2 lg:grid-cols-1 gap-2">
              {data.members.map((m) => {
                const isActive = m.id === activeMember.id;
                const cleanStatus = m.statusNote
                  ?.replace(/[\u{1F300}-\u{1FAFF}]/gu, "")
                  .trim();
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => {
                      setActiveMemberId(m.id);
                      setSeniorMode(m.seniorModeDefault);
                    }}
                    className={`paper-press w-full text-left p-2.5 border flex items-center gap-2.5 cursor-pointer ${
                      isActive
                        ? "bg-[var(--paper-card)] border-[var(--accent)]"
                        : "bg-[var(--paper)] border-[var(--rule)] hover:border-[var(--ink)]"
                    }`}
                  >
                    <MonogramStamp name={m.name} active={isActive} size="sm" />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-baseline justify-between gap-1">
                        <p className="font-bold text-xs sm:text-sm text-[var(--ink)] truncate">
                          {m.name}
                        </p>
                        <span className="text-[10px] text-[var(--brass)] font-semibold shrink-0 hidden sm:inline">
                          {getLangMeta(m.preferredLang).nativeName}
                        </span>
                      </div>
                      <p className="text-[11px] text-[var(--ink-muted)] truncate">
                        {cleanStatus || m.relation}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        </aside>

        {/* Main Content Canvas */}
        <main className="lg:col-span-8 xl:col-span-9 min-w-0">
          {tab === "checkin" && (
            <CheckInTab
              key="checkin"
              db={data}
              activeMember={activeMember}
              onRefresh={async () => {
                await loadData();
              }}
            />
          )}
          {tab === "katha" && (
            <KathaVaultTab
              key="katha"
              db={data}
              activeMember={activeMember}
              onRefresh={async () => {
                await loadData();
              }}
            />
          )}
          {tab === "yaadein" && (
            <PuraniYaadeinTab
              key="yaadein"
              db={data}
              activeMember={activeMember}
              onRefresh={async () => {
                await loadData();
              }}
            />
          )}
          {tab === "nfc" && (
            <NfcPulseTab
              key="nfc"
              db={data}
              activeMember={activeMember}
              onRefresh={async () => {
                await loadData();
              }}
            />
          )}
        </main>
      </div>

      {/* Plain Human Footer Credit */}
      <footer className="mt-14 pt-5 border-t border-[var(--rule)] flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[var(--ink-faint)]">
        <span>
          GharAana — made for families who speak more than one language at the
          same table.
        </span>
        <span>
          {data.sarvamLive
            ? "Voice, translation, mood sense and letter reading by Sarvam."
            : "Running in local preview mode (add your Sarvam key in .env to go live)."}
        </span>
      </footer>

      {/* Mobile Sticky Bottom Thumb-Bar */}
      <nav
        aria-label="Mobile navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-[var(--paper-card)] border-t-2 border-[var(--ink)] grid grid-cols-4"
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`py-2.5 px-1 flex flex-col items-center justify-center gap-1 text-[11px] font-bold cursor-pointer ${
                active
                  ? "bg-[var(--accent)] text-[var(--paper-card)]"
                  : "text-[var(--ink)]"
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{item.short}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
