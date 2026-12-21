"use client";

import { useState } from "react";
import { Megaphone, Medal } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/ToastProvider";
import type { Announcement } from "@/db/points";
import { POINT_LABELS, type PointsConfig } from "@/lib/gamification";
import type { AdminAct } from "@/components/admin/AdminDashboard";

const field = "min-h-[44px] w-full rounded-btn border-2 border-ink bg-paper px-3 text-[15px] font-semibold text-ink outline-none focus:border-cobalt sm:text-[14px]";

export function AdminSettings({
  points,
  announcement,
  act,
  busy,
}: {
  points: PointsConfig;
  announcement: Announcement;
  act: AdminAct;
  busy: string | null;
}) {
  const toast = useToast();
  const [values, setValues] = useState<PointsConfig>(points);
  const [text, setText] = useState(announcement.text);
  const [active, setActive] = useState(announcement.active);
  const keys = Object.keys(POINT_LABELS) as (keyof PointsConfig)[];

  const handleSaveAnnouncement = async () => {
    if (active && !text.trim()) {
      toast.notify({ type: "warning", message: "اكتب نص الإعلان الأول قبل ما تفعّله." });
      return;
    }
    await act({ action: "saveAnnouncement", text, active });
  };

  return (
    <section className="grid gap-5 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]" aria-label="النقاط والإعلان">
      <div className="rounded-card border-[3px] border-ink bg-paper p-4 shadow-pop sm:p-6">
        <h2 className="flex items-center gap-2 font-lalezar text-[20px] text-ink">
          <Medal className="h-5 w-5 text-vermilion" aria-hidden="true" />
          قيم النقاط
        </h2>
        <p className="mt-1 text-[12.5px] font-bold text-ink/65">التغيير بيتطبق على الأفعال الجاية بس. الحركات القديمة متتغيّرش.</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {keys.map((key) => (
            <label key={key} className="grid gap-1 text-[12.5px] font-extrabold text-ink">
              {POINT_LABELS[key]}
              <input
                className={field}
                type="number"
                inputMode="numeric"
                min={0}
                max={10000}
                step={1}
                value={values[key]}
                onChange={(e) => setValues({ ...values, [key]: Number(e.target.value) })}
              />
            </label>
          ))}
        </div>
        <div className="mt-5 flex gap-2">
          <Button
            type="button"
            variant="primary"
            size="md"
            disabled={busy === "savePoints:"}
            onClick={() => act({ action: "savePoints", points: values }, "تحديث قيم النقاط؟")}
          >
            حفظ قيم النقاط
          </Button>
          <Button type="button" variant="paper" size="md" onClick={() => setValues(points)}>
            رجّع اللي محفوظ
          </Button>
        </div>
      </div>

      <div className="rounded-card border-[3px] border-ink bg-tangerine p-4 shadow-pop sm:p-6">
        <h2 className="flex items-center gap-2 font-lalezar text-[20px] text-ink">
          <Megaphone className="h-5 w-5" aria-hidden="true" />
          شريط الإعلان
        </h2>
        <p className="mt-1 text-[12.5px] font-bold text-ink/80">بيظهر في أعلى الصفحة الرئيسية وصفحة اللوحة لكل الزوار.</p>
        <textarea
          className={`${field} mt-4 min-h-[120px] py-3`}
          rows={4}
          maxLength={240}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="مثال: امتحانات الترم الثاني الأسبوع الجاي — ركّز على المراجعة"
          aria-label="نص الإعلان"
        />
        <label className="mt-3 flex items-center gap-2 text-[13px] font-extrabold text-ink">
          <input type="checkbox" className="h-5 w-5 accent-ink" checked={active} onChange={(e) => setActive(e.target.checked)} />
          الإعلان مفعّل
        </label>
        <div className="mt-4 flex flex-wrap gap-2">
          <Button type="button" variant="ink" size="md" disabled={busy === "saveAnnouncement:"} onClick={handleSaveAnnouncement}>
            حفظ الإعلان
          </Button>
          {active || text ? (
            <Button
              type="button"
              variant="paper"
              size="md"
              disabled={busy === "saveAnnouncement:"}
              onClick={async () => {
                const ok = await act({ action: "saveAnnouncement", text: "", active: false });
                if (ok) {
                  setText("");
                  setActive(false);
                }
              }}
            >
              إيقاف الإعلان
            </Button>
          ) : null}
        </div>
      </div>
    </section>
  );
}

export default AdminSettings;
