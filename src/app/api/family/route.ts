import { NextRequest, NextResponse } from "next/server";
import { readDB, writeDB } from "@/lib/store";
import { hasSarvamKey } from "@/lib/sarvam";
import type { FamilyMember, MemberRole, SarvamLangCode } from "@/lib/types";

export async function GET() {
  const db = readDB();
  return NextResponse.json({
    ...db,
    sarvamLive: hasSarvamKey(),
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      name: string;
      relation: string;
      preferredLang: SarvamLangCode;
      role?: MemberRole;
    };

    if (!body.name?.trim()) {
      return NextResponse.json({ error: "Name is required" }, { status: 400 });
    }

    const db = readDB();
    const slug = body.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
    const id = `${slug || "member"}-${Date.now().toString().slice(-4)}`;
    const role: MemberRole = body.role || "parent";

    const newMember: FamilyMember = {
      id,
      name: body.name.trim(),
      relation: body.relation?.trim() || "Family",
      role,
      preferredLang: body.preferredLang || "hi-IN",
      avatarEmoji: "",
      magicToken: id,
      seniorModeDefault: role === "grandparent",
      statusNote: "Joined GharAana",
      lastSeenAt: new Date().toISOString(),
    };

    db.members.push(newMember);
    writeDB(db);

    return NextResponse.json({ member: newMember });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Could not add member";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = (await req.json()) as { dailyPrompt?: string };
    if (!body.dailyPrompt?.trim()) {
      return NextResponse.json(
        { error: "Prompt is required" },
        { status: 400 }
      );
    }
    const db = readDB();
    db.dailyPrompt = body.dailyPrompt.trim();
    writeDB(db);
    return NextResponse.json({ dailyPrompt: db.dailyPrompt });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Could not update prompt";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
