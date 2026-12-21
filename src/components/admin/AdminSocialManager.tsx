"use client";

import { useState } from "react";
import { NotebookPen, Plus, Trash2 } from "lucide-react";
import { SocialIcon, type SocialId } from "@/components/brand/SocialIcon";
import { Button } from "@/components/ui/Button";
import { SelectField } from "@/components/ui/SelectField";
import { ConfirmDialog } from "@/components/ui/ActionDialog";
import type { AdminSocialLink } from "@/lib/admin-types";
import { cn } from "@/lib/utils";

const OPTIONS: { value: SocialId; label: string; placeholder: string }[] = [
  { value: "whatsapp", label: "واتساب", placeholder: "https://wa.me/2010..." },
  { value: "facebook", label: "فيسبوك", placeholder: "https://facebook.com/..." },
  { value: "instagram", label: "إنستجرام", placeholder: "https://instagram.com/..." },
  { value: "tiktok", label: "تيك توك", placeholder: "https://tiktok.com/@..." },
  { value: "youtube", label: "يوتيوب", placeholder: "https://youtube.com/@..." },
  { value: "googlemaps", label: "خرائط جوجل", placeholder: "https://maps.google.com/?q=..." },
  { value: "phone", label: "هاتف", placeholder: "01xxxxxxxxx" },
  { value: "email", label: "بريد", placeholder: "name@example.com" },
];

