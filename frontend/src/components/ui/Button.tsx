import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/utils/helpers";

export type ButtonVariant = "primary" | "secondary" | "outline" | "ghost" | "danger";
export type ButtonSize = "sm" | "md" | "lg";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    "bg-gradient-to-r from-[#d4af5a] to-[#e4c170] text-[#0b1c30] shadow-sm hover:brightness-95",
  secondary: "bg-[#0b1c30] text-[#ffdf9e] hover:bg-[#152a4a]",
  outline:
    "border border-[#c5c6cf] bg-white text-[#0b1c30] hover:bg-[#eff4ff]",
  ghost: "bg-transparent text-[#45464e] hover:bg-[#eff4ff] hover:text-[#0b1c30]",
  danger: "bg-[#ffdad6] text-[#ba1a1a] hover:brightness-95",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: "px-3 py-1.5 text-[11px]",
  md: "px-4 py-2.5 text-xs",
  lg: "px-6 py-3 text-xs",
};

export function Button({
  variant = "primary",
  size = "md",
  loading = false,
  leftIcon,
  rightIcon,
  className,
  disabled,
  children,
  type = "button",
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-full font-bold transition disabled:cursor-not-allowed disabled:opacity-60",
        VARIANT_CLASSES[variant],
        SIZE_CLASSES[size],
        className
      )}
      {...rest}
    >
      {leftIcon}
      <span>{loading ? "Processing..." : children}</span>
      {rightIcon}
    </button>
  );
}
