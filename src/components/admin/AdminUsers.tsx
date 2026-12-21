"use client";

import { useState } from "react";
import { MapPin, Shield, Trash2 } from "lucide-react";
import { PlayerCard } from "@/components/gamification/PlayerCard";
import { Button } from "@/components/ui/Button";
import { ChoiceCards, PopSelect } from "@/components/ui/PopSelect";
import type { AdminUser } from "@/lib/admin-types";
import { AVATARS, avatarGender, levelInfo } from "@/lib/gamification";
import { GENDERS, GOVERNORATE_ITEMS, GRADE_ITEMS } from "@/lib/registration";
import type { AdminAct } from "@/components/admin/AdminDashboard";

const field =
  "min-h-[42px] w-full rounded-btn border-2 border-ink bg-paper px-3 text-[14px] font-semibold text-ink outline-none focus:border-cobalt";

export function AdminUsers({
  users,
  q,
  setQ,
  onSearch,
  act,
  busy,
}: {
  users: AdminUser[];
  q: string;
  setQ: (value: string) => void;
  onSearch: () => void;
  act: AdminAct;
  busy: string | null;
}) {
  return (
    <section aria-label="إدارة المستخدمين" className="space-y-4">
      <div className="flex flex-col gap-2 sm:flex-row">
        <label className="min-w-0 flex-1">
          <span className="sr-only">ابحث في المستخدمين</span>
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") onSearch();
            }}
            placeholder="ابحث بالاسم أو اليوزر أو الموبايل"
            className={field}
          />
        </label>
        <Button type="button" variant="primary" size="md" onClick={onSearch}>
          بحث
        </Button>
      </div>
      <p className="text-[12.5px] font-bold text-ink/65">{users.length.toLocaleString("en-US")} حساب</p>

      <ul className="grid gap-4 lg:grid-cols-2">
        {users.map((user) => (
          <UserCard key={user.id} user={user} act={act} busy={busy} />
        ))}
      </ul>
    </section>
  );
}

