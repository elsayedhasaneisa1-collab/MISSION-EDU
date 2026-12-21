import { NextResponse } from "next/server";
import { getLeaderboard } from "@/db/points";
import { clientKey, rateLimit } from "@/lib/api-security";

export const dynamic = "force-dynamic";

/** أول 10 طلاب بالنقاط — بيانات عامة فقط (بدون موبايل أو إيميل) وكاش لمدة دقيقة مع rate limit. */
export async function GET(req: Request) {
  if (!rateLimit(clientKey(req, "leaderboard-read"), 180, 60_000)) {
    return NextResponse.json({ error: "طلبات كتيرة، استنى لحظة" }, { status: 429 });
  }
  const rows = await getLeaderboard(10);
  return NextResponse.json(
    { rows },
    { headers: { "Cache-Control": "public, max-age=30, s-maxage=60" } },
  );
}
