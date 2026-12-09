import { cn } from "@/lib/utils";

// primary = the one main action on a screen. outline = the usual secondary. ghost = quiet tertiary.
// danger = destructive (decline, cancel, reject, suspend).
const variants = {
  primary: "bg-primary text-primary-foreground hover:bg-primary-hover",
  outline: "border border-field-border/60 bg-card text-foreground hover:border-field-border hover:bg-hover-tint",
  ghost: "text-muted hover:bg-hover-tint hover:text-foreground",
  danger: "border border-danger/30 bg-danger-soft text-danger hover:border-danger/60",
} as const;

export type ButtonVariant = keyof typeof variants;

export const buttonClass = (variant: ButtonVariant = "primary", className?: string) =>
  cn(
    "inline-flex h-9 items-center justify-center gap-2 rounded-full px-4 text-sm font-semibold whitespace-nowrap transition-colors select-none max-lg:h-11",
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
    "disabled:pointer-events-none disabled:opacity-50",
    variants[variant],
    className
  );

export function Button({
  className,
  variant = "primary",
  type = "button",
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: ButtonVariant }) {
  return <button type={type} className={buttonClass(variant, className)} {...props} />;
}
