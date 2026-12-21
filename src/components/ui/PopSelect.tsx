"use client";

import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Check, ChevronDown, Search, X } from "lucide-react";
import { normalizeArabicSearch } from "@/lib/registration";
import { cn } from "@/lib/utils";

/**
 * PopSelect — قائمة اختيار احترافية بأسلوب Neo-Bodega Editorial Pop:
 * - على الديسكتوب: قائمة منسدلة واضحة ببحث فوري وتجميع (مجموعات للمحافظات والمواد).
 * - على الموبايل: Bottom Sheet ناعم بمقبض سحب وحجم لمس كبير ومريح (≥48px).
 * - البحث يوحّد الحروف العربية (أ/إ/آ، ة/ه، ى/ي) عشان البحث عن «القاهره» أو «اسكندريه» يطلع فوراً.
 */

export type PopSelectOption = {
  value: string;
  label: string;
  description?: string;
  group?: string;
  badge?: string;
  icon?: ReactNode;
  image?: string;
};

export function PopSelect({
  label,
  value,
  onChange,
  options,
  placeholder = "اختار من القائمة",
  searchable = false,
  searchPlaceholder = "ابحث هنا…",
  emptyText = "مفيش نتائج مطابقة",
  icon,
  disabled = false,
  className,
  sheetTitle,
  id,
}: {
  label?: string;
  value: string;
  onChange: (value: string) => void;
  options: readonly PopSelectOption[];
  placeholder?: string;
  searchable?: boolean;
  searchPlaceholder?: string;
  emptyText?: string;
  icon?: ReactNode;
  disabled?: boolean;
  className?: string;
  sheetTitle?: string;
  id?: string;
}) {
  const autoId = useId();
  const triggerId = id ?? `pop-select-${autoId}`;
  const listId = `pop-select-list-${autoId}`;
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const rootRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const reduce = useReducedMotion();

  const selected = useMemo(() => options.find((opt) => opt.value === value), [options, value]);

  const filtered = useMemo(() => {
    const q = normalizeArabicSearch(query);
    if (!q) return options;
    return options.filter((opt) => {
      const hay = normalizeArabicSearch(`${opt.label} ${opt.description ?? ""} ${opt.group ?? ""} ${opt.badge ?? ""}`);
      return hay.includes(q);
    });
  }, [options, query]);

  const grouped = useMemo(() => {
    const map = new Map<string, PopSelectOption[]>();
    for (const opt of filtered) {
      const key = opt.group ?? "";
      const list = map.get(key) ?? [];
      list.push(opt);
      map.set(key, list);
    }
    return [...map.entries()];
  }, [filtered]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    const onClickOutside = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onClickOutside);
    if (searchable) {
      const t = window.setTimeout(() => searchRef.current?.focus(), 60);
      return () => {
        window.clearTimeout(t);
        document.removeEventListener("keydown", onKey);
        document.removeEventListener("mousedown", onClickOutside);
      };
    }
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onClickOutside);
    };
  }, [open, searchable]);

  const handleSelect = (val: string) => {
    onChange(val);
    setOpen(false);
    setQuery("");
  };

  return (
    <div ref={rootRef} className={cn("relative min-w-0", className)}>
      {label ? (
        <label htmlFor={triggerId} className="mb-1.5 block text-[12.5px] font-extrabold text-ink/75">
          {label}
        </label>
      ) : null}

      <button
        id={triggerId}
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        onClick={() => {
          setOpen((v) => !v);
          setQuery("");
        }}
        className={cn(
          "press-pop flex min-h-[48px] w-full min-w-0 items-center gap-2.5 rounded-btn border-2 border-ink bg-paper px-3.5 py-2 text-right transition-colors",
          open ? "border-cobalt shadow-pop-sm" : "hover:bg-cream",
          disabled && "cursor-not-allowed opacity-55",
        )}
      >
        {selected?.image ? (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img src={selected.image} alt="" width={28} height={28} className="h-7 w-7 shrink-0 rounded-full border-2 border-ink bg-cream" />
        ) : selected?.icon ? (
          <span className="grid h-7 w-7 shrink-0 place-items-center rounded-[10px] border-2 border-ink bg-lime text-ink">
            {selected.icon}
          </span>
        ) : icon ? (
          <span className="grid h-7 w-7 shrink-0 place-items-center rounded-[10px] border-2 border-ink bg-butter text-ink">
            {icon}
          </span>
        ) : null}

        <span className="min-w-0 flex-1">
          <span className={cn("block truncate text-[15px] font-extrabold sm:text-[14px]", selected ? "text-ink" : "text-ink/55")}>
            {selected ? selected.label : placeholder}
          </span>
          {selected?.description ? (
            <span className="block truncate text-[11px] font-bold text-ink/60">{selected.description}</span>
          ) : null}
        </span>

        {selected?.badge ? (
          <span className="shrink-0 rounded-full border-2 border-ink bg-lime px-2 py-0.5 text-[10.5px] font-extrabold text-ink">
            {selected.badge}
          </span>
        ) : null}

        <ChevronDown
          className={cn("h-4.5 w-4.5 shrink-0 text-ink/70 transition-transform duration-200", open && "rotate-180 text-cobalt")}
          aria-hidden="true"
        />
      </button>

      <AnimatePresence>
        {open ? (
          <>
            {/* خلفية الموبايل */}
            <motion.button
              type="button"
              aria-label="إغلاق القائمة"
              onClick={() => setOpen(false)}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: reduce ? 0 : 0.16 }}
              className="fixed inset-0 z-[75] bg-ink/55 sm:hidden"
            />

            {/* القائمة: Bottom Sheet على الموبايل + Dropdown Popover على الديسكتوب */}
            <motion.div
              id={listId}
              role="listbox"
              aria-label={sheetTitle ?? label ?? placeholder}
              initial={reduce ? { opacity: 1 } : { opacity: 0, y: 12, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, y: 10, scale: 0.98 }}
              transition={{ duration: reduce ? 0 : 0.18, ease: "easeOut" }}
              className={cn(
                "pb-safe fixed inset-x-0 bottom-0 z-[80] flex max-h-[78dvh] flex-col overflow-hidden rounded-t-[26px] border-[3px] border-b-0 border-ink bg-cream shadow-pop-lg",
                "sm:absolute sm:inset-x-0 sm:bottom-auto sm:top-[calc(100%+8px)] sm:max-h-[340px] sm:rounded-card sm:border-b-[3px] sm:pb-0 sm:shadow-pop",
              )}
            >
              {/* رأس الموبايل */}
              <div className="flex flex-col border-b-2 border-ink/15 bg-butter px-4 pb-3 pt-2.5 sm:hidden">
                <span className="mx-auto mb-2.5 h-1.5 w-11 rounded-full bg-ink/25" aria-hidden="true" />
                <div className="flex items-center justify-between gap-2">
                  <p className="font-lalezar text-[20px] leading-none text-ink">{sheetTitle ?? label ?? placeholder}</p>
                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    aria-label="إغلاق"
                    className="grid h-9 w-9 place-items-center rounded-full border-2 border-ink bg-paper text-ink"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* حقل البحث */}
              {searchable ? (
                <div className="border-b-2 border-ink/15 bg-butter/70 p-2.5">
                  <label className="relative block">
                    <span className="sr-only">{searchPlaceholder}</span>
                    <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/60" aria-hidden="true" />
                    <input
                      ref={searchRef}
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder={searchPlaceholder}
                      className="min-h-[42px] w-full rounded-btn border-2 border-ink bg-paper pr-9 pl-8 text-[15px] font-bold text-ink outline-none placeholder:text-ink/55 focus:border-cobalt sm:min-h-[38px] sm:text-[13px]"
                    />
                    {query ? (
                      <button
                        type="button"
                        onClick={() => setQuery("")}
                        aria-label="مسح البحث"
                        className="absolute left-2 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-full text-ink/65 hover:bg-butter"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    ) : null}
                  </label>
                </div>
              ) : null}

              {/* العناصر */}
              <div className="flex-1 overflow-y-auto p-2">
                {filtered.length === 0 ? (
                  <p className="px-3 py-6 text-center text-[13px] font-bold text-ink/60">{emptyText}</p>
                ) : (
                  grouped.map(([groupName, groupItems]) => (
                    <div key={groupName || "all"} className="mb-1.5 last:mb-0">
                      {groupName ? (
                        <p className="sticky top-0 z-10 mb-1 rounded-btn bg-butter/95 px-2.5 py-1 text-[11px] font-extrabold text-cobalt backdrop-blur-sm">
                          {groupName}
                        </p>
                      ) : null}
                      <div className="flex flex-col gap-1">
                        {groupItems.map((opt) => {
                          const isSelected = opt.value === value;
                          return (
                            <button
                              key={opt.value}
                              type="button"
                              role="option"
                              aria-selected={isSelected}
                              onClick={() => handleSelect(opt.value)}
                              className={cn(
                                "flex min-h-[46px] w-full items-center gap-2.5 rounded-btn border-2 px-3 py-2 text-right transition-colors",
                                isSelected
                                  ? "border-ink bg-lime text-ink shadow-pop-sm"
                                  : "border-transparent bg-paper text-ink hover:border-ink/30 hover:bg-butter/60",
                              )}
                            >
                              {opt.image ? (
                                /* eslint-disable-next-line @next/next/no-img-element */
                                <img src={opt.image} alt="" width={30} height={30} className="h-7.5 w-7.5 shrink-0 rounded-full border-2 border-ink bg-cream" />
                              ) : opt.icon ? (
                                <span className="grid h-7.5 w-7.5 shrink-0 place-items-center rounded-[10px] border-2 border-ink bg-cream text-ink">
                                  {opt.icon}
                                </span>
                              ) : null}
                              <span className="min-w-0 flex-1">
                                <span className="block truncate text-[14px] font-extrabold">{opt.label}</span>
                                {opt.description ? (
                                  <span className="block truncate text-[11px] font-bold text-ink/65">{opt.description}</span>
                                ) : null}
                              </span>
                              {opt.badge ? (
                                <span className="shrink-0 rounded-full border border-ink/35 bg-cream px-2 py-0.5 text-[10.5px] font-extrabold text-ink">
                                  {opt.badge}
                                </span>
                              ) : null}
                              {isSelected ? (
                                <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full border-2 border-ink bg-ink text-lime">
                                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                                </span>
                              ) : null}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </motion.div>
          </>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

/**
 * ChoiceCards — بطاقات اختيار سريعة ومبهجة للخيارات القليلة (النوع، الصف، الدور، نوع المنشور).
 */
export type ChoiceCardItem = {
  value: string;
  label: string;
  hint?: string;
  badge?: string;
  image?: string;
  icon?: ReactNode;
};

export function ChoiceCards({
  label,
  value,
  onChange,
  options,
  columns = 2,
  className,
}: {
  label?: string;
  value: string;
  onChange: (value: string) => void;
  options: readonly ChoiceCardItem[];
  columns?: 2 | 3;
  className?: string;
}) {
  return (
    <fieldset className={cn("min-w-0", className)}>
      {label ? <legend className="mb-1.5 text-[12.5px] font-extrabold text-ink/75">{label}</legend> : null}
      <div className={cn("grid gap-2", columns === 3 ? "grid-cols-3" : "grid-cols-2")}>
        {options.map((opt) => {
          const active = opt.value === value;
          const stacked = columns === 3;
          return (
            <button
              key={opt.value}
              type="button"
              aria-pressed={active}
              onClick={() => onChange(opt.value)}
              className={cn(
                "press-pop relative flex min-w-0 rounded-btn border-2 transition-colors",
                stacked
                  ? "min-h-[78px] flex-col items-center justify-center gap-1.5 px-1.5 py-2.5 text-center"
                  : "min-h-[56px] items-center gap-2.5 px-3 py-2 text-right",
                active
                  ? "border-ink bg-cobalt text-cream shadow-pop-sm"
                  : "border-ink/30 bg-paper text-ink hover:border-ink hover:bg-butter/60",
              )}
            >
              {opt.image ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={opt.image}
                  alt=""
                  width={34}
                  height={34}
                  className={cn("h-8.5 w-8.5 shrink-0 rounded-full border-2 bg-cream", active ? "border-lime" : "border-ink")}
                />
              ) : opt.icon ? (
                <span className={cn("grid h-8 w-8 shrink-0 place-items-center rounded-[10px] border-2 border-ink", active ? "bg-lime text-ink" : "bg-butter text-ink")}>
                  {opt.icon}
                </span>
              ) : opt.badge ? (
                <span className={cn("grid h-8 w-8 shrink-0 place-items-center rounded-[10px] border-2 border-ink font-lalezar text-[14px]", active ? "bg-lime text-ink" : "bg-butter text-ink")}>
                  {opt.badge}
                </span>
              ) : null}

              <span className={cn("min-w-0", !stacked && "flex-1")}>
                <span className={cn("block font-extrabold leading-tight", stacked ? "text-[12px] sm:text-[13px]" : "truncate text-[13.5px]")}>
                  {opt.label}
                </span>
                {opt.hint && !stacked ? (
                  <span className={cn("mt-0.5 block truncate text-[10.5px] font-bold", active ? "text-lime" : "text-ink/60")}>
                    {opt.hint}
                  </span>
                ) : null}
              </span>

              {active ? (
                <span
                  className={cn(
                    "grid h-5 w-5 shrink-0 place-items-center rounded-full border-2 border-ink bg-lime text-ink",
                    stacked && "absolute left-1.5 top-1.5 h-4.5 w-4.5",
                  )}
                >
                  <Check className="h-3 w-3" aria-hidden="true" />
                </span>
              ) : null}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

export default PopSelect;
