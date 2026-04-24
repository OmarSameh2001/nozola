import { HTMLAttributes } from "react";

type Variant = "default" | "primary" | "success" | "danger" | "warning" | "muted";

const variantClass: Record<Variant, string> = {
  default: "bg-surface text-foreground border border-border",
  primary: "bg-primary/10 text-primary border border-primary/20",
  success: "bg-success/10 text-success border border-success/20",
  danger: "bg-danger/10 text-danger border border-danger/20",
  warning: "bg-warning/10 text-warning border border-warning/20",
  muted: "bg-background text-muted border border-border",
};

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: Variant;
}

export default function Badge({
  variant = "default",
  className = "",
  ...props
}: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1 px-2 py-0.5 text-xs font-medium rounded-full ${variantClass[variant]} ${className}`}
      {...props}
    />
  );
}
