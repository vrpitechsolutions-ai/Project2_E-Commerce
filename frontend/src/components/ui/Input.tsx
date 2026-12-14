import { forwardRef, type InputHTMLAttributes, type ReactNode } from "react";
import { cn } from "@/utils/helpers";

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
  leftAdornment?: ReactNode;
  rightAdornment?: ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { label, error, hint, leftAdornment, rightAdornment, className, id, ...rest },
  ref
) {
  const inputId = id ?? rest.name;

  return (
    <div className="w-full">
      {label && (
        <label
          htmlFor={inputId}
          className="mb-1.5 block text-[10px] font-bold uppercase tracking-wider text-[#45464e]"
        >
          {label}
        </label>
      )}
      <div className="relative">
        {leftAdornment && (
          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#7684a8]">
            {leftAdornment}
          </span>
        )}
        <input
          ref={ref}
          id={inputId}
          className={cn(
            "w-full rounded-xl border bg-[#f8f9ff] px-3.5 py-2.5 text-xs text-[#0b1c30] outline-none transition focus:border-[#0b1c30]",
            error ? "border-[#e5484d]" : "border-[#c5c6cf]",
            leftAdornment ? "pl-10" : undefined,
            rightAdornment ? "pr-10" : undefined,
            className
          )}
          {...rest}
        />
        {rightAdornment && (
          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[#7684a8]">
            {rightAdornment}
          </span>
        )}
      </div>
      {error && <p className="mt-1 text-[11px] font-medium text-[#ba1a1a]">{error}</p>}
      {!error && hint && <p className="mt-1 text-[11px] text-[#7684a8]">{hint}</p>}
    </div>
  );
});
