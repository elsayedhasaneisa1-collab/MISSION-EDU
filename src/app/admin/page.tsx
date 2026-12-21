import type { Metadata } from "next";
import { AdminDashboard } from "@/components/admin/AdminDashboard";
import { AdminLogin } from "@/components/admin/AdminLogin";
import { getAdminOverview } from "@/db/admin";
import { ensureSeed } from "@/db/queries";
import { ensureOwnerAccount } from "@/db/owner";
import { getCurrentStudent } from "@/lib/session";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "لوحة المالك",
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  await ensureSeed();
  await ensureOwnerAccount();
  const me = await getCurrentStudent();

  if (!me || me.role !== "owner") return <AdminLogin />;

  const overview = await getAdminOverview();
  return <AdminDashboard initial={overview} owner={{ name: me.name, handle: me.handle }} />;
}
