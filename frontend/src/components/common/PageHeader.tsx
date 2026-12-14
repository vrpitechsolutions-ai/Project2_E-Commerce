import type { ReactNode } from "react";

export interface PageHeaderProps {
  breadcrumb?: string;
  title: string;
  subtitle?: string;
  action?: ReactNode;
}

export function PageHeader({ breadcrumb, title, subtitle, action }: PageHeaderProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4">
      <div>
        {breadcrumb && (
          <p className="text-xs font-medium text-[#7684a8]">{breadcrumb}</p>
        )}
        <h1 className="mt-1 font-[family-name:var(--font-display)] text-2xl font-bold text-[#0b1c30] sm:text-3xl">
          {title}
        </h1>
        {subtitle && <p className="mt-0.5 text-xs text-[#7684a8]">{subtitle}</p>}
      </div>
      {action && <div className="flex items-center gap-3">{action}</div>}
    </div>
  );
}
