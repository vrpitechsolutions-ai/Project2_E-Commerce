import { type ReactNode, useEffect } from "react";
import { X } from "lucide-react";
import { cn } from "@/utils/helpers";

export interface ModalProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  subtitle?: string;
  icon?: ReactNode;
  children: ReactNode;
  maxWidthClass?: string;
}

export function Modal({
  open,
  onClose,
  title,
  subtitle,
  icon,
  children,
  maxWidthClass = "max-w-lg",
}: ModalProps) {
  useEffect(() => {
    if (!open) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-[#000105]/70 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
    >
      <div
        className={cn(
          "w-full rounded-3xl border border-[#7684a8]/30 bg-white p-6 shadow-2xl",
          maxWidthClass
        )}
      >
        {(title || subtitle) && (
          <div className="mb-4 flex items-center justify-between border-b border-[#eff4ff] pb-4">
            <div className="flex items-center gap-2.5">
              {icon && (
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0b1c30] text-[#ffdf9e]">
                  {icon}
                </div>
              )}
              <div>
                {title && (
                  <h2 className="font-[family-name:var(--font-display)] text-base font-bold text-[#0b1c30]">
                    {title}
                  </h2>
                )}
                {subtitle && <p className="text-[11px] text-[#7684a8]">{subtitle}</p>}
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-1.5 text-[#7684a8] hover:bg-[#eff4ff] hover:text-[#0b1c30]"
              aria-label="Close dialog"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        )}
        {children}
      </div>
    </div>
  );
}
