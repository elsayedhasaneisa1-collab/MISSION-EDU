import { NextResponse } from "next/server";
import { requireOwner } from "@/lib/session";
import { assertSameOrigin, clientKey, rateLimit, readJsonLimited } from "@/lib/api-security";
import {
  deletePost,
  deleteReply,
  deleteUser,
  getAdminOverview,
  getUserMeta,
  resetStreak,
  setPostModeration,
  setPostStatus,
  setUserPassword,
  setUserRole,
  setUserStatus,
  updatePost,
  updateUser,
  userExists,
} from "@/db/admin";
import { awardPoints, logAdmin, saveAnnouncement, savePointsConfig } from "@/db/points";
import { hashPassword } from "@/lib/password";
import { GENDERS, GOVERNORATES, REGISTRATION_GRADES } from "@/lib/registration";
import { avatarByKey, defaultAvatarKey } from "@/lib/gamification";

export const dynamic = "force-dynamic";

const NO_STORE = { "Cache-Control": "no-store" };

function fail(error: string, status = 400) {
  return NextResponse.json({ error }, { status, headers: NO_STORE });
}

function text(value: unknown, max: number): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

function isSchemaMissingError(err: unknown): boolean {
  const code = (err as { code?: string; cause?: { code?: string } })?.code || (err as { cause?: { code?: string } })?.cause?.code;
  return code === "42P01" || code === "42703" || code === "23514";
}

function targetTypeFor(action: string): string {
  if (action.includes("Post") || action === "hidePost" || action === "restorePost" || action === "solvePost" || action === "reopenPost") return "post";
  if (action === "deleteReply") return "reply";
  if (action === "savePoints" || action === "saveAnnouncement") return "settings";
  return "user";
}

/** لوحة المالك — قراءة كل البيانات */
export async function GET(req: Request) {
  const owner = await requireOwner();
  if (!owner) return fail("هذه الصفحة للمالك فقط", 403);
  const q = new URL(req.url).searchParams.get("q") ?? undefined;
  try {
    return NextResponse.json(await getAdminOverview(q?.slice(0, 60)), { headers: NO_STORE });
  } catch (error) {
    console.error("[api/admin GET]", error);
    if (isSchemaMissingError(error)) {
      return fail("قاعدة البيانات ناقصة جداول أو أعمدة — نفّذ ملف database/migrate.sql (بدون مسح بيانات).", 503);
    }
    return fail("تعذّر تحميل بيانات لوحة المالك", 500);
  }
}

