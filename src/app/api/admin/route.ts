import { NextResponse } from "next/server";
import { requireOwner } from "@/lib/session";
import { deletePost, getAdminOverview, setPostModeration, setPostStatus, setUserStatus } from "@/db/admin";
import { assertSameOrigin, clientKey, rateLimit, readJsonLimited } from "@/lib/api-security";

export const dynamic = "force-dynamic";

async function ownerOrError() {
  const owner = await requireOwner();
  if (!owner) return NextResponse.json({ error: "هذه الصفحة للمالك فقط" }, { status: 403 });
  return null;
}

export async function GET() {
  const error = await ownerOrError();
  if (error) return error;
  return NextResponse.json(await getAdminOverview());
}

type ActionBody = { action?: string; id?: string };

export async function POST(req: Request) {
  const originError = assertSameOrigin(req);
  if (originError) return originError;
  if (!rateLimit(clientKey(req, "admin-actions"), 40, 60_000)) {
    return NextResponse.json({ error: "محاولات كتيرة" }, { status: 429 });
  }

  const error = await ownerOrError();
  if (error) return error;

  let body: ActionBody;
  try {
    body = (await readJsonLimited(req)) as ActionBody;
  } catch {
    return NextResponse.json({ error: "بيانات غير صحيحة" }, { status: 400 });
  }
  if (!body.id) return NextResponse.json({ error: "مفيش عنصر محدد" }, { status: 400 });

  let ok = false;
  switch (body.action) {
    case "suspendUser":
      ok = await setUserStatus(body.id, "suspended");
      break;
    case "activateUser":
      ok = await setUserStatus(body.id, "active");
      break;
    case "hidePost":
      ok = await setPostModeration(body.id, "hidden");
      break;
    case "restorePost":
      ok = await setPostModeration(body.id, "visible");
      break;
    case "solvePost":
      ok = await setPostStatus(body.id, "solved");
      break;
    case "reopenPost":
      ok = await setPostStatus(body.id, "open");
      break;
    case "deletePost":
      ok = await deletePost(body.id);
      break;
    default:
      return NextResponse.json({ error: "إجراء غير مدعوم" }, { status: 400 });
  }

  if (!ok) return NextResponse.json({ error: "مقدرناش ننفذ الإجراء" }, { status: 400 });
  return NextResponse.json({ ok: true });
}
