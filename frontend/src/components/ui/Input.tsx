import type { InputHTMLAttributes, ReactNode } from "react";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  leading?: ReactNode;
  trailing?: ReactNode;
}

export default function Input({ leading, trailing, className = "", ...props }: InputProps) {
  return (
    <div className="flex items-center rounded-xl border border-slate-300 bg-[#f6f8fe] transition focus-within:border-gold-500 focus-within:ring-2 focus-within:ring-gold-400/40">
      {leading}
      <input
        className={`w-full bg-transparent px-4 py-3 text-base outline-none placeholder:text-slate-400 ${className}`}
        {...props}
      />
      {trailing}
    </div>
  );
}
