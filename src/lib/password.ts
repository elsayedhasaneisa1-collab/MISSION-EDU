import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";

/**
 * تشفير كلمات المرور باستخدام scrypt المضمّن في Node، بدون اعتماديات جديدة.
 * الناتج: scrypt$salt$hash — ولا يتم إرجاع كلمة المرور أو هاشها للواجهة.
 */
export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, 64).toString("hex");
  return `scrypt$${salt}$${hash}`;
}

export function verifyPassword(password: string, stored: string | null): boolean {
  if (!stored) return false;
  const [scheme, salt, expectedHex] = stored.split("$");
  if (scheme !== "scrypt" || !salt || !expectedHex) return false;

  try {
    const expected = Buffer.from(expectedHex, "hex");
    const actual = scryptSync(password, salt, expected.length);
    return expected.length === actual.length && timingSafeEqual(expected, actual);
  } catch {
    return false;
  }
}
