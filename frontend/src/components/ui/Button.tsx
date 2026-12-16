import type { ButtonHTMLAttributes } from "react";

export const buttonClass =
  "flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-gold-500 to-gold-300 py-4 text-xl font-bold text-ink shadow-[0_10px_25px_-8px_rgba(207,166,77,0.7)] transition hover:brightness-105 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink disabled:opacity-60";

export default function Button({ className = "", ...props }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button className={`${buttonClass} ${className}`} {...props} />;
}
