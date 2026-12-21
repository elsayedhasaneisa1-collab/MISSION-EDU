import Link from "next/link";
import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * أزرار الهوية: Pill واضحة، حد Ink 2–3px، ظل صلب بدون Blur،
 * وضغط بينزّل الزر 4px ويصغّر الظل (press-pop).
 */

export type ButtonVariant = "primary" | "lime" | "vermilion" | "ink" | "paper" | "ghost";
export type ButtonSize = "sm" | "md" | "lg";

const VARIANTS: Record<ButtonVariant, string> = {
  primary: "bg-cobalt text-cream border-ink shadow-pop hover:bg-cobalt-dark",
  lime: "bg-lime text-ink border-ink shadow-pop hover:bg-[#d6ff6a]",
  vermilion: "bg-vermilion text-ink border-ink shadow-pop hover:bg-[#ff6a4f]",
  ink: "bg-ink text-cream border-ink shadow-pop-lime hover:bg-[#1d1834]",
  paper: "bg-paper text-ink border-ink shadow-pop-sm hover:bg-butter",
  ghost: "bg-transparent text-ink border-ink/40 shadow-none hover:border-ink hover:bg-butter",
};

const SIZES: Record<ButtonSize, string> = {
  sm: "min-h-[38px] gap-1.5 px-3.5 py-1.5 text-[13px]",
  md: "min-h-[46px] gap-2 px-5 py-2.5 text-[15px]",
  lg: "min-h-[54px] gap-2.5 px-7 py-3 text-base sm:text-[17px]",
};

export function buttonClasses({
  variant = "primary",
  size = "md",
  shape = "pill",
  className,
}: {
  variant?: ButtonVariant;
  size?: ButtonSize;
  shape?: "pill" | "soft";
  className?: string;
} = {}) {
  return cn(
    "press-pop inline-flex select-none items-center justify-center border-[3px] font-extrabold leading-none tracking-tight",
    shape === "pill" ? "rounded-full" : "rounded-btn",
    VARIANTS[variant],
    SIZES[size],
    "disabled:cursor-not-allowed disabled:opacity-55 disabled:shadow-none",
    className,
  );
}

type Common = {
  variant?: ButtonVariant;
  size?: ButtonSize;
  shape?: "pill" | "soft";
  icon?: ReactNode;
  iconPosition?: "start" | "end";
  children: ReactNode;
  className?: string;
};

export function Button({
  variant,
  size,
  shape,
  icon,
  iconPosition = "end",
  children,
  className,
  type = "button",
  ...rest
}: Common & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button type={type} className={buttonClasses({ variant, size, shape, className })} {...rest}>
      {iconPosition === "start" && icon ? <span className="shrink-0">{icon}</span> : null}
      <span>{children}</span>
      {iconPosition === "end" && icon ? <span className="shrink-0">{icon}</span> : null}
    </button>
  );
}

export function ButtonLink({
  variant,
  size,
  shape,
  icon,
  iconPosition = "end",
  children,
  className,
  href,
  ...rest
}: Common & { href: string } & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href">) {
  const classes = buttonClasses({ variant, size, shape, className });
  const inner = (
    <>
      {iconPosition === "start" && icon ? <span className="shrink-0">{icon}</span> : null}
      <span>{children}</span>
      {iconPosition === "end" && icon ? <span className="shrink-0">{icon}</span> : null}
    </>
  );

  if (href.startsWith("http") || href.startsWith("mailto:") || href.startsWith("tel:")) {
    return (
      <a
        href={href}
        className={classes}
        target={href.startsWith("http") ? "_blank" : undefined}
        rel={href.startsWith("http") ? "noreferrer noopener" : undefined}
        {...rest}
      >
        {inner}
      </a>
    );
  }

  return (
    <Link href={href} className={classes} {...rest}>
      {inner}
    </Link>
  );
}
