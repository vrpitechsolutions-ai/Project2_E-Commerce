import { useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import { useOutsideClick } from "@/hooks/useOutsideClick";
import type { SelectOption } from "@/types/common.types";
import { cn } from "@/utils/helpers";

export interface DropdownProps<T extends string = string> {
  label?: string;
  value: T;
  options: SelectOption<T>[];
  onChange: (value: T) => void;
  className?: string;
}

export function Dropdown<T extends string = string>({
  label,
  value,
  options,
  onChange,
  className,
}: DropdownProps<T>) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);
  useOutsideClick(containerRef, () => setOpen(false), open);

  const selected = options.find((opt) => opt.value === value);

  return (
    <div ref={containerRef} className={cn("relative", className)}>
      {label && (
        <span className="mb-1.5 block text-[10px] font-bold uppercase tracking-wider text-[#45464e]">
          {label}
        </span>
      )}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="flex w-full items-center justify-between gap-2 rounded-xl border border-[#c5c6cf] bg-[#f8f9ff] px-3.5 py-2 text-xs font-medium text-[#0b1c30] hover:border-[#0b1c30]"
      >
        <span className="truncate">{selected?.label ?? value}</span>
        <ChevronDown className="h-3.5 w-3.5 shrink-0 text-[#7684a8]" />
      </button>

      {open && (
        <div className="absolute right-0 z-40 mt-1.5 min-w-full rounded-xl border border-[#c5c6cf]/70 bg-white py-1 shadow-xl">
          {options.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => {
                onChange(opt.value);
                setOpen(false);
              }}
              className={cn(
                "flex w-full items-center px-3.5 py-2 text-left text-xs transition hover:bg-[#eff4ff]",
                opt.value === value
                  ? "font-bold text-[#0b1c30] bg-[#f8f9ff]"
                  : "text-[#45464e]"
              )}
            >
              {opt.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
