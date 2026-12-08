import { cn } from "@/lib/cn";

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

const SIZES: Record<ButtonSize, string> = {
  sm: "h-8 gap-1.5 px-3 text-sm",
  md: "h-10 gap-2 px-4 text-sm",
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
