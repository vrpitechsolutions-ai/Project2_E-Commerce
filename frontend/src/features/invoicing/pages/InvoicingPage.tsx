import { useMemo, useState } from "react";
import { Smartphone, Tv } from "lucide-react";
import Notice from "../../../components/ui/Notice";
import { useNotice } from "../../../hooks/useNotice";
import { formatINR } from "../../../utils/formatters";
import CheckoutSummary from "../components/CheckoutSummary";
import SubscriberDetails from "../components/SubscriberDetails";
import TariffPlans from "../components/TariffPlans";
import {
  DEFAULT_REBATE_CODE,
  INITIAL_SUBSCRIBER_LINES,
  SERVICE_OPERATORS,
  SETTLEMENT_SOURCES,
  TARIFF_PLANS,
  type PlanCategory,
  type PlanSort,
  type ServiceMode,
  type SubscriberLine,
} from "../data/invoicingData";

export default function InvoicingPage() {
  const { message, show } = useNotice();
  const [lines, setLines] = useState<SubscriberLine[]>(INITIAL_SUBSCRIBER_LINES);
  const [selectedLineId, setSelectedLineId] = useState<string>(INITIAL_SUBSCRIBER_LINES[0].id);
  const [mode, setMode] = useState<ServiceMode>("mobile");
  const [identifierInput, setIdentifierInput] = useState<string>(
    INITIAL_SUBSCRIBER_LINES[0].identifier
  );
  const [operatorInfo, setOperatorInfo] = useState({
    operator: INITIAL_SUBSCRIBER_LINES[0].operator,
    operatorShort: INITIAL_SUBSCRIBER_LINES[0].operatorShort,
    circle: INITIAL_SUBSCRIBER_LINES[0].circle,
    shortOperator: INITIAL_SUBSCRIBER_LINES[0].shortOperator,
  });

  const [activeCategory, setActiveCategory] = useState<PlanCategory | "All">("Popular (Trending)");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<PlanSort>("High Validity");
  const [selectedPlanId, setSelectedPlanId] = useState<string>(TARIFF_PLANS[0].id);

  const [rebateCode, setRebateCode] = useState(DEFAULT_REBATE_CODE);
  const [rebateApplied, setRebateApplied] = useState(true);
  const [selectedSourceId, setSelectedSourceId] = useState(SETTLEMENT_SOURCES[0].id);

  const modePlans = useMemo(
    () => TARIFF_PLANS.filter((plan) => plan.mode === mode),
    [mode]
  );

  const visiblePlans = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const filtered = modePlans.filter((plan) => {
      if (activeCategory !== "All" && plan.category !== activeCategory) {
        return false;
      }
      if (!query) return true;
      const searchable = [
        String(plan.price),
        plan.validityLabel,
        plan.footerNote,
        ...plan.badges.map((b) => b.label),
        ...plan.specs.map((s) => s.text),
      ]
        .join(" ")
        .toLowerCase();
      return searchable.includes(query);
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === "Lowest Price") return a.price - b.price;
      if (sortBy === "5G Speed") return Number(b.is5G) - Number(a.is5G) || b.price - a.price;
      return b.validityDays - a.validityDays;
    });
  }, [activeCategory, modePlans, searchQuery, sortBy]);

  const selectedPlan = useMemo(
    () =>
      modePlans.find((plan) => plan.id === selectedPlanId) ??
      visiblePlans[0] ??
      modePlans[0],
    [modePlans, selectedPlanId, visiblePlans]
  );

  function switchMode(nextMode: ServiceMode) {
    setMode(nextMode);
    setActiveCategory("All");
    const matchingLine = lines.find((line) => line.mode === nextMode);
    if (matchingLine) {
      setSelectedLineId(matchingLine.id);
      setIdentifierInput(matchingLine.identifier);
      setOperatorInfo({
        operator: matchingLine.operator,
        operatorShort: matchingLine.operatorShort,
        circle: matchingLine.circle,
        shortOperator: matchingLine.shortOperator,
      });
    } else {
      const op = SERVICE_OPERATORS[nextMode][0];
      setOperatorInfo(op);
    }

    const firstPlan = TARIFF_PLANS.find((plan) => plan.mode === nextMode);
    if (firstPlan) setSelectedPlanId(firstPlan.id);
  }

  function handleSelectLine(line: SubscriberLine) {
    setSelectedLineId(line.id);
    setIdentifierInput(line.identifier);
    setOperatorInfo({
      operator: line.operator,
      operatorShort: line.operatorShort,
      circle: line.circle,
      shortOperator: line.shortOperator,
    });
    if (line.mode !== mode) {
      setMode(line.mode);
      setActiveCategory("All");
      const firstPlan = TARIFF_PLANS.find((plan) => plan.mode === line.mode);
      if (firstPlan) setSelectedPlanId(firstPlan.id);
    }
  }

  function handleChangeOperator() {
    const options = SERVICE_OPERATORS[mode];
    const currentIndex = options.findIndex((op) => op.operator === operatorInfo.operator);
    const next = options[(currentIndex + 1) % options.length];
    setOperatorInfo(next);
  }

  function handleAddLine(label: string, identifier: string, lineMode: ServiceMode) {
    const op = SERVICE_OPERATORS[lineMode][0];
    const newLine: SubscriberLine = {
      id: `line-${Date.now()}`,
      label,
      identifier,
      mode: lineMode,
      ...op,
      icon: lineMode === "dth" ? "tv" : "smartphone",
    };
    setLines((prev) => [...prev, newLine]);
    handleSelectLine(newLine);
    show(`Added "${label}" to registered executive lines.`);
  }

  function handleToggleRebate() {
    if (rebateApplied) {
      setRebateApplied(false);
      setRebateCode("");
      return;
    }
    if (!rebateCode.trim()) {
      setRebateCode(DEFAULT_REBATE_CODE);
    }
    setRebateApplied(true);
  }

  function handlePay(netAmount: number) {
    const source = SETTLEMENT_SOURCES.find((item) => item.id === selectedSourceId);
    show(
      `Recharge of ${formatINR(netAmount)} initiated for ${identifierInput} via ${
        source?.name ?? "Aureus Sovereign Escrow"
      }.`
    );
  }

  return (
    <div>
      <div>
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-sm font-medium text-slate-600"
        >
          <span>Home</span>
          <span aria-hidden="true">›</span>
          <span>Marketplace &amp; Concierge</span>
          <span aria-hidden="true">›</span>
          <span className="font-semibold text-ink">Recharges &amp; Utilities</span>
        </nav>

        <div className="mt-2 flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="min-w-0 lg:flex-1">
            <h1 className="font-display text-lg font-semibold leading-snug tracking-tight text-ink break-words min-[260px]:text-xl min-[320px]:text-2xl min-[360px]:text-3xl sm:text-4xl">
              Recharges &amp; Telecom Privileges
            </h1>
            <p className="mt-1 max-w-2xl text-xs leading-relaxed text-slate-600 break-words min-[260px]:text-sm min-[360px]:text-base">
              Instant zero-fee recharge for ultra-high bandwidth lines, satellite
              roaming, and DTH connections.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Recharge service type"
            className="flex w-full max-w-full flex-col gap-1 self-start rounded-2xl border border-slate-200 bg-white p-1.5 shadow-sm min-[300px]:w-auto min-[300px]:shrink-0 min-[300px]:flex-row min-[300px]:flex-nowrap min-[320px]:rounded-full"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === "mobile"}
              onClick={() => switchMode("mobile")}
              className={`flex w-full items-center justify-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold transition min-[300px]:w-auto min-[300px]:whitespace-nowrap min-[300px]:rounded-full min-[300px]:px-4 sm:text-sm ${
                mode === "mobile"
                  ? "bg-[#f8f9fc] text-ink shadow-sm ring-1 ring-slate-200"
                  : "text-slate-500 hover:text-ink"
              }`}
            >
              <Smartphone size={15} className="shrink-0" />
              <span>Mobile Recharge</span>
              {mode === "mobile" && (
                <span className="h-2 w-2 shrink-0 rounded-full bg-gold-500" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={mode === "dth"}
              onClick={() => switchMode("dth")}
              className={`flex w-full items-center justify-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold transition min-[300px]:w-auto min-[300px]:whitespace-nowrap min-[300px]:rounded-full min-[300px]:px-4 sm:text-sm ${
                mode === "dth"
                  ? "bg-[#f8f9fc] text-ink shadow-sm ring-1 ring-slate-200"
                  : "text-slate-500 hover:text-ink"
              }`}
            >
              <Tv size={15} className="shrink-0" />
              <span>DTH Connection</span>
              {mode === "dth" && (
                <span className="h-2 w-2 shrink-0 rounded-full bg-gold-500" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 items-start gap-6 lg:grid-cols-[270px_minmax(0,1fr)] xl:grid-cols-[265px_minmax(0,1fr)_315px] 2xl:grid-cols-[285px_minmax(0,1fr)_340px]">
        <div className="min-w-0">
          <SubscriberDetails
            lines={lines}
            selectedLineId={selectedLineId}
            identifierInput={identifierInput}
            operator={operatorInfo.operator}
            operatorShort={operatorInfo.operatorShort}
            circle={operatorInfo.circle}
            onSelectLine={handleSelectLine}
            onIdentifierChange={setIdentifierInput}
            onChangeOperator={handleChangeOperator}
            onAddLine={handleAddLine}
          />
        </div>

        <div className="min-w-0">
          <TariffPlans
            plans={visiblePlans}
            selectedPlanId={selectedPlan.id}
            activeCategory={activeCategory}
            searchQuery={searchQuery}
            sortBy={sortBy}
            onSelectCategory={setActiveCategory}
            onSearchChange={setSearchQuery}
            onSortChange={setSortBy}
            onSelectPlan={setSelectedPlanId}
          />
        </div>

        <div className="min-w-0 lg:col-span-2 xl:col-span-1">
          <CheckoutSummary
            targetLine={identifierInput}
            shortOperator={operatorInfo.shortOperator}
            selectedPlan={selectedPlan}
            rebateCode={rebateCode}
            rebateApplied={rebateApplied}
            selectedSourceId={selectedSourceId}
            onRebateCodeChange={setRebateCode}
            onToggleRebate={handleToggleRebate}
            onSelectSource={setSelectedSourceId}
            onPay={handlePay}
          />
        </div>
      </div>

      <Notice message={message} />
    </div>
  );
}
