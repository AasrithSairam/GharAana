import { NextResponse } from "next/server";
import { readDB } from "@/lib/store";
import { hasSarvamKey } from "@/lib/sarvam";

export async function GET() {
  const db = readDB();
  return NextResponse.json({
    ...db,
    sarvamLive: hasSarvamKey(),
  });
}
