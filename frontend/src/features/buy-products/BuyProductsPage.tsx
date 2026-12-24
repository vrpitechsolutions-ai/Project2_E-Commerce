import React, { useMemo, useState } from "react";
import {
  Search, SlidersHorizontal, CreditCard, Tv, Zap, Ticket,
  BriefcaseBusiness, Gift, ArrowRight, ChevronLeft, ChevronRight,
  Headset, Crown, LockKeyhole, ShieldCheck, Smartphone, Laptop,
  FileText, X, CheckCircle2, Sparkles, CalendarDays,
  Eye, Clock, Wallet, ClipboardList, Star, PackageCheck, Landmark,
  RotateCcw, Plane, BadgeCheck, RefreshCw,
} from "lucide-react";
import "./BuyProductsPage.css";

type Category = {
  title: string;
  subtitle: string;
  badge: string;
  description: string;
  filter: string;
  className: string;
  icon: React.ElementType;
};

type Offer = {
  id: number;
  brand: string;
  badge: string;
  title: string;
  description: string;
  priceLabel: string;
  price: string;
  category: string;
  logo: string;
  icon?: React.ElementType;
};

type Subscription = {
  id: number;
  name: string;
  reference: string;
  date: string;
  amount: string;
  status: "Active" | "Redeemed" | "Completed";
  note: string;
  action: string;
};

type ModalType =
  | "none"
  | "details"
  | "claim"
  | "concierge"
  | "ledger"
  | "manage"
  | "topup"
  | "buyanother"
  | "renew";

const categories: Category[] = [
  {
    title: "Credit Cards",
    subtitle: "Elite Tier Cards & Metal Issuances",
    badge: "4 Active Offers",
    description: "Infinite Reserve, Centurion, Concierge",
    filter: "Corporate Cards",
    className: "credit",
    icon: CreditCard,
  },
  {
    title: "OTT Platforms",
    subtitle: "Executive Streaming & Intelligence Pass",
    badge: "40% Vault Rebate",
    description: "Bloomberg Terminal, OTT Worldwide",
    filter: "Streaming & Media",
    className: "ott",
    icon: Tv,
  },
  {
    title: "Recharges",
    subtitle: "Ultra-High Bandwidth & Global Roaming",
    badge: "Global Coverage",
    description: "Priority 5G, eSIM Services, private APN",
    filter: "Telecom & Utility",
    className: "recharge",
    icon: Zap,
  },
  {
    title: "Buy Tickets",
    subtitle: "Private Aviation & Event Access",
    badge: "Priority Allocation",
    description: "F1, gala events, Grand Prix packages",
    filter: "Private Aviation & Travel",
    className: "tickets",
    icon: Ticket,
  },
  {
    title: "Professional Services",
    subtitle: "Institutional Advisory & Tax Vault",
    badge: "Partner Retainers",
    description: "KPMG, compliance, tax filing, legal",
    filter: "Advisory & Legal",
    className: "professional",
    icon: BriefcaseBusiness,
  },
  {
    title: "Gift Cards",
    subtitle: "Bespoke Curated Vouchers",
    badge: "Instant Delivery",
    description: "Amazon, Taj, Lifestyle, Tiffany & Co.",
    filter: "Bespoke Gifts",
    className: "gift",
    icon: Gift,
  },
];

const filters = [
  "All Privileges",
  "Corporate Cards",
  "Streaming & Media",
  "Telecom & Utility",
  "Private Aviation & Travel",
  "Advisory & Legal",
  "Bespoke Gifts",
];

