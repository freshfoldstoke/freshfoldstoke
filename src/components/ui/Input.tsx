import * as React from "react";
import { cn } from "@/lib/utils";

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

/**
 * Basic form input with optional label + error message.
 * (Placeholder scaffold — styling shared with the Button component.)
 */
export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, error, id, ...props }, ref) => {
    return (
      <div className="w-full">
        {label && (
          <label
            htmlFor={id}
            className="mb-1.5 block text-sm font-medium text-navy"
          >
            {label}
          </label>
        )}
        <input
          id={id}
          ref={ref}
          className={cn(
            "h-11 w-full rounded-xl border border-navy/15 bg-white px-4 text-navy",
            "placeholder:text-navy/40 transition-colors",
            "focus:border-teal focus:outline-none focus:ring-2 focus:ring-teal/30",
            error &&
              "border-red-400 focus:border-red-400 focus:ring-red-200",
            className,
          )}
          {...props}
        />
        {error && <p className="mt-1 text-sm text-red-500">{error}</p>}
      </div>
    );
  },
);

Input.displayName = "Input";