export function AdminSocialManager({ initial }: { initial: AdminSocialLink[] }) {
  const [links, setLinks] = useState<AdminSocialLink[]>(initial);
  const [platform, setPlatform] = useState<SocialId>("whatsapp");
  const [label, setLabel] = useState("");
  const [url, setUrl] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);

  const call = async (body: Record<string, unknown>) => {
    const response = await fetch("/api/admin/social", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = (await response.json()) as { ok?: boolean; link?: AdminSocialLink; error?: string };
    if (!response.ok || !data.ok) throw new Error(data.error ?? "فشل التنفيذ");
    return data;
  };

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const data = await call({ action: "upsert", id: editingId ?? undefined, platform, label: label || undefined, url });
      if (data.link) {
        setLinks((current) => {
          const exists = current.some((item) => item.id === data.link!.id);
          return exists ? current.map((item) => (item.id === data.link!.id ? data.link! : item)) : [data.link!, ...current];
        });
      }
      setUrl("");
      setLabel("");
      setEditingId(null);
      setMessage(editingId ? "تم تحديث رابط السوشيال" : "تم حفظ رابط السوشيال");
    } catch (err) {
      setError(err instanceof Error ? err.message : "فشل الحفظ");
    } finally {
      setBusy(false);
    }
  };

  const toggle = async (link: AdminSocialLink) => {
    const next = !link.isActive;
    setLinks((current) => current.map((item) => (item.id === link.id ? { ...item, isActive: next } : item)));
    try {
      await call({ action: "toggle", id: link.id, isActive: next });
    } catch (err) {
      setError(err instanceof Error ? err.message : "فشل التحديث");
      setLinks((current) => current.map((item) => (item.id === link.id ? { ...item, isActive: !next } : item)));
    }
  };

  const remove = async (id: string) => {
    setBusy(true);
    setError(null);
    try {
      await call({ action: "delete", id });
      setLinks((current) => current.filter((item) => item.id !== id));
      setDeleteId(null);
      setMessage("تم حذف الرابط");
    } catch (err) {
      setError(err instanceof Error ? err.message : "فشل الحذف");
    } finally {
      setBusy(false);
    }
  };

  const field = "min-h-[44px] w-full rounded-btn border-2 border-ink bg-paper px-3 text-[15px] font-semibold text-ink outline-none focus:border-cobalt sm:text-[14px]";

  return (
    <section className="mt-7 rounded-card border-[3px] border-ink bg-paper p-4 shadow-pop sm:p-6" aria-labelledby="social-admin-title">
      <div className="flex items-center gap-2">
        <span className="grid h-10 w-10 place-items-center rounded-[14px] border-2 border-ink bg-lime text-ink">
          <SocialIcon id="instagram" size={22} />
        </span>
        <div>
          <h2 id="social-admin-title" className="font-lalezar text-[22px] text-ink">أيقونات السوشيال والتواصل</h2>
          <p className="text-[12px] font-semibold text-ink/62">لن تظهر أي أيقونة في الفوتر أو صفحة التواصل إلا بعد إضافتها وتفعيلها هنا.</p>
        </div>
      </div>

      <form onSubmit={save} className="mt-4 grid gap-2.5 rounded-btn border-2 border-ink/15 bg-cream p-3 md:grid-cols-[170px_1fr_1fr_auto]">
        <SelectField
          label="المنصة"
          value={platform}
          onChange={(value) => setPlatform(value as SocialId)}
          options={OPTIONS.map((option) => ({ value: option.value, label: option.label }))}
        />
        <input className={field} value={label} onChange={(e) => setLabel(e.target.value)} placeholder="الاسم المعروض (اختياري)" />
        <input className={field} dir="ltr" value={url} onChange={(e) => setUrl(e.target.value)} placeholder={OPTIONS.find((o) => o.value === platform)?.placeholder} required />
        <div className="flex gap-2">
          <Button type="submit" variant="primary" size="md" disabled={busy} icon={editingId ? <NotebookPen className="h-4 w-4" /> : <Plus className="h-4 w-4" />}>
            {busy ? "حفظ…" : editingId ? "تحديث" : "إضافة"}
          </Button>
          {editingId ? (
            <Button type="button" variant="paper" size="md" disabled={busy} onClick={() => { setEditingId(null); setLabel(""); setUrl(""); setPlatform("whatsapp"); }}>
              إلغاء
            </Button>
          ) : null}
        </div>
      </form>

      {message ? <p role="status" className="mt-3 rounded-btn border-2 border-ink bg-lime px-3 py-2 text-[12.5px] font-extrabold text-ink">{message}</p> : null}
      {error ? <p role="alert" className="mt-3 rounded-btn border-2 border-ink bg-vermilion px-3 py-2 text-[12.5px] font-extrabold text-ink">{error}</p> : null}

      <ul className="mt-4 grid gap-2.5 sm:grid-cols-2">
        {links.length === 0 ? (
          <li className="rounded-btn border-2 border-dashed border-ink/30 bg-cream p-4 text-center text-[13px] font-bold text-ink/65 sm:col-span-2">
            مفيش روابط مضافة دلوقتي — الفوتر وصفحة التواصل مش هيعرضوا أيقونات سوشيال.
          </li>
        ) : null}
        {links.map((link) => (
          <li key={link.id} className={cn("flex min-w-0 items-center gap-3 rounded-btn border-2 p-3", link.isActive ? "border-ink bg-cream" : "border-ink/25 bg-butter opacity-70")}>
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-[14px] border-2 border-ink bg-paper text-ink">
              <SocialIcon id={(link.platform as SocialId) ?? "globe"} size={21} />
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13.5px] font-extrabold text-ink">{link.label}</p>
              <p className="truncate text-[11.5px] font-bold text-ink/60" dir="ltr">{link.url}</p>
            </div>
            <button type="button" onClick={() => toggle(link)} aria-pressed={link.isActive} className={cn("press-pop min-h-[36px] rounded-full border-2 border-ink px-3 text-[11px] font-extrabold", link.isActive ? "bg-lime text-ink" : "bg-paper text-ink")}>
              {link.isActive ? "ظاهر" : "مخفي"}
            </button>
            <button
              type="button"
              onClick={() => {
                setEditingId(link.id);
                setPlatform(OPTIONS.some((option) => option.value === link.platform) ? (link.platform as SocialId) : "whatsapp");
                setLabel(link.label);
                setUrl(link.url);
                setError(null);
                setMessage(null);
              }}
              aria-label={`تعديل ${link.label}`}
              className="press-pop grid h-9 w-9 shrink-0 place-items-center rounded-full border-2 border-ink bg-paper text-ink"
            >
              <NotebookPen className="h-4 w-4" aria-hidden="true" />
            </button>
            <button type="button" onClick={() => setDeleteId(link.id)} aria-label={`حذف ${link.label}`} className="press-pop grid h-9 w-9 shrink-0 place-items-center rounded-full border-2 border-ink bg-vermilion text-ink">
              <Trash2 className="h-4 w-4" />
            </button>
          </li>
        ))}
      </ul>
      <ConfirmDialog
        open={deleteId !== null}
        title="حذف رابط السوشيال"
        message="الرابط هيختفي من الفوتر وصفحة التواصل. متأكد إنك عايز تحذفه؟"
        confirmLabel="احذف الرابط"
        tone="vermilion"
        busy={busy}
        onCancel={() => setDeleteId(null)}
        onConfirm={() => {
          if (deleteId) void remove(deleteId);
        }}
      />
    </section>
  );
}

export default AdminSocialManager;
