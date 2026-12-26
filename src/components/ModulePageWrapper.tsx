"use client";

import { Suspense } from "react";
import { useFamilyState } from "@/lib/useFamilyState";
import { PageShell } from "./PageShell";
import { SeniorModeView } from "./SeniorModeView";
import { CheckInTab } from "./CheckInTab";
import { KathaVaultTab } from "./KathaVaultTab";
import { PuraniYaadeinTab } from "./PuraniYaadeinTab";
import { NfcPulseTab } from "./NfcPulseTab";

type ModuleKind = "checkin" | "katha" | "yaadein" | "nfc";

const TITLES: Record<ModuleKind, string> = {
  checkin: "Aaj Ka Haal",
  katha: "Katha Vault",
  yaadein: "Purani Yaadein",
  nfc: "NFC & Pulse",
};

function ModuleInner({ kind }: { kind: ModuleKind }) {
  const {
    data,
    activeMember,
    seniorMode,
    setSeniorMode,
    selectMember,
    loadData,
  } = useFamilyState();

  if (!data || !activeMember) {
    return (
      <div className="min-h-screen flex items-center justify-center font-display text-lg text-[var(--ink-muted)]">
        Opening {TITLES[kind]}...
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

  return (
    <PageShell
      db={data}
      activeMember={activeMember}
      onSelectMember={(id) => selectMember(id, true)}
      onOpenSenior={() => setSeniorMode(true)}
      backHref="/"
      pageTitle={TITLES[kind]}
    >
      {kind === "checkin" && (
        <CheckInTab
          db={data}
          activeMember={activeMember}
          onRefresh={async () => {
            await loadData();
          }}
        />
      )}
      {kind === "katha" && (
        <KathaVaultTab
          db={data}
          activeMember={activeMember}
          onRefresh={async () => {
            await loadData();
          }}
        />
      )}
      {kind === "yaadein" && (
        <PuraniYaadeinTab
          db={data}
          activeMember={activeMember}
          onRefresh={async () => {
            await loadData();
          }}
        />
      )}
      {kind === "nfc" && (
        <NfcPulseTab
          db={data}
          activeMember={activeMember}
          onRefresh={async () => {
            await loadData();
          }}
        />
      )}
    </PageShell>
  );
}

export function ModulePage({ kind }: { kind: ModuleKind }) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center font-display text-lg text-[var(--ink-muted)]">
          Opening {TITLES[kind]}...
        </div>
      }
    >
      <ModuleInner kind={kind} />
    </Suspense>
  );
}
