import {
  ArrowRight,
  CreditCard,
  Gift,
  Plane,
  Smartphone,
  Tv,
} from "lucide-react";
import Notice from "../../../components/ui/Notice";
import { useNotice } from "../../../hooks/useNotice";
import { useNavigate } from "react-router-dom";
import { ROUTES } from "../../../utils/constants";
import Notice from "../../../components/ui/Notice";
import { useNotice } from "../../../hooks/useNotice";
import { ROUTES } from "../../../utils/constants";
import {  useNavigate } from "react-router-dom";


const services = [
  {
    label: "Recharge",
    description: "Mobile & Fastag",
    icon: Smartphone,
  },
  {
    label: "Tickets",
    description: "Aviation & Events",
    icon: Plane,
    route: ROUTES.flights,

  },
  {
    label: "OTT",
    description: "Entertainment",
    icon: Tv,
  },
  {
    label: "Credit Cards",
    description: "Sovereign Metal",
    icon: CreditCard,
    badge: "Bill Due",
  },
  {
    label: "Gift Cards",
    description: "Luxury Boutiques",
    icon: Gift,
  },
];

export default function QuickActions() {
  const { message, show } = useNotice();

  const navigate = useNavigate();
  const { message, show } = useNotice();
  const navigate = useNavigate();

  return (
    <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white p-2.5 shadow-sm min-[240px]:p-4 min-[360px]:p-5 sm:p-6">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <h2 className="font-display text-base font-bold text-[#101B30] [overflow-wrap:anywhere] sm:text-lg">
            Quick Services &amp; Utilities
            Quick Services & Utilities
          </h2>

          <p className="mt-1 text-xs text-gray-500 [overflow-wrap:anywhere]">
            Instant concierge fulfillment and lifestyle billings
          </p>
        </div>

        <button
          type="button"
          className="flex max-w-full shrink-0 items-center gap-1 text-xs font-semibold text-[#9B813F] hover:underline"
        >
          View All (18)
          <ArrowRight size={14} />
        </button>
      </div>

      <div className="grid grid-cols-1 gap-3 min-[300px]:grid-cols-2 sm:grid-cols-3 lg:grid-cols-5">
        {services.map(({ label, description, icon: Icon, badge }) => (
          <button
            key={label}
            type="button"
            onClick={() => show(`${label} is coming soon.`)}
        {services.map(({ label, description, icon: Icon, badge, route }) => (
          <button
            key={label}
            type="button"
            onClick={() => (label === "OTT" ? navigate(ROUTES.ott) : show(`${label} is coming soon.`))}
            onClick={() => (route ? navigate(route) : show(`${label} is coming soon.`))}
            className="relative flex min-h-[130px] min-w-0 flex-col items-center justify-center rounded-xl border border-gray-200 bg-white px-2 py-4 text-center transition hover:border-[#C6A15B] hover:bg-[#FCFAF5]"
          >
            {badge && (
              <span className="absolute -top-2 rounded-full bg-[#E8B844] px-2 py-1 text-[9px] font-bold text-white">
                {badge}
              </span>
            )}

            <span className="mb-3 flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-gray-200 bg-[#F4F6FC] text-[#172A4A]">
              <Icon size={23} strokeWidth={1.8} />
            </span>

            <span className="w-full truncate text-xs font-semibold text-[#101B30]">
              {label}
            </span>

            <span className="mt-1 w-full truncate text-[10px] text-gray-500">
              {description}
            </span>
          </button>
        ))}
      </div>
      <Notice message={message} />
    </section>
  );
}
