import * as React from "react"
import { cn } from "@/lib/utils"

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "info" | "warning" | "error" | "critical"
}

export function Badge({ className, variant = "default", ...props }: BadgeProps) {
  return (
    <div
      className={cn(
        "inline-flex items-center rounded-sm border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
        {
          "border-transparent bg-primary text-primary-foreground hover:bg-primary/80": variant === "default",
          "border-transparent bg-blue-500/10 text-blue-500": variant === "info",
          "border-transparent bg-yellow-500/10 text-yellow-500": variant === "warning",
          "border-transparent bg-red-500/10 text-red-500": variant === "error",
          "border-transparent bg-red-900/40 text-red-400 border border-red-900": variant === "critical",
        },
        className
      )}
      {...props}
    />
  )
}
