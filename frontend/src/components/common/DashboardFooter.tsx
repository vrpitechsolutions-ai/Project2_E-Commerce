export interface DashboardFooterProps {
  leftText?: string;
  rightText?: string;
  bgClassName?: string;
}

export default function DashboardFooter({
  leftText = "256-bit encryption • Secure payments • 24/7 concierge support",
  rightText = "RBI licensed custodian partner • Aura reserve disclosures",
  bgClassName = "",
}: DashboardFooterProps) {
  return (
    <footer
      className={`flex flex-col gap-2 [overflow-wrap:anywhere] border-t border-slate-200 px-2 py-4 text-xs uppercase tracking-wider text-slate-500 min-[240px]:px-3 min-[360px]:px-4 sm:px-8 md:flex-row md:justify-between ${bgClassName}`}
    >
      <p>{leftText}</p>
      <p>{rightText}</p>
    </footer>
  );
}
