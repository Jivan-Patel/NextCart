import { cn } from "@/lib/utils";

type Tone = "neutral" | "brand" | "ochre" | "success" | "warning" | "danger";

const tones: Record<Tone, string> = {
  neutral: "tone-stone",
  brand: "tone-brand",
  ochre: "tone-ochre",
  success: "tone-success",
  warning: "tone-warning",
  danger: "tone-danger",
};

export function Badge({
  children,
  tone = "neutral",
  className,
}: {
  children: React.ReactNode;
  tone?: Tone;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[0.6875rem] font-bold uppercase tracking-[0.08em] backdrop-blur-sm",
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