function UserCard({ user, act, busy }: { user: AdminUser; act: AdminAct; busy: string | null }) {
  const [open, setOpen] = useState(false);
  const [points, setPoints] = useState("");
  const [reason, setReason] = useState("");
  const [password, setPassword] = useState("");
  const [form, setForm] = useState({
    name: user.name,
    grade: user.grade,
    governorate: user.governorate ?? "القاهرة",
    gender: user.gender === "female" ? "female" : "male",
    avatarKey: user.avatarKey ?? "",
  });

  const isOwner = user.role === "owner";
  const info = levelInfo(user.points);
  const isBusy = (action: string) => busy === `${action}:${user.id}`;
  const avatars = AVATARS.filter((a) => a.gender === avatarGender(form.gender));

  const applyPoints = async () => {
    const delta = Number(points);
    if (!Number.isInteger(delta) || delta === 0) return;
    const ok = await act({ action: "adjustPoints", id: user.id, delta, reason });
    if (ok) {
      setPoints("");
      setReason("");
    }
  };

  const savePassword = async () => {
    if (password.length < 8) return;
    const ok = await act(
      { action: "setPassword", id: user.id, password },
      `تغيير كلمة مرور @${user.handle}؟ كل جلساته الحالية هتتقفل فوراً.`,
    );
    if (ok) setPassword("");
  };

  return (
    <li className="min-w-0 rounded-card border-2 border-ink/20 bg-paper p-4 shadow-pop-sm">
      <div className="flex flex-wrap items-center gap-2">
        <div className="min-w-0 flex-1">
          <p className="truncate font-lalezar text-[17px] leading-tight text-ink">{user.name}</p>
          <p className="truncate text-[11.5px] font-bold text-ink/65" dir="ltr">
            @{user.handle}
            {user.phone ? ` · ${user.phone}` : ""}
          </p>
        </div>
        <span
          className={`rounded-full border-2 border-ink px-2.5 py-0.5 text-[11px] font-extrabold ${
            user.role === "owner" ? "bg-ink text-lime" : user.role === "moderator" ? "bg-cobalt text-cream" : "bg-butter text-ink"
          }`}
        >
          {user.role === "owner" ? "مالك" : user.role === "moderator" ? "مشرف" : "طالب"}
        </span>
        <span
          className={`rounded-full border-2 border-ink px-2.5 py-0.5 text-[11px] font-extrabold ${
            user.status === "active" ? "bg-lime text-ink" : "bg-vermilion text-ink"
          }`}
        >
          {user.status === "active" ? "نشط" : "موقوف"}
        </span>
      </div>

      <p className="mt-2 text-[12px] font-bold text-ink/70">
        مستوى {info.level} · {info.points.toLocaleString("en-US")} نقطة · استريك {user.streakCount.toLocaleString("en-US")}
        {user.governorate ? ` · ${user.governorate}` : ""}
      </p>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <Button
          type="button"
          variant="paper"
          size="sm"
          onClick={() => {
            if (!open) {
              setForm({
                name: user.name,
                grade: user.grade,
                governorate: user.governorate ?? "القاهرة",
                gender: user.gender === "female" ? "female" : "male",
                avatarKey: user.avatarKey ?? "",
              });
            }
            setOpen((v) => !v);
          }}
          aria-expanded={open}
        >
          {open ? "قفل الإدارة" : "إدارة الحساب"}
        </Button>
        {!isOwner ? (
          user.status === "active" ? (
            <Button
              type="button"
              variant="vermilion"
              size="sm"
              disabled={isBusy("suspendUser")}
              onClick={() => act({ action: "suspendUser", id: user.id }, `توقف حساب @${user.handle}؟ جلساته الحالية هتتقفل.`)}
            >
              إيقاف
            </Button>
          ) : (
            <Button type="button" variant="lime" size="sm" disabled={isBusy("activateUser")} onClick={() => act({ action: "activateUser", id: user.id })}>
              تفعيل
            </Button>
          )
        ) : null}
        {!isOwner ? (
          <div className="min-w-[140px]">
            <PopSelect
              sheetTitle={`تغيير دور @${user.handle}`}
              value={user.role}
              onChange={(role) => act({ action: "setRole", id: user.id, role })}
              icon={<Shield className="h-3.5 w-3.5" aria-hidden="true" />}
              options={[
                { value: "student", label: "طالب", description: "صلاحيات الطالب العادية" },
                { value: "moderator", label: "مشرف", description: "مساعدة في التنظيم" },
              ]}
            />
          </div>
        ) : null}
      </div>

      {open ? (
        <div className="mt-4 grid gap-5 border-t-2 border-dashed border-ink/20 pt-4">
          <div className="grid gap-4 sm:grid-cols-[minmax(0,185px)_minmax(0,1fr)]">
            <PlayerCard
              name={form.name}
              handle={user.handle}
              grade={form.grade}
              gender={form.gender}
              governorate={form.governorate}
              avatarKey={form.avatarKey || user.avatarKey}
              points={user.points}
              streakCount={user.streakCount}
            />
            <form
              className="grid gap-3"
              onSubmit={(e) => {
                e.preventDefault();
                act({ action: "updateUser", id: user.id, ...form });
              }}
            >
              <label className="grid gap-1 text-[12px] font-extrabold text-ink">
                الاسم
                <input className={field} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} minLength={3} maxLength={60} required />
              </label>

              {!isOwner ? (
                <ChoiceCards
                  label="الصف الدراسي"
                  value={form.grade}
                  onChange={(grade) => setForm({ ...form, grade })}
                  columns={3}
                  options={GRADE_ITEMS.map((g) => ({ value: g.value, label: g.label, badge: g.badge }))}
                />
              ) : null}

              <ChoiceCards
                label="النوع"
                value={form.gender}
                onChange={(gender) => setForm({ ...form, gender, avatarKey: "" })}
                columns={2}
                options={GENDERS.map((g) => ({ value: g.value, label: g.label, image: g.avatar }))}
              />

              <PopSelect
                label="المحافظة"
                sheetTitle="اختار المحافظة"
                value={form.governorate}
                onChange={(governorate) => setForm({ ...form, governorate })}
                searchable
                searchPlaceholder="ابحث عن المحافظة…"
                icon={<MapPin className="h-4 w-4" aria-hidden="true" />}
                options={GOVERNORATE_ITEMS.map((item) => ({
                  value: item.name,
                  label: item.name,
                  group: item.region,
                  badge: item.region,
                }))}
              />

              <PopSelect
                label="الأفاتار"
                sheetTitle="اختار أفاتار الطالب"
                value={form.avatarKey}
                onChange={(avatarKey) => setForm({ ...form, avatarKey })}
                placeholder="تلقائي حسب النوع"
                options={[
                  { value: "", label: "تلقائي حسب النوع", description: "يرجع للأفاتار الافتراضي" },
                  ...avatars.map((a) => ({
                    value: a.key,
                    label: a.key,
                    description: `يفتح عند المستوى ${a.minLevel}`,
                    image: a.src,
                    badge: `Lv ${a.minLevel}`,
                  })),
                ]}
              />

              <Button type="submit" variant="primary" size="sm" disabled={isBusy("updateUser")}>
                حفظ البيانات
              </Button>
            </form>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-2 rounded-btn border-2 border-ink/15 bg-cream p-3">
              <p className="font-lalezar text-[15px] text-ink">النقاط</p>
              <div className="grid grid-cols-[minmax(0,110px)_minmax(0,1fr)] gap-2">
                <input
                  className={field}
                  type="number"
                  inputMode="numeric"
                  step={1}
                  value={points}
                  onChange={(e) => setPoints(e.target.value)}
                  placeholder="+50 أو -20"
                  aria-label="عدد النقاط"
                />
                <input
                  className={field}
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="السبب (اختياري)"
                  maxLength={80}
                  aria-label="سبب التعديل"
                />
              </div>
              <Button type="button" variant="primary" size="sm" disabled={!points || isBusy("adjustPoints")} onClick={applyPoints}>
                تطبيق على النقاط
              </Button>
              <Button
                type="button"
                variant="paper"
                size="sm"
                disabled={isBusy("resetStreak")}
                onClick={() => act({ action: "resetStreak", id: user.id }, `تصفير الاستريك لحساب @${user.handle}؟`)}
              >
                تصفير الاستريك
              </Button>
            </div>

            <div className="grid gap-2 rounded-btn border-2 border-ink/15 bg-cream p-3">
              <p className="font-lalezar text-[15px] text-ink">كلمة المرور</p>
              <input
                className={field}
                type="password"
                dir="ltr"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="كلمة مرور جديدة (8 حروف+)"
                autoComplete="new-password"
                aria-label="كلمة مرور جديدة"
              />
              <Button type="button" variant="primary" size="sm" disabled={password.length < 8 || isBusy("setPassword")} onClick={savePassword}>
                تغيير كلمة المرور
              </Button>
            </div>
          </div>

          {!isOwner ? (
            <div className="flex justify-end">
              <Button
                type="button"
                variant="ink"
                size="sm"
                disabled={isBusy("deleteUser")}
                onClick={() =>
                  act(
                    { action: "deleteUser", id: user.id },
                    `حذف حساب @${user.handle} نهائياً مع كل منشوراته وردوده؟ لا يمكن التراجع عن الحذف.`,
                  )
                }
                icon={<Trash2 className="h-3.5 w-3.5" aria-hidden="true" />}
                iconPosition="start"
              >
                حذف الحساب نهائياً
              </Button>
            </div>
          ) : null}
        </div>
      ) : null}
    </li>
  );
}

export default AdminUsers;
