import type { ReactNode } from "react";
import FieldError from "./FieldError";

interface FieldProps {
  label: string;
  htmlFor?: string;
  aside?: ReactNode;
  error?: string;
  children: ReactNode;
}

export default function Field({ label, htmlFor, aside, error, children }: FieldProps) {
  return (
    <div>
      <div className="mb-2.5 flex items-center justify-between">
        <label htmlFor={htmlFor} className="text-base font-semibold text-slate-700">
          {label}
        </label>
        {aside}
      </div>
      {children}
      <FieldError message={error} />
    </div>
  );
}