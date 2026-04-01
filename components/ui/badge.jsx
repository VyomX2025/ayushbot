import { cva } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-semibold",
  {
    variants: {
      variant: {
        default: "border-cyan-300/40 bg-cyan-400/20 text-cyan-100",
        success: "border-emerald-300/40 bg-emerald-400/20 text-emerald-100",
        warning: "border-amber-300/40 bg-amber-400/20 text-amber-100",
        danger: "border-rose-300/40 bg-rose-400/20 text-rose-100",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export function Badge({ className, variant, ...props }) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}
