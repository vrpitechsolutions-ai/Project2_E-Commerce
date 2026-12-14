import { cn } from "@/utils/helpers";

export interface LoaderProps {
  label?: string;
  fullScreen?: boolean;
  className?: string;
}

export function Loader({ label = "Loading...", fullScreen = false, className }: LoaderProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center gap-3 text-xs font-medium text-[#7684a8]",
        fullScreen ? "min-h-screen bg-[#f8f9ff]" : "py-12",
        className
      )}
    >
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#c5c6cf] border-t-[#0b1c30]" />
      {label && <span>{label}</span>}
    </div>
  );
}
