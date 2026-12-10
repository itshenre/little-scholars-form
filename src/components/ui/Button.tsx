import * as React from "react"
import { cn } from "../../lib/utils"

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "default" | "outline" | "ghost";
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "default", ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(
          "inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-brand-accent)] focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none ring-offset-[var(--color-brand-bg)] h-10 py-2 px-4",
          variant === "default" && "bg-[var(--color-brand-primary)] text-white hover:bg-[var(--color-brand-primary)]/90",
          variant === "outline" && "border border-[var(--color-brand-primary)] bg-transparent hover:bg-[var(--color-brand-primary)]/10 text-[var(--color-brand-primary)]",
          variant === "ghost" && "hover:bg-[var(--color-brand-primary)]/10 hover:text-[var(--color-brand-primary)] text-[var(--color-brand-text)]",
          className
        )}
        {...props}
      />
    )
  }
)
Button.displayName = "Button"

export { Button }
