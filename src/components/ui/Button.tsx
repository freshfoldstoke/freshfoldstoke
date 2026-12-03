"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

type ButtonVariant = "primary" | "secondary";
type ButtonSize = "sm" | "md" | "lg";

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** `primary` = teal, `secondary` = navy */
  variant?: ButtonVariant;
  size?: ButtonSize;
}

const baseStyles =
  "inline-flex items-center justify-center gap-2 rounded-full font-semibold tracking-wide " +
  "transition-all duration-200 ease-out will-change-transform active:scale-[0.98] " +
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-bg " +
  "disabled:pointer-events-none disabled:opacity-60";

const variantStyles: Record<ButtonVariant, string> = {
  primary:
    "bg-teal text-white shadow-lg shadow-teal/30 hover:bg-teal-dark " +
    "hover:-translate-y-0.5 hover:shadow-xl hover:shadow-teal/40 focus-visible:ring-teal",
  secondary:
    "bg-navy text-white shadow-lg shadow-navy/20 hover:bg-navy-light " +
    "hover:-translate-y-0.5 hover:shadow-xl hover:shadow-navy/30 focus-visible:ring-navy",
};

const sizeStyles: Record<ButtonSize, string> = {
  sm: "h-9 px-4 text-sm",
  md: "h-11 px-6 text-base",
  lg: "h-12 px-8 text-lg",
};

/**
 * Premium, reusable button.
 * Rounded corners, subtle lift + shadow on hover, teal/navy variants.
 */
export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", type = "button", ...props }, ref) => {
    return (
      <button
        ref={ref}
        type={type}
        className={cn(
          baseStyles,
          variantStyles[variant],
          sizeStyles[size],
          className,
        )}
        {...props}
      />
    );
  },
);

Button.displayName = "Button";