const offers: Offer[] = [
  {
    id: 1,
    brand: "AMEX",
    badge: "Exclusive Tier",
    title: "American Express Centurion Sovereign Tranche",
    description:
      "250,000 Bonus Miles + Complimentary Lifetime Taj Chambers & Centurion Lounge Access worldwide.",
    priceLabel: "Initiation Levy",
    price: "₹3,50,000",
    category: "Corporate Cards",
    logo: "AMEX",
  },
  {
    id: 2,
    brand: "BBG",
    badge: "Institutional",
    title: "Bloomberg Professional Terminal License",
    description:
      "Annual institutional seat with direct B-PIPE streaming and 25% vault cashback settled immediately.",
    priceLabel: "Annual Seat",
    price: "₹19,80,000",
    category: "Streaming & Media",
    logo: "BBG",
  },
  {
    id: 3,
    brand: "VJ",
    badge: "Aviation",
    title: "VistaJet Private Jet Hours Fleet Pass",
    description:
      "25 Flight Hours Global 7500 tranche with zero ferry/positioning fee guarantee across APAC & Europe.",
    priceLabel: "25-Hr Block",
    price: "₹42,50,000",
    category: "Private Aviation & Travel",
    logo: "VJ",
    icon: Plane,
  },
  {
    id: 4,
    brand: "APPLE",
    badge: "Corporate",
    title: "Apple Enterprise Device Fleet Voucher",
    description:
      "12% instant rebate on institutional MacBook Pro M3 Max workstations & custom engineering setups.",
    priceLabel: "Voucher Unit",
    price: "₹10,00,000",
    category: "Bespoke Gifts",
    logo: "APPLE",
    icon: Laptop,
  },
];

const initialSubscriptions: Subscription[] = [
  {
    id: 1,
    name: "Financial Times Worldwide Enterprise License",
    reference: "Contract ID: #FT-889120",
    date: "18 Oct 2024",
    amount: "₹38,500.00",
    status: "Active",
    note: "Auto-Renews in 11 mos",
    action: "Reorder / Manage",
  },
  {
    id: 2,
    name: "Airtel Global Corporate Roaming Pass (180 Days)",
    reference: "ICCID: 89910 40019 9210",
    date: "12 Oct 2024",
    amount: "₹14,999.00",
    status: "Active",
    note: "142 Days Remaining",
    action: "Top Up",
  },
  {
    id: 3,
    name: "Taj Epicure Patron Membership Voucher",
    reference: "Voucher Code: TAJ-PAT-0992",
    date: "28 Sep 2024",
    amount: "₹55,000.00",
    status: "Redeemed",
    note: "Taj Mahal Palace Mumbai",
    action: "Buy Another",
  },
  {
    id: 4,
    name: "Art Basel VIP Collector Access Pass (Zurich)",
    reference: "Pass Ref: AB-ZUR-24",
    date: "15 Sep 2024",
    amount: "₹1,20,000.00",
    status: "Completed",
    note: "Private Collector Preview",
    action: "Invoice Download",
  },
];

