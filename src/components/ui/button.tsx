import { type ButtonHTMLAttributes, forwardRef } from "react";
import { cn } from "../../lib/utils";

const variants = {
  default:
    "bg-primary text-primary-foreground shadow-sm hover:opacity-95 focus-visible:ring-2 focus-visible:ring-ring",
  secondary:
    "bg-white text-foreground shadow-sm ring-1 ring-border hover:bg-slate-50 focus-visible:ring-2 focus-visible:ring-ring",
  ghost: "bg-transparent text-foreground hover:bg-slate-100",
};

const sizes = {
  default: "h-10 px-4 py-2",
  sm: "h-9 px-3 text-sm",
};

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: keyof typeof variants;
  size?: keyof typeof sizes;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "default", size = "default", ...props }, ref) => (
    <button
      ref={ref}
      className={cn(
        "inline-flex items-center justify-center rounded-md font-medium transition focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50",
        variants[variant],
        sizes[size],
        className,
      )}
      {...props}
    />
  ),
);

Button.displayName = "Button";
