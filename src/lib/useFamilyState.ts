"use client";

import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import type { GharAanaDB } from "./types";

export interface FamilyResponse extends GharAanaDB {
  sarvamLive: boolean;
}

export function useFamilyState() {
  const searchParams = useSearchParams();
  const memberParam = searchParams.get("member");

  const [data, setData] = useState<FamilyResponse | null>(null);
  const [activeMemberId, setActiveMemberId] = useState<string>("aarav");
  const [seniorMode, setSeniorMode] = useState(false);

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
    const saved =
      typeof window !== "undefined"
        ? window.sessionStorage.getItem("gharaana_member")
        : null;

    void loadData().then((json) => {
      if (!json) return;
      const token = memberParam || saved;
      if (token) {
        const match = json.members.find(
          (m) => m.magicToken === token || m.id === token
        );
        if (match) {
          setActiveMemberId(match.id);
          if (memberParam) {
            setSeniorMode(match.seniorModeDefault);
          }
        }
      }
    });
  }, [loadData, memberParam]);

  const selectMember = useCallback(
    (id: string, openSeniorIfDefault = false) => {
      setActiveMemberId(id);
      if (typeof window !== "undefined") {
        window.sessionStorage.setItem("gharaana_member", id);
      }
      if (openSeniorIfDefault && data) {
        const m = data.members.find((x) => x.id === id);
        if (m) setSeniorMode(m.seniorModeDefault);
      }
    },
    [data]
  );

  const activeMember =
    data?.members.find((m) => m.id === activeMemberId) ?? data?.members[0];

  return {
    data,
    activeMember,
    seniorMode,
    setSeniorMode,
    selectMember,
    loadData,
  };
}