/** لوحة المالك — تنفيذ الإجراءات. كل إجراء بيتسجل في admin_logs. */
export async function POST(req: Request) {
  const originError = assertSameOrigin(req);
  if (originError) return originError;
  if (!rateLimit(clientKey(req, "admin-actions"), 80, 60_000)) return fail("محاولات كتيرة، استنى دقيقة", 429);

  const owner = await requireOwner();
  if (!owner) return fail("هذه الصفحة للمالك فقط", 403);

  let body: Record<string, unknown>;
  try {
    body = (await readJsonLimited<Record<string, unknown>>(req)) ?? {};
  } catch {
    return fail("بيانات غير صحيحة");
  }

  const action = text(body.action, 40);
  const id = text(body.id, 32);
  const isSettings = action === "savePoints" || action === "saveAnnouncement";
  if (!isSettings && !id) return fail("مفيش عنصر محدد");
  const isSelf = id === owner.id;

  let ok = false;
  let detail = "";
  let relogin = false;

  try {
    switch (action) {
      case "suspendUser":
        if (isSelf) return fail("مينفعش توقف حسابك انت");
        ok = await setUserStatus(id, "suspended");
        break;
      case "activateUser":
        ok = await setUserStatus(id, "active");
        break;
      case "setRole": {
        const role = text(body.role, 16);
        if (role !== "student" && role !== "moderator") return fail("دور غير مدعوم");
        if (isSelf) return fail("مينفعش تغيّر دورك انت");
        ok = await setUserRole(id, role);
        detail = role === "moderator" ? "مشرف" : "طالب";
        break;
      }
      case "adjustPoints": {
        const delta = typeof body.delta === "number" && Number.isInteger(body.delta) ? body.delta : NaN;
        if (!Number.isFinite(delta) || delta === 0 || Math.abs(delta) > 10_000) return fail("عدد النقاط لازم يكون بين -10000 و 10000 (ومش صفر)");
        const reason = text(body.reason, 80) || "تعديل من الإدارة";
        if (await userExists(id)) {
          await awardPoints(id, delta, "admin", { reason, by: owner.handle });
          ok = true;
        }
        detail = `${delta > 0 ? "+" : ""}${delta} — ${reason}`;
        break;
      }
      case "resetStreak":
        ok = await resetStreak(id);
        break;
      case "setPassword": {
        const password = typeof body.password === "string" ? body.password : "";
        if (password.length < 8 || password.length > 128) return fail("كلمة المرور لازم تكون بين 8 و 128 حرف");
        ok = await setUserPassword(id, hashPassword(password));
        if (ok && isSelf) relogin = true;
        break;
      }
      case "updateUser": {
        const target = await getUserMeta(id);
        if (!target) return fail("الحساب غير موجود", 404);
        const name = text(body.name, 60);
        const grade = text(body.grade, 40);
        const governorate = text(body.governorate, 40);
        const gender = text(body.gender, 12);
        const rawAvatar = typeof body.avatarKey === "string" ? body.avatarKey.trim().slice(0, 24) : undefined;
        if (name.length < 3) return fail("الاسم لازم ٣ حروف على الأقل");
        const allowedGrades = target.role === "owner" ? [...REGISTRATION_GRADES, "إدارة"] : [...REGISTRATION_GRADES];
        if (!allowedGrades.includes(grade)) return fail("صف غير صحيح");
        if (!GOVERNORATES.includes(governorate)) return fail("محافظة غير صحيحة");
        if (!GENDERS.some((g) => g.value === gender)) return fail("نوع غير صحيح");
        if (rawAvatar && !avatarByKey(rawAvatar)) return fail("أفاتار غير موجود");

        const nextAvatar = rawAvatar === "" ? defaultAvatarKey(gender) : rawAvatar;
        ok = await updateUser(id, {
          name,
          grade,
          governorate,
          city: governorate,
          gender,
          ...(nextAvatar !== undefined ? { avatarKey: nextAvatar } : {}),
        });
        detail = `${name} (${grade} · ${governorate})`;
        break;
      }
      case "deleteUser":
        if (isSelf) return fail("مينفعش تحذف حسابك انت");
        ok = await deleteUser(id);
        break;
      case "hidePost":
        ok = await setPostModeration(id, "hidden");
        break;
      case "restorePost":
        ok = await setPostModeration(id, "visible");
        break;
      case "solvePost":
        ok = await setPostStatus(id, "solved");
        break;
      case "reopenPost":
        ok = await setPostStatus(id, "open");
        break;
      case "updatePost": {
        const title = text(body.title, 140);
        const content = text(body.body, 2000);
        if (title.length < 6) return fail("العنوان قصير (٦ حروف على الأقل)");
        ok = await updatePost(id, title, content);
        break;
      }
      case "deletePost":
        ok = await deletePost(id);
        break;
      case "deleteReply":
        ok = await deleteReply(id);
        break;
      case "savePoints": {
        if (!body.points || typeof body.points !== "object") return fail("إعدادات النقاط غير صحيحة");
        const saved = await savePointsConfig(body.points);
        detail = JSON.stringify(saved);
        ok = true;
        break;
      }
      case "saveAnnouncement": {
        const annText = text(body.text, 240);
        const annActive = body.active === true;
        if (annActive && !annText) return fail("اكتب نص الإعلان الأول قبل التفعيل");
        const saved = await saveAnnouncement({ text: annText, active: annActive });
        detail = saved.active ? `مفعّل: ${saved.text.slice(0, 80)}` : "متوقف";
        ok = true;
        break;
      }
      default:
        return fail("إجراء غير مدعوم");
    }

    if (!ok) return fail("مقدرناش ننفذ الإجراء");
    await logAdmin(owner.id, action, targetTypeFor(action), isSettings ? "settings" : id, detail || undefined);
    return NextResponse.json({ ok: true, ...(relogin ? { relogin: true } : {}) }, { headers: NO_STORE });
  } catch (error) {
    console.error("[api/admin POST]", action, error);
    if (isSchemaMissingError(error)) {
      return fail("قاعدة البيانات ناقصة تحديثات — نفّذ ملف database/migrate.sql بدون مسح أي بيانات.", 503);
    }
    return fail("حصلت مشكلة أثناء تنفيذ الإجراء", 500);
  }
}
