import { NextResponse } from "next/server";
import { sanitizeText } from "@/lib/utils";
import { clearSession, setSession } from "@/lib/session";
import {
  createStudent,
  getStudentByEmail,
  getStudentByHandle,
  getStudentByPhone,
  toPublicStudent,
} from "@/db/queries";
import { ensureOwnerAccount } from "@/db/owner";
import { hashPassword, verifyPassword } from "@/lib/password";
import {
  GENDERS,
  GOVERNORATES,
  REGISTRATION_GRADES,
  isValidEgyptianPhone,
  normalizePhone,
  normalizeUsername,
} from "@/lib/registration";
import { assertSameOrigin, clientKey, rateLimit, readJsonLimited, securityErrorResponse } from "@/lib/api-security";

export const dynamic = "force-dynamic";

type Body = {
  action?: string;
  name?: string;
  handle?: string;
  phone?: string;
  email?: string;
  governorate?: string;
  gender?: string;
  grade?: string;
  password?: string;
  confirmPassword?: string;
};

function rawString(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function jsonError(error: string, status = 400) {
  return NextResponse.json({ error }, { status });
}

export async function POST(req: Request) {
  const originError = assertSameOrigin(req);
  if (originError) return originError;

  let body: Body;
  try {
    body = (await readJsonLimited(req)) as Body;
  } catch (error) {
    const securityError = securityErrorResponse(error);
    if (securityError) return securityError;
    return jsonError("بيانات مش مفهومة");
  }

  const action = sanitizeText(body.action, 20) || "register";
  const scope = action === "adminLogin" ? "admin-auth" : "auth";
  if (!rateLimit(clientKey(req, scope), action === "login" || action === "adminLogin" ? 8 : 5, 60_000)) {
    return jsonError("محاولات كتيرة، استنى دقيقة وجرب تاني", 429);
  }

  if (action === "logout") {
    await clearSession();
    return NextResponse.json({ ok: true });
  }

  if (action === "adminLogin") {
    await ensureOwnerAccount();
    const email = sanitizeText(body.email, 254).toLowerCase();
    const handle = normalizeUsername(body.handle ?? "");
    const owner = email ? await getStudentByEmail(email) : handle ? await getStudentByHandle(handle) : null;

    if (!owner || owner.role !== "owner" || !verifyPassword(rawString(body.password), owner.passwordHash)) {
      return jsonError("بيانات دخول المالك غير صحيحة", 401);
    }
    if (owner.status !== "active") return jsonError("الحساب موقوف", 403);

    await setSession(owner.id);
    return NextResponse.json({ ok: true, student: toPublicStudent(owner) });
  }

  if (action === "login") {
    const phone = normalizePhone(body.phone);
    if (!isValidEgyptianPhone(phone)) return jsonError("اكتب رقم الموبايل الصحيح", 400);

    const student = await getStudentByPhone(phone);
    if (!student || !verifyPassword(rawString(body.password), student.passwordHash)) {
      return jsonError("رقم الموبايل أو كلمة المرور غير صحيحة", 401);
    }
    if (student.status !== "active") return jsonError("الحساب موقوف، تواصل مع المالك", 403);

    await setSession(student.id);
    return NextResponse.json({ ok: true, student: toPublicStudent(student) });
  }

  // التسجيل العام لا يمكنه إنشاء owner.
  const name = sanitizeText(body.name, 60);
  const phone = normalizePhone(body.phone);
  const email = sanitizeText(body.email, 254).toLowerCase();
  const governorate = sanitizeText(body.governorate, 40);
  const gender = sanitizeText(body.gender, 20);
  const grade = sanitizeText(body.grade, 40);
  const handle = normalizeUsername(body.handle);
  const password = rawString(body.password);

  if (name.length < 3) return jsonError("اكتب اسمك كامل (٣ حروف على الأقل)");
  if (!isValidEgyptianPhone(phone)) return jsonError("رقم الموبايل المصري غير صحيح");
  if (!GOVERNORATES.includes(governorate as (typeof GOVERNORATES)[number])) return jsonError("اختار محافظة من القائمة");
  if (!GENDERS.some((item) => item.value === gender)) return jsonError("اختار النوع");
  if (!REGISTRATION_GRADES.includes(grade as (typeof REGISTRATION_GRADES)[number])) return jsonError("اختار الصف الدراسي");
  if (handle.length < 3) return jsonError("اليوزر لازم ٣ حروف إنجليزية أو أرقام على الأقل");
  if (password.length < 8) return jsonError("كلمة المرور لازم ٨ حروف على الأقل");
  if (body.confirmPassword !== undefined && password !== rawString(body.confirmPassword)) {
    return jsonError("كلمة المرور وتأكيدها مش متطابقين");
  }

  if (await getStudentByHandle(handle)) return jsonError("اليوزر ده مستخدم بالفعل، جرّب يوزر تاني", 409);
  if (await getStudentByPhone(phone)) return jsonError("رقم الموبايل مسجل في حساب تاني", 409);
  if (email && (await getStudentByEmail(email))) return jsonError("البريد الإلكتروني مسجل بالفعل", 409);

  try {
    const student = await createStudent({
      name,
      handle,
      grade,
      governorate,
      city: governorate,
      phone,
      email: email || undefined,
      gender,
      passwordHash: hashPassword(password),
    });
    await setSession(student.id);
    return NextResponse.json({ ok: true, student: toPublicStudent(student) }, { status: 201 });
  } catch {
    return jsonError("مقدرناش نعمل الحساب دلوقتي، جرّب تاني", 500);
  }
}
