import { cn } from "@/lib/utils";

export function Card({ className, ...props }) {
  return <div className={cn("glass-card rounded-2xl", className)} {...props} />;
}

export function CardHeader({ className, ...props }) {
  return <div className={cn("p-4 pb-2", className)} {...props} />;
}

export function CardTitle({ className, ...props }) {
  return <h3 className={cn("text-base font-semibold", className)} {...props} />;
}

export function CardDescription({ className, ...props }) {
  return <p className={cn("text-sm text-white/70", className)} {...props} />;
}

export function CardContent({ className, ...props }) {
  return <div className={cn("p-4 pt-2", className)} {...props} />;
}

export function CardFooter({ className, ...props }) {
  return <div className={cn("p-4 pt-2", className)} {...props} />;
}
