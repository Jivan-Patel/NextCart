import { cn } from "@/lib/utils";

export type ButtonVariant = "primary" | "outline" | "ghost" | "danger" | "shell";
export type ButtonSize = "sm" | "md" | "lg" | "icon";

const variants: Record<ButtonVariant, string> = {
  primary:
    "bg-brand text-on-brand shadow-[0_10px_24px_-10px_rgba(31,78,61,0.5)] hover:bg-brand-strong active:scale-[0.98]",
  outline:
    "border border-line-strong bg-surface text-ink backdrop-blur-md hover:border-brand hover:bg-elevated hover:text-brand",
  ghost: "bg-transparent text-muted hover:bg-surface-soft hover:text-ink",
  danger: "tone-danger hover:opacity-90",
  shell:
    "border border-white/35 bg-white/18 text-white backdrop-blur-md hover:bg-white/28",
};

const sizes: Record<ButtonSize, string> = {
  sm: "h-8 px-3.5 text-xs",
  md: "h-10 px-4 text-sm",
  lg: "h-12 px-6 text-sm",
  icon: "h-10 w-10",
};

export function buttonStyles(
  variant: ButtonVariant = "primary",
  size: ButtonSize = "md",
  className?: string,
) {
  return cn(
    "inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-50",
    variants[variant],
    sizes[size],
    className,
  );
}

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
};

export function Button({ variant = "primary", size = "md", className, ...props }: ButtonProps) {
  return <button className={buttonStyles(variant, size, className)} {...props} />;
}
