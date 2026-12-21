"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Check, ChevronDown, Search, X } from "lucide-react";
import { cn } from "@/lib/utils";

export type SelectOption = { value: string; label: string; hint?: string; disabled?: boolean };

/**
 * قائمة اختيار احترافية: بحث للمحافظات، قائمة منسدلة على الكبير،
 * وBottom Sheet على الموبايل. دعم Arrow keys وEnter وEscape.
 */
export function SelectField({
  label,
  value,
  options,
  onChange,
  placeholder = "اختار",
  searchable = false,
  required = false,
  disabled = false,
  icon,
  name,
  className,
}: {
  label: string;
  value: string;
  options: readonly SelectOption[];
  onChange: (value: string) => void;
  placeholder?: string;
  searchable?: boolean;
  required?: boolean;
  disabled?: boolean;
  icon?: React.ReactNode;
  name?: string;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const reduce = useReducedMotion();
  const listId = useId();
  const labelId = useId();

  const selected = options.find((option) => option.value === value);
  const filtered = useMemo(() => {
    const normalized = query.trim().toLocaleLowerCase("ar-EG");
    if (!normalized) return options;
    return options.filter((option) =>
      `${option.label} ${option.hint ?? ""}`.toLocaleLowerCase("ar-EG").includes(normalized),
    );
  }, [options, query]);

  const close = (focusButton = true) => {
    setOpen(false);
    setQuery("");
    if (focusButton) buttonRef.current?.focus();
  };

  const choose = (option: SelectOption) => {
    if (option.disabled) return;
    onChange(option.value);
    close();
  };

  useEffect(() => {
    if (!open) return;
    const selectedIndex = Math.max(0, filtered.findIndex((option) => option.value === value));
    const timer = window.setTimeout(() => {
      setActiveIndex(selectedIndex);
      if (searchable) searchRef.current?.focus();
      else listRef.current?.focus();
    }, 40);

    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) close(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("pointerdown", onPointerDown);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, searchable]);

  useEffect(() => {
    const active = filtered[activeIndex];
    if (!active || !listRef.current) return;
    listRef.current
      .querySelector<HTMLElement>(`[data-value="${CSS.escape(active.value)}"]`)
      ?.scrollIntoView({ block: "nearest" });
  }, [activeIndex, filtered]);

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (!open) {
      if (["ArrowDown", "ArrowUp", "Enter", " "].includes(event.key)) {
        event.preventDefault();
        setOpen(true);
      }
      return;
    }
    if (event.key === "Escape") {
      event.preventDefault();
      close();
    } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const direction = event.key === "ArrowDown" ? 1 : -1;
      setActiveIndex((index) => (index + direction + filtered.length) % Math.max(filtered.length, 1));
    } else if (event.key === "Home" || event.key === "End") {
      event.preventDefault();
      setActiveIndex(event.key === "Home" ? 0 : Math.max(0, filtered.length - 1));
    } else if (event.key === "Enter") {
      event.preventDefault();
      const option = filtered[activeIndex];
      if (option) choose(option);
    }
  };

  const list = (
    <div
      ref={listRef}
      id={listId}
      role="listbox"
      aria-labelledby={labelId}
      tabIndex={-1}
      onKeyDown={onKeyDown}
      className="max-h-[min(340px,55dvh)] overflow-y-auto overscroll-contain p-2 outline-none sm:max-h-[300px]"
    >
      {filtered.length === 0 ? (
        <p className="px-3 py-6 text-center text-[13px] font-bold text-ink/60">مفيش نتائج مطابقة</p>
      ) : (
        filtered.map((option, index) => (
          <button
            key={option.value}
            type="button"
            role="option"
            aria-selected={option.value === value}
            data-value={option.value}
            disabled={option.disabled}
            onMouseEnter={() => setActiveIndex(index)}
            onClick={() => choose(option)}
            className={cn(
              "flex min-h-[46px] w-full items-center gap-3 rounded-btn border-2 px-3 py-2 text-right transition-colors",
              index === activeIndex ? "border-ink bg-butter" : "border-transparent",
              option.value === value && "bg-lime/40",
              option.disabled && "opacity-45",
            )}
          >
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[14px] font-extrabold text-ink">{option.label}</span>
              {option.hint ? <span className="block truncate text-[11.5px] font-semibold text-ink/60">{option.hint}</span> : null}
            </span>
            {option.value === value ? (
              <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full border-2 border-ink bg-lime text-ink">
                <Check className="h-3.5 w-3.5" strokeWidth={3} aria-hidden="true" />
              </span>
            ) : null}
          </button>
        ))
      )}
    </div>
  );

  return (
    <div ref={rootRef} className={cn("relative min-w-0", className)} onKeyDown={!open ? onKeyDown : undefined}>
      <span id={labelId} className="mb-1.5 block text-[12.5px] font-extrabold text-ink/75">
        {label}
        {required ? <span className="text-vermilion"> *</span> : null}
      </span>
      {name ? <input type="hidden" name={name} value={value} required={required} /> : null}
      <button
        ref={buttonRef}
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        aria-labelledby={labelId}
        onClick={() => setOpen((current) => !current)}
        onKeyDown={onKeyDown}
        className={cn(
          "flex min-h-[50px] w-full items-center gap-2.5 rounded-btn border-2 border-ink bg-paper px-3.5 text-right shadow-pop-sm transition-colors",
          open ? "border-cobalt" : "hover:bg-butter/60",
          disabled && "cursor-not-allowed opacity-55",
        )}
      >
        {icon ? <span className="shrink-0 text-cobalt">{icon}</span> : null}
        <span className={cn("min-w-0 flex-1 truncate text-[14.5px] font-extrabold", selected ? "text-ink" : "text-ink/55")}>
          {selected?.label ?? placeholder}
        </span>
        <ChevronDown className={cn("h-4.5 w-4.5 shrink-0 text-ink transition-transform", open && "rotate-180")} aria-hidden="true" />
      </button>

      <AnimatePresence>
        {open ? (
          <>
            <motion.button
              type="button"
              aria-label="إغلاق القائمة"
              tabIndex={-1}
              className="fixed inset-0 z-[80] cursor-default bg-ink/45 sm:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => close()}
            />
            <motion.div
              initial={reduce ? { opacity: 1 } : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, y: 12 }}
              transition={{ duration: 0.18 }}
              className="fixed inset-x-0 bottom-0 z-[90] overflow-hidden rounded-t-[26px] border-[3px] border-b-0 border-ink bg-cream shadow-pop-lg sm:absolute sm:inset-x-auto sm:bottom-auto sm:left-0 sm:right-0 sm:top-[calc(100%+8px)] sm:z-50 sm:rounded-card sm:border-b-[3px]"
            >
              <div className="flex items-center gap-2 border-b-2 border-dashed border-ink/15 px-4 py-3">
                <span className="min-w-0 flex-1 truncate font-lalezar text-[18px] text-ink">{label}</span>
                <button type="button" onClick={() => close()} aria-label="إغلاق" className="grid h-9 w-9 place-items-center rounded-full border-2 border-ink bg-paper text-ink">
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
              {searchable ? (
                <div className="relative border-b-2 border-dashed border-ink/15 p-3">
                  <Search className="pointer-events-none absolute right-6 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/60" aria-hidden="true" />
                  <input
                    ref={searchRef}
                    value={query}
                    onChange={(event) => {
                      setQuery(event.target.value);
                      setActiveIndex(0);
                    }}
                    onKeyDown={onKeyDown}
                    placeholder="اكتب اسم المحافظة…"
                    className="min-h-[44px] w-full rounded-btn border-2 border-ink bg-paper pr-10 pl-3 text-[16px] font-semibold text-ink outline-none focus:border-cobalt sm:text-[14px]"
                  />
                </div>
              ) : null}
              {list}
            </motion.div>
          </>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

export default SelectField;
