import { cn } from "@/lib/cn";

const HIT = "relative pointer-coarse:after:absolute pointer-coarse:after:content-['']";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";
export type ButtonSize = "sm" | "md";

const VARIANTS: Record<ButtonVariant, string> = {
  primary:
    "bg-primary-solid text-on-primary shadow-raised hover:bg-primary-solid-hover",
  secondary:
    "border border-border-subtle bg-surface-raised text-foreground hover:border-border-strong hover:bg-surface-sunken",
  ghost: "text-text-muted hover:bg-surface-raised hover:text-foreground",
  danger: "bg-danger-solid text-on-danger hover:brightness-90",
};

// On touch screens an invisible ::after stretches the hit area to 44px without changing the look.
const SIZES: Record<ButtonSize, string> = {
  sm: `h-8 gap-1.5 px-3 text-sm ${HIT} pointer-coarse:after:-inset-y-1.5 pointer-coarse:after:inset-x-0`,
  md: `h-10 gap-2 px-4 text-sm ${HIT} pointer-coarse:after:-inset-y-0.5 pointer-coarse:after:inset-x-0`,
};

/** Shared class string so links styled as buttons (e.g. EmptyState actions) match exactly. */
export function buttonClasses(
  variant: ButtonVariant = "primary",
  size: ButtonSize = "md",
  className?: string,
): string {
  return cn(
    "inline-flex items-center justify-center rounded-control font-medium whitespace-nowrap",
    "disabled:cursor-not-allowed disabled:opacity-60 aria-busy:cursor-progress",
    VARIANTS[variant],
    SIZES[size],
    className,
  );
}
