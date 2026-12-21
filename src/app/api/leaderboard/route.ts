import { NextResponse } from "next/server";
import { getLeaderboard } from "@/db/points";

export const dynamic = "force-dynamic";

/** أول 10 طلاب بالنقاط — بيانات عامة فقط (بدون موبايل أو إيميل) ومتخزنة لمدة دقيقة */
export async function GET() {
  const rows = await getLeaderboard(10);
  return NextResponse.json(
    { rows },
    { headers: { "Cache-Control": "public, max-age=30, s-maxage=60" } },
  );
}
