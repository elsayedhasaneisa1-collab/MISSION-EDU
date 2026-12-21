import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Reveal } from "@/components/ui/Reveal";

/**
 * SectionHeading — عنوان قسم بأسلوب Editorial Pop:
 * ملصق مائل (kicker) + عنوان Lalezar + سطر زخرفي Aref Ruqaa اختياري.
 */
export function SectionHeading({
  kicker,
  title,
  body,
  decorative,
  align = "start",
  tone = "lime",
  className,
  id,
}: {
  kicker?: string;
  title: ReactNode;
  body?: ReactNode;
  decorative?: string;
  align?: "start" | "center";
  tone?: "lime" | "vermilion" | "cobalt" | "tangerine";
  className?: string;
  id?: string;
}) {
  const toneClass = {
    lime: "bg-lime text-ink",
    vermilion: "bg-vermilion text-ink",
    cobalt: "bg-cobalt text-cream",
    tangerine: "bg-tangerine text-ink",
  }[tone];

  return (
    <div
      id={id}
      className={cn(
        "flex flex-col gap-4",
        align === "center" ? "items-center text-center" : "items-start",
        className,
      )}
    >
      {kicker ? (
        <Reveal>
          <span
            className={cn(
              "tilt-b inline-flex items-center gap-2 rounded-full border-2 border-ink px-4 py-1.5 text-[13px] font-extrabold shadow-pop-sm",
              toneClass,
            )}
          >
            <span className="inline-block h-2 w-2 rounded-full bg-current opacity-70" aria-hidden="true" />
            {kicker}
          </span>
        </Reveal>
      ) : null}

      <Reveal delay={0.06}>
        <h2
          className={cn(
            "font-lalezar text-[clamp(1.65rem,6.4vw,3.4rem)] leading-[1.15] text-ink",
            align === "center" && "mx-auto max-w-3xl",
          )}
        >
          {title}
        </h2>
      </Reveal>

      {decorative ? (
        <Reveal delay={0.1}>
          <p
            className={cn(
              "font-aref text-lg text-cobalt sm:text-xl",
              align === "center" && "mx-auto",
            )}
            lang="ar"
          >
            {decorative}
          </p>
        </Reveal>
      ) : null}

      {body ? (
        <Reveal delay={0.12}>
          <p
            className={cn(
              "max-w-2xl text-[15px] leading-[1.9] text-ink/78 sm:text-base",
              align === "center" && "mx-auto",
            )}
          >
            {body}
          </p>
        </Reveal>
      ) : null}
    </div>
  );
}

export default SectionHeading;
