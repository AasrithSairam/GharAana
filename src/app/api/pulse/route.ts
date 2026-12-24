import { NextRequest, NextResponse } from "next/server";
import { readDB, writeDB } from "@/lib/store";
import type { PulseEvent } from "@/lib/types";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      memberId: string;
      zone: "door" | "fridge" | "photo" | "tea";
      customMessage?: string;
    };

    const db = readDB();
    const member = db.members.find((m) => m.id === body.memberId);
    const name = member?.name ?? "Family Member";

    const zoneMessages: Record<PulseEvent["zone"], string> = {
      door: `${name} tapped the Front Door NFC tag · Reached home safe 🏠`,
      fridge: `${name} tapped the Fridge NFC tag · Listening to family updates 🔊`,
      photo: `${name} tapped the Talking Photo Frame NFC tag 🖼️`,
      tea: `${name} tapped the Chai-Time NFC tag ☕`,
    };

    const pulse: PulseEvent = {
      id: `pulse-${Date.now()}`,
      memberId: body.memberId,
      zone: body.zone,
      message: body.customMessage || zoneMessages[body.zone],
      createdAt: new Date().toISOString(),
    };

    db.pulses.unshift(pulse);
    if (member) {
      member.statusNote =
        body.zone === "door"
          ? "Reached home safe 🏠"
          : body.zone === "tea"
            ? "Having chai ☕"
            : member.statusNote;
      member.lastSeenAt = new Date().toISOString();
    }
    writeDB(db);

    return NextResponse.json({ pulse });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Pulse failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