const BuyProductsPage: React.FC = () => {
  const [activeFilter, setActiveFilter] = useState("All Privileges");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("featured");
  const [showFilters, setShowFilters] = useState(false);
  const [statusFilter, setStatusFilter] = useState("All");
  const [modal, setModal] = useState<ModalType>("none");
  const [selectedOffer, setSelectedOffer] = useState<Offer | null>(null);
  const [selectedSubscription, setSelectedSubscription] =
    useState<Subscription | null>(null);
  const [subscriptions] = useState<Subscription[]>(initialSubscriptions);
  const [toast, setToast] = useState("");
  const [requestName, setRequestName] = useState("");
  const [requestEmail, setRequestEmail] = useState("");
  const [requestMessage, setRequestMessage] = useState("");
  const [topUpAmount, setTopUpAmount] = useState("1000");
  const [quantity, setQuantity] = useState(1);
  const [renewalEnabled, setRenewalEnabled] = useState(true);

  const notify = (message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(""), 3500);
  };

  const filteredOffers = useMemo(() => {
    let result = [...offers];

    if (activeFilter !== "All Privileges") {
      result = result.filter((offer) => offer.category === activeFilter);
    }

    const term = search.trim().toLowerCase();

    if (term) {
      result = result.filter((offer) =>
        [
          offer.brand,
          offer.title,
          offer.description,
          offer.category,
          offer.priceLabel,
          offer.price,
        ]
          .join(" ")
          .toLowerCase()
          .includes(term),
      );
    }

    if (sort === "name") {
      result.sort((a, b) => a.title.localeCompare(b.title));
    }

    if (sort === "price-low" || sort === "price-high") {
      const amount = (value: string) =>
        Number(value.replace(/[₹,]/g, ""));

      result.sort((a, b) =>
        sort === "price-low"
          ? amount(a.price) - amount(b.price)
          : amount(b.price) - amount(a.price),
      );
    }

    return result;
  }, [activeFilter, search, sort]);

  const filteredSubscriptions = subscriptions.filter((item) =>
    statusFilter === "All" ? true : item.status === statusFilter,
  );

  const closeModal = () => setModal("none");

  const openOffer = (offer: Offer, type: ModalType = "details") => {
    setSelectedOffer(offer);
    setModal(type);
  };

  const openSubscription = (
    item: Subscription,
    type: ModalType = "manage",
  ) => {
    setSelectedSubscription(item);
    setModal(type);
  };

  const selectCategory = (filter: string) => {
    setActiveFilter(filter);
    document
      .getElementById("marketplace-offers")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const resetFilters = () => {
    setActiveFilter("All Privileges");
    setSearch("");
    setSort("featured");
  };

  const submitConcierge = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!requestName.trim() || !requestEmail.trim()) {
      notify("Please enter your name and email.");
      return;
    }

    notify("Concierge request prepared. Connect your backend to submit it.");
    setRequestName("");
    setRequestEmail("");
    setRequestMessage("");
    closeModal();
  };

  const handleSubscriptionAction = () => {
    if (!selectedSubscription) return;

    if (modal === "topup") {
      if (Number(topUpAmount) <= 0) {
        notify("Enter a valid top-up amount.");
        return;
      }
      notify(`Top-up request for ₹${topUpAmount} prepared.`);
    } else if (modal === "buyanother") {
      notify(`Request for ${quantity} additional item(s) prepared.`);
    } else if (modal === "renew") {
      notify(
        renewalEnabled
          ? "Auto-renewal preference enabled."
          : "Auto-renewal preference disabled.",
      );
    } else {
      notify("Subscription management request prepared.");
    }

    closeModal();
  };

  const downloadInvoice = (item: Subscription) => {
    const content = [
      "SOVEREIGN MARKETPLACE",
      "SUBSCRIPTION SUMMARY",
      "",
      item.name,
      item.reference,
      `Date: ${item.date}`,
      `Amount: ${item.amount}`,
      `Status: ${item.status}`,
      "",
      "This is a marketplace summary, not a tax invoice or payment receipt.",
    ].join("\n");

    const blob = new Blob([content], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");

    anchor.href = url;
    anchor.download = `subscription-${item.id}-summary.txt`;
    anchor.click();

    URL.revokeObjectURL(url);
    notify("Subscription summary downloaded.");
  };

  const handleSubscriptionButton = (item: Subscription) => {
    if (item.action === "Invoice Download") {
      downloadInvoice(item);
    } else if (item.action === "Top Up") {
      openSubscription(item, "topup");
    } else if (item.action === "Buy Another") {
      openSubscription(item, "buyanother");
    } else {
      openSubscription(item, "manage");
    }
  };

  return (
    <main className="buy-products-page">
      <div className="marketplace-container">

        {/* PAGE INTRODUCTION */}

        <div className="marketplace-breadcrumb">
          <span>Home</span>
          <span className="breadcrumb-separator">›</span>
          <span>Marketplace & Concierge</span>
          <span className="breadcrumb-separator">›</span>
          <strong>Buy Products</strong>
        </div>

        <header className="marketplace-heading">
          <div className="marketplace-heading-copy">
            <h1>Sovereign Marketplace & Curated Privileges</h1>
            <p>
              Institutional procurement, luxury lifestyle vouchers, and
              priority executive services with direct ledger settlement.
            </p>
          </div>

          <div className="marketplace-header-actions">
            <button
              className="marketplace-btn marketplace-btn-outline"
              onClick={() => setModal("concierge")}
            >
              <Headset size={15} />
              Concierge Request
            </button>

            <button
              className="marketplace-btn marketplace-btn-gold"
              onClick={() => setModal("ledger")}
            >
              <ClipboardList size={15} />
              View Order Ledger
            </button>
          </div>
        </header>

        {/* SEARCH AND FILTERS */}

        <section className="marketplace-discovery">
          <div className="marketplace-search">
            <Search size={17} />

            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search products, vouchers, subscriptions, partner privileges..."
              aria-label="Search marketplace products"
            />

            {search && (
              <button
                className="search-clear"
                onClick={() => setSearch("")}
                aria-label="Clear search"
              >
                <X size={15} />
              </button>
            )}

            <span className="search-shortcut">⌘ K</span>
          </div>

          <div className="marketplace-discovery-bottom">
            <div className="marketplace-filter-tabs">
              {filters.map((filter) => (
                <button
                  key={filter}
                  className={
                    activeFilter === filter
                      ? "marketplace-filter-tab active"
                      : "marketplace-filter-tab"
                  }
                  onClick={() => setActiveFilter(filter)}
                >
                  {filter}
                </button>
              ))}
            </div>

            <button
              className="filter-toggle"
              onClick={() => setShowFilters((value) => !value)}
              aria-expanded={showFilters}
            >
              <SlidersHorizontal size={14} />
              Sort
            </button>
          </div>

          {showFilters && (
            <div className="marketplace-sort-panel">
              <label htmlFor="marketplace-sort">Sort privileges</label>

              <select
                id="marketplace-sort"
                value={sort}
                onChange={(event) => setSort(event.target.value)}
              >
                <option value="featured">Featured</option>
                <option value="name">Alphabetical</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
              </select>

              <button onClick={resetFilters}>
                <RotateCcw size={13} />
                Reset filters
              </button>
            </div>
          )}
        </section>

        {/* PROCUREMENT CATEGORIES */}

        <section className="marketplace-section procurement-section">
          <div className="marketplace-section-heading">
            <div>
              <h2>Procurement Categories</h2>
              <p>
                Exclusive corporate tiers negotiated directly with
                institutional partners.
              </p>
            </div>

            <span className="section-count">6 VAULT PORTFOLIOS</span>
          </div>

          <div className="procurement-grid">
            {categories.map((category) => {
              const Icon = category.icon;

              return (
                <button
                  type="button"
                  key={category.filter}
                  className={`procurement-card ${category.className} ${
                    activeFilter === category.filter ? "selected" : ""
                  }`}
                  onMouseEnter={() => setActiveFilter(category.filter)}
                  onFocus={() => setActiveFilter(category.filter)}
                  onClick={() => selectCategory(category.filter)}
                >
                  <div className="procurement-card-top">
                    <span className="procurement-icon">
                      <Icon size={20} strokeWidth={1.8} />
                    </span>

                    <span className="procurement-badge">
                      {category.badge}
                    </span>
                  </div>

                  <div className="procurement-card-copy">
                    <h3>{category.title}</h3>
                    <p>{category.subtitle}</p>
                  </div>

                  <div className="procurement-card-bottom">
                    <span>{category.description}</span>
                    <Icon className="procurement-watermark" size={42} />
                  </div>

                  <span className="procurement-card-link">
                    Explore portfolio <ArrowRight size={13} />
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* TRENDING OFFERS */}

        <section
          className="marketplace-section offers-section"
          id="marketplace-offers"
        >
          <div className="marketplace-section-heading offers-heading">
            <div>
              <h2>Trending Sovereign Offers & Privileges</h2>
              <p>
                Time-sensitive high-capital incentives curated for Reserve
                accounts.
              </p>
            </div>

            <div className="offers-heading-actions">
              <span>Swipe / Browse All ({filteredOffers.length})</span>
              <button
                aria-label="Previous offers"
                onClick={() =>
                  document
                    .querySelector(".offers-grid")
                    ?.scrollBy({ left: -300, behavior: "smooth" })
                }
              >
                <ChevronLeft size={17} />
              </button>
              <button
                aria-label="Next offers"
                onClick={() =>
                  document
                    .querySelector(".offers-grid")
                    ?.scrollBy({ left: 300, behavior: "smooth" })
                }
              >
                <ChevronRight size={17} />
              </button>
            </div>
          </div>

          <div className="offers-grid">
            {filteredOffers.map((offer) => {
              const Icon = offer.icon;

              return (
                <article className="offer-card" key={offer.id}>
                  <div className="offer-card-top">
                    <div className={`offer-brand brand-${offer.id}`}>
                      {Icon ? <Icon size={23} /> : offer.logo}
                    </div>
                    <span className="offer-badge">{offer.badge}</span>
                    <button
                      className="offer-view-button"
                      aria-label={`View ${offer.title}`}
                      onClick={() => openOffer(offer, "details")}
                    >
                      <Eye size={15} />
                    </button>
                  </div>

                  <div className="offer-card-content">
                    <span className="offer-category">{offer.category}</span>
                    <h3>{offer.title}</h3>
                    <p>{offer.description}</p>
                  </div>

                  <div className="offer-card-price">
                    <span>{offer.priceLabel}</span>
                    <strong>{offer.price}</strong>
                  </div>

                  <button
                    className="offer-claim-button"
                    onClick={() => openOffer(offer, "claim")}
                  >
                    Claim Privilege <ArrowRight size={14} />
                  </button>
                </article>
              );
            })}

            {filteredOffers.length === 0 && (
              <div className="marketplace-empty">
                <Search size={25} />
                <h3>No matching privileges found</h3>
                <p>Try a different search or category.</p>
                <button onClick={resetFilters}>Reset filters</button>
              </div>
            )}
          </div>
        </section>

        {/* SUBSCRIPTIONS */}

        <section className="marketplace-section subscription-section">
          <div className="marketplace-section-heading">
            <div>
              <h2>Recently Procured & Active Subscriptions</h2>
              <p>
                Live institutional contracts linked to Reserve Custody
                settlement.
              </p>
            </div>

            <button
              className="text-action"
              onClick={() => {
                setSelectedSubscription(null);
                setModal("ledger");
              }}
            >
              Repeat Order <RefreshCw size={13} />
            </button>
          </div>

          <div className="subscription-table-toolbar">
            <div className="subscription-status-tabs">
              {["All", "Active", "Redeemed", "Completed"].map((status) => (
                <button
                  key={status}
                  className={statusFilter === status ? "active" : ""}
                  onClick={() => setStatusFilter(status)}
                >
                  {status}
                </button>
              ))}
            </div>

            <span>{filteredSubscriptions.length} records</span>
          </div>

          <div className="subscriptions-table-wrap">
            <table className="subscriptions-table">
              <thead>
                <tr>
                  <th>PRODUCT & PRIVILEGE SPECIFICATION</th>
                  <th>PROCURED DATE</th>
                  <th>SETTLEMENT VOLUME</th>
                  <th>STATUS</th>
                  <th>RENEWAL / NOTE</th>
                  <th>ACTION</th>
                </tr>
              </thead>

              <tbody>
                {filteredSubscriptions.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <div className="subscription-product">
                        <span className="subscription-icon">
                          {item.id === 1 ? (
                            <FileText size={16} />
                          ) : item.id === 2 ? (
                            <Smartphone size={16} />
                          ) : item.id === 3 ? (
                            <Crown size={16} />
                          ) : (
                            <Star size={16} />
                          )}
                        </span>

                        <div>
                          <strong>{item.name}</strong>
                          <small>{item.reference}</small>
                        </div>
                      </div>
                    </td>

                    <td>{item.date}</td>

                    <td className="subscription-amount">{item.amount}</td>

                    <td>
                      <span
                        className={`subscription-status ${item.status.toLowerCase()}`}
                      >
                        <i />
                        {item.status}
                      </span>
                    </td>

                    <td className="subscription-note">{item.note}</td>

                    <td>
                      <button
                        className="subscription-action"
                        onClick={() => handleSubscriptionButton(item)}
                      >
                        {item.action}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {filteredSubscriptions.length === 0 && (
              <div className="table-empty">
                No subscriptions found for this status.
              </div>
            )}
          </div>
        </section>

        {/* SECURITY FOOTER */}

        <footer className="marketplace-security-footer">
          <div>
            <LockKeyhole size={15} />
            <span>256-BIT ENCRYPTION</span>
          </div>
          <div>
            <ShieldCheck size={16} />
            <span>SECURE PAYMENTS</span>
          </div>
          <div>
            <Headset size={16} />
            <span>24/7 CONCIERGE SUPPORT</span>
          </div>
          <div>
            <Landmark size={16} />
            <span>RBI-LICENSED CUSTODIAN PARTNER</span>
          </div>
          <div>
            <BadgeCheck size={16} />
            <span>SOVEREIGN DISCLOSURES</span>
          </div>
        </footer>
      </div>

      {/* TOAST MESSAGE */}

      {toast && (
        <div className="marketplace-toast" role="status">
          <CheckCircle2 size={17} />
          <span>{toast}</span>
          <button onClick={() => setToast("")} aria-label="Dismiss">
            <X size={14} />
          </button>
        </div>
      )}

      {/* MODALS */}

      {modal !== "none" && (
        <div
          className="marketplace-modal-backdrop"
          onClick={closeModal}
        >
          <div
            className="marketplace-modal"
            role="dialog"
            aria-modal="true"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              className="marketplace-modal-close"
              onClick={closeModal}
              aria-label="Close"
            >
              <X size={19} />
            </button>

            {modal === "concierge" && (
              <>
                <div className="modal-icon">
                  <Headset size={22} />
                </div>
                <span className="modal-kicker">PERSONAL ASSISTANCE</span>
                <h2>Concierge Request</h2>
                <p className="modal-description">
                  Submit your requirements to the concierge team.
                </p>

                <form onSubmit={submitConcierge} className="modal-form">
                  <label htmlFor="request-name">Full name</label>
                  <input
                    id="request-name"
                    value={requestName}
                    onChange={(event) => setRequestName(event.target.value)}
                    placeholder="Enter your full name"
                    required
                  />

                  <label htmlFor="request-email">Email address</label>
                  <input
                    id="request-email"
                    type="email"
                    value={requestEmail}
                    onChange={(event) => setRequestEmail(event.target.value)}
                    placeholder="Enter your email"
                    required
                  />

                  <label htmlFor="request-message">Request details</label>
                  <textarea
                    id="request-message"
                    rows={4}
                    value={requestMessage}
                    onChange={(event) => setRequestMessage(event.target.value)}
                    placeholder="Describe your requirements..."
                  />

                  <button className="modal-primary-button" type="submit">
                    Prepare Request <ArrowRight size={15} />
                  </button>
                </form>
              </>
            )}

            {modal === "ledger" && (
              <>
                <div className="modal-icon">
                  <ClipboardList size={22} />
                </div>
                <span className="modal-kicker">ACCOUNT OVERVIEW</span>
                <h2>Order Ledger</h2>
                <p className="modal-description">
                  Your current subscription and privilege records.
                </p>

                <div className="ledger-summary">
                  <div>
                    <span>Total records</span>
                    <strong>{subscriptions.length}</strong>
                  </div>
                  <div>
                    <span>Active</span>
                    <strong>
                      {subscriptions.filter((s) => s.status === "Active").length}
                    </strong>
                  </div>
                  <div>
                    <span>Completed / Redeemed</span>
                    <strong>
                      {subscriptions.filter((s) => s.status !== "Active").length}
                    </strong>
                  </div>
                </div>

                <div className="ledger-record-list">
                  {subscriptions.map((item) => (
                    <div key={item.id}>
                      <div>
                        <strong>{item.name}</strong>
                        <small>{item.date}</small>
                      </div>
                      <span>{item.amount}</span>
                    </div>
                  ))}
                </div>

                <button className="modal-primary-button" onClick={closeModal}>
                  Close Ledger
                </button>
              </>
            )}

            {(modal === "details" || modal === "claim") &&
              selectedOffer && (
                <>
                  <div className="modal-icon">
                    <Sparkles size={22} />
                  </div>
                  <span className="modal-kicker">
                    {selectedOffer.brand} · {selectedOffer.badge}
                  </span>
                  <h2>{selectedOffer.title}</h2>
                  <p className="modal-description">
                    {selectedOffer.description}
                  </p>

                  <div className="modal-price-row">
                    <span>{selectedOffer.priceLabel}</span>
                    <strong>{selectedOffer.price}</strong>
                  </div>

                  <div className="modal-info-grid">
                    <div>
                      <span>Category</span>
                      <strong>{selectedOffer.category}</strong>
                    </div>
                    <div>
                      <span>Provider</span>
                      <strong>{selectedOffer.brand}</strong>
                    </div>
                  </div>

                  {modal === "claim" && (
                    <div className="modal-notice">
                      <ShieldCheck size={18} />
                      Your privilege initiation request is ready for
                      institutional approval and payment integration.
                    </div>
                  )}

                  <button
                    className="modal-primary-button"
                    onClick={() => {
                      closeModal();
                      notify(
                        modal === "claim"
                          ? "Initiation request prepared. No payment was processed."
                          : "Offer details viewed.",
                      );
                    }}
                  >
                    {modal === "claim" ? "Prepare Initiation" : "Close Details"}
                    <ArrowRight size={15} />
                  </button>
                </>
              )}

            {(modal === "manage" ||
              modal === "topup" ||
              modal === "buyanother" ||
              modal === "renew") &&
              selectedSubscription && (
                <>
                  <div className="modal-icon">
                    {modal === "topup" ? (
                      <Wallet size={22} />
                    ) : modal === "buyanother" ? (
                      <PackageCheck size={22} />
                    ) : (
                      <CalendarDays size={22} />
                    )}
                  </div>

                  <span className="modal-kicker">SUBSCRIPTION MANAGEMENT</span>
                  <h2>{selectedSubscription.name}</h2>
                  <p className="modal-description">
                    {selectedSubscription.reference}
                  </p>

                  <div className="modal-info-grid">
                    <div>
                      <span>Procured date</span>
                      <strong>{selectedSubscription.date}</strong>
                    </div>
                    <div>
                      <span>Settlement volume</span>
                      <strong>{selectedSubscription.amount}</strong>
                    </div>
                  </div>

                  {modal === "topup" && (
                    <>
                      <label className="modal-field-label" htmlFor="topup-amount">
                        Top-up amount (₹)
                      </label>
                      <input
                        id="topup-amount"
                        className="modal-input"
                        type="number"
                        min="1"
                        value={topUpAmount}
                        onChange={(event) => setTopUpAmount(event.target.value)}
                      />
                    </>
                  )}

                  {modal === "buyanother" && (
                    <>
                      <label className="modal-field-label" htmlFor="buy-quantity">
                        Quantity
                      </label>
                      <input
                        id="buy-quantity"
                        className="modal-input"
                        type="number"
                        min="1"
                        max="20"
                        value={quantity}
                        onChange={(event) =>
                          setQuantity(
                            Math.max(
                              1,
                              Math.min(20, Number(event.target.value)),
                            ),
                          )
                        }
                      />
                    </>
                  )}

                  {modal === "renew" && (
                    <label className="renewal-toggle">
                      <input
                        type="checkbox"
                        checked={renewalEnabled}
                        onChange={(event) =>
                          setRenewalEnabled(event.target.checked)
                        }
                      />
                      Enable auto-renewal
                    </label>
                  )}

                  {modal === "manage" && (
                    <div className="modal-notice">
                      <Clock size={17} />
                      {selectedSubscription.note}
                    </div>
                  )}

                  <button
                    className="modal-primary-button"
                    onClick={handleSubscriptionAction}
                  >
                    Confirm Request <ArrowRight size={15} />
                  </button>
                </>
              )}
          </div>
        </div>
      )}
    </main>
  );
};

export default BuyProductsPage;