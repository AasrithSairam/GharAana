"use client";

import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  MessageCircleHeart,
  BookOpen,
  FileText,
  Nfc,
  Sparkles,
  Link2,
  Check,
  Accessibility,
} from "lucide-react";
import type { GharAanaDB } from "@/lib/types";
import { getLangMeta } from "@/lib/languages";
import { SeniorModeView } from "./SeniorModeView";
import { CheckInTab } from "./CheckInTab";
import { KathaVaultTab } from "./KathaVaultTab";
import { PuraniYaadeinTab } from "./PuraniYaadeinTab";
import { NfcPulseTab } from "./NfcPulseTab";

interface FamilyResponse extends GharAanaDB {
  sarvamLive: boolean;
}

export function FamilyDashboard() {
  const searchParams = useSearchParams();
  const initialMemberToken = searchParams.get("member") ?? undefined;
  const [data, setData] = useState<FamilyResponse | null>(null);
  const [activeMemberId, setActiveMemberId] = useState<string>("aarav");
  const [seniorMode, setSeniorMode] = useState(false);
  const [tab, setTab] = useState<"checkin" | "katha" | "yaadein" | "nfc">(
    "checkin"
  );
  const [copiedMagic, setCopiedMagic] = useState(false);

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
          (m) => m.magicToken === initialMemberToken || m.id === initialMemberToken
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
      <div className="min-h-screen flex items-center justify-center text-[#8C7A6B]">
        Loading GharAana...
      </div>
    );
  }

  const activeMember =
    data.members.find((m) => m.id === activeMemberId) ?? data.members[0];

  function copyMagicLink() {
    const url = `${window.location.origin}/?member=${activeMember.magicToken}`;
    void navigator.clipboard.writeText(url);
    setCopiedMagic(true);
    setTimeout(() => setCopiedMagic(false), 2000);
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

  const tabs = [
    { id: "checkin" as const, label: "Aaj Ka Haal", icon: MessageCircleHeart },
    { id: "katha" as const, label: "Katha Vault", icon: BookOpen },
    { id: "yaadein" as const, label: "Purani Yaadein", icon: FileText },
    { id: "nfc" as const, label: "NFC & Pulse", icon: Nfc },
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 py-6 space-y-6">
      {/* Top Navbar */}
      <header className="bg-white rounded-3xl p-5 border border-[#EFE0D0] shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-[#D95D39] text-white flex items-center justify-center text-2xl shadow-sm">
            🏡
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-display text-2xl font-bold text-[#2B2118]">
                GharAana
              </h1>
              <span
                className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                  data.sarvamLive
                    ? "bg-emerald-100 text-emerald-800"
                    : "bg-amber-100 text-amber-800"
                }`}
              >
                {data.sarvamLive ? "● Sarvam AI Live" : "● Demo Mode (Add API Key)"}
              </span>
            </div>
            <p className="text-xs text-[#7D6B5D]">{data.familyName}</p>
          </div>
        </div>

        {/* Member Switcher & Senior Mode */}
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={activeMember.id}
            onChange={(e) => {
              const next = data.members.find((m) => m.id === e.target.value);
              setActiveMemberId(e.target.value);
              if (next) setSeniorMode(next.seniorModeDefault);
            }}
            className="px-3 py-2 rounded-xl bg-[#FAF5EF] border border-[#E7C9AA] text-sm font-semibold text-[#2B2118]"
          >
            {data.members.map((m) => (
              <option key={m.id} value={m.id}>
                {m.avatarEmoji} {m.name} ({getLangMeta(m.preferredLang).name})
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={copyMagicLink}
            className="px-3 py-2 rounded-xl bg-[#FAF5EF] hover:bg-[#FFF3E6] border border-[#E7C9AA] text-xs font-bold text-[#6B4E37] inline-flex items-center gap-1.5 cursor-pointer"
          >
            {copiedMagic ? (
              <Check className="w-3.5 h-3.5 text-emerald-600" />
            ) : (
              <Link2 className="w-3.5 h-3.5" />
            )}
            <span>{copiedMagic ? "Copied!" : "Magic Link"}</span>
          </button>

          <button
            type="button"
            onClick={() => setSeniorMode(true)}
            className="px-3.5 py-2 rounded-xl bg-[#2B2118] hover:bg-[#3F3124] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Accessibility className="w-3.5 h-3.5" />
            <span>Senior Mode</span>
          </button>
        </div>
      </header>

      {/* Family Presence Strip */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {data.members.map((m) => {
          const isActive = m.id === activeMember.id;
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => {
                setActiveMemberId(m.id);
                setSeniorMode(m.seniorModeDefault);
              }}
              className={`text-left p-3.5 rounded-2xl border transition-all cursor-pointer ${
                isActive
                  ? "bg-[#FFF3E6] border-[#D95D39] shadow-sm"
                  : "bg-white border-[#EFE0D0] hover:border-[#E7C9AA]"
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-2xl">{m.avatarEmoji}</span>
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-white border border-[#EFE0D0] text-[#7D6B5D]">
                  {getLangMeta(m.preferredLang).nativeName}
                </span>
              </div>
              <p className="font-bold text-sm text-[#2B2118]">{m.name}</p>
              <p className="text-xs text-[#7D6B5D] truncate">
                {m.statusNote || m.relation}
              </p>
            </button>
          );
        })}
      </div>

      {/* Navigation Tabs */}
      <nav className="flex gap-2 overflow-x-auto pb-1">
        {tabs.map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`px-4 py-2.5 rounded-2xl text-sm font-bold inline-flex items-center gap-2 shrink-0 transition-all cursor-pointer ${
                active
                  ? "bg-[#D95D39] text-white shadow-sm"
                  : "bg-white text-[#6B5B4D] border border-[#EFE0D0] hover:bg-[#FFF3E6]"
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Active Module */}
      <main>
        {tab === "checkin" && (
          <CheckInTab
            db={data}
            activeMember={activeMember}
            onRefresh={async () => {
              await loadData();
            }}
          />
        )}
        {tab === "katha" && (
          <KathaVaultTab
            db={data}
            activeMember={activeMember}
            onRefresh={async () => {
              await loadData();
            }}
          />
        )}
        {tab === "yaadein" && (
          <PuraniYaadeinTab
            db={data}
            activeMember={activeMember}
            onRefresh={async () => {
              await loadData();
            }}
          />
        )}
        {tab === "nfc" && (
          <NfcPulseTab
            db={data}
            activeMember={activeMember}
            onRefresh={async () => {
              await loadData();
            }}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="text-center text-xs text-[#8C7A6B] pt-4 pb-8 flex items-center justify-center gap-1.5">
        <Sparkles className="w-3.5 h-3.5 text-[#D95D39]" />
        <span>
          Built for Sarvam Year-End Hackathon · Call Family More · Powered by Saaras v4, Bulbul v4 Flash, Mayura, Sarvam-105B & Sarvam Vision
        </span>
      </footer>
    </div>
  );
}
