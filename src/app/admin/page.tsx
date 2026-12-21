import type { Metadata } from "next";
import { AdminDashboard } from "@/components/admin/AdminDashboard";
import { AdminLogin } from "@/components/admin/AdminLogin";
import { LogoImage } from "@/components/brand/LogoImage";
import { getAdminOverview } from "@/db/admin";
import { ensureSeed } from "@/db/queries";
import { ensureOwnerAccount } from "@/db/owner";
import type { AdminOverview } from "@/lib/admin-types";
import { getCurrentStudent } from "@/lib/session";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "لوحة المالك",
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  try {
    await ensureSeed();
    await ensureOwnerAccount();
  } catch (error) {
    console.error("[admin/page] bootstrap warning:", error instanceof Error ? error.message : error);
  }

  const me = await getCurrentStudent();
  if (!me || me.role !== "owner") return <AdminLogin />;

  let overview: AdminOverview | null = null;
  try {
    overview = await getAdminOverview();
  } catch (error) {
    console.error("[admin/page] overview error:", error);
  }

  if (!overview) {
    return (
      <main className="grid min-h-screen place-items-center bg-cream px-4 py-10">
        <section className="w-full max-w-[540px] rounded-hero border-[3px] border-ink bg-paper p-6 text-center shadow-pop sm:p-8">
          <LogoImage size={64} className="mx-auto" />
          <h1 className="mt-4 font-lalezar text-[26px] text-ink">قاعدة البيانات محتاجة تحديث بسيط</h1>
          <p className="mt-3 text-[14px] font-semibold leading-[1.9] text-ink/78">
            لوحة المالك شغّالة، لكن قاعدة البيانات ناقصها بعض الجداول أو الأعمدة الجديدة (مثل سجل النقاط وسجل الإدارة والإعدادات).
          </p>
          <p className="mt-3 rounded-btn border-2 border-ink bg-lime p-3 text-[13px] font-extrabold text-ink">
            نفّذ ملف <code dir="ltr">database/migrate.sql</code> في SQL Editor — هيضيف الناقص فقط <strong>بدون مسح أي بيانات</strong>، وبعدها أعد تحميل الصفحة.
          </p>
        </section>
      </main>
    );
  }

  return <AdminDashboard initial={overview} owner={{ name: me.name, handle: me.handle }} />;
}
