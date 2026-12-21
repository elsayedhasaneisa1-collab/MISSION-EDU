import { NextResponse } from "next/server";
import { getLeaderboard } from "@/db/points";
import { getWeeklyLeaderboard } from "@/db/engagement";

export const dynamic = "force-dynamic";

/** أول 10 طلاب بالنقاط — بيانات عامة فقط (بدون موبايل أو إيميل) ومتخزنة لمدة دقيقة */
export async function GET(req: Request) {
  const range = new URL(req.url).searchParams.get("range") === "weekly" ? "weekly" : "all";
  const rows = range === "weekly" ? await getWeeklyLeaderboard(10) : await getLeaderboard(10);
  return NextResponse.json(
    { rows },
    { headers: { "Cache-Control": "public, max-age=30, s-maxage=60" } },
  );
}
