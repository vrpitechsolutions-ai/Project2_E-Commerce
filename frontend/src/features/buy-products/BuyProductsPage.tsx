
import React, { useEffect, useMemo, useState } from "react";
import {
  Search,
  SlidersHorizontal,
  CreditCard,
  Tv,
  Zap,
  Ticket,
  BriefcaseBusiness,
  Gift,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Headset,
  Crown,
  LockKeyhole,
  ShieldCheck,
  Smartphone,
  Laptop,
  FileText,
  X,
  CheckCircle2,
  Sparkles,
  CalendarDays,
  Eye,
  Clock,
  Wallet,
  ClipboardList,
  Star,
  PackageCheck,
  Landmark,
  RotateCcw,
  Plane,
  BadgeCheck,
  RefreshCw,
  Check,
} from "lucide-react";
import "./BuyProductsPage.css";

/* =========================================
   TYPES
========================================= */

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

type SortOption = "featured" | "name" | "price-low" | "price-high";

type SettlementMethod = "vault" | "bank";

/* =========================================
   CATEGORY DATA
========================================= */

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

/* =========================================
   OFFER DATA
========================================= */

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

/* =========================================
   SUBSCRIPTION DATA
========================================= */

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

/* =========================================
   COMPONENT
========================================= */

const BuyProductsPage: React.FC = () => {
  /* Marketplace states */

  const [activeFilter, setActiveFilter] = useState("All Privileges");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<SortOption>("featured");
  const [showFilters, setShowFilters] = useState(false);
  const [statusFilter, setStatusFilter] = useState("All");

  /* Modal states */

  const [modal, setModal] = useState<ModalType>("none");
  const [selectedOffer, setSelectedOffer] = useState<Offer | null>(null);
  const [selectedSubscription, setSelectedSubscription] =
    useState<Subscription | null>(null);

  /* Subscription states */

  const [subscriptions] = useState<Subscription[]>(initialSubscriptions);
  const [topUpAmount, setTopUpAmount] = useState("1000");
  const [quantity, setQuantity] = useState(1);
  const [renewalEnabled, setRenewalEnabled] = useState(true);

  /* Concierge states */

  const [requestName, setRequestName] = useState("");
  const [requestEmail, setRequestEmail] = useState("");
  const [requestMessage, setRequestMessage] = useState("");

  /* Notification */

  const [toast, setToast] = useState("");

  /* Advanced claim checkout states */

  const [claimStep, setClaimStep] = useState(1);
  const [claimQuantity, setClaimQuantity] = useState(1);
  const [settlementMethod, setSettlementMethod] =
    useState<SettlementMethod>("vault");

  const [purchaserName, setPurchaserName] = useState("");
  const [purchaserEmail, setPurchaserEmail] = useState("");
  const [purchaserPhone, setPurchaserPhone] = useState("");

  const [termsAccepted, setTermsAccepted] = useState(false);
  const [claimSubmitted, setClaimSubmitted] = useState(false);
  const [claimReference, setClaimReference] = useState("");

  /* =========================================
     NOTIFICATION
  ========================================= */

  const notify = (message: string) => {
    setToast(message);
  };

  useEffect(() => {
    if (!toast) return;

    const timer = window.setTimeout(() => {
      setToast("");
    }, 3500);

    return () => window.clearTimeout(timer);
  }, [toast]);

  /* =========================================
     ESCAPE KEY
  ========================================= */

  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setModal("none");
      }
    };

    window.addEventListener("keydown", handleEscape);

    return () => {
      window.removeEventListener("keydown", handleEscape);
    };
  }, []);

  /* =========================================
     KEYBOARD SEARCH SHORTCUT
  ========================================= */

  useEffect(() => {
    const handleShortcut = (event: KeyboardEvent) => {
      if (
        (event.ctrlKey || event.metaKey) &&
        event.key.toLowerCase() === "k"
      ) {
        event.preventDefault();

        const searchInput = document.querySelector<HTMLInputElement>(
          ".marketplace-search input"
        );

        searchInput?.focus();
      }
    };

    window.addEventListener("keydown", handleShortcut);

    return () => {
      window.removeEventListener("keydown", handleShortcut);
    };
  }, []);

  /* =========================================
     FILTERED OFFERS
  ========================================= */

  const filteredOffers = useMemo(() => {
    let result = [...offers];

    if (activeFilter !== "All Privileges") {
      result = result.filter(
        (offer) => offer.category === activeFilter
      );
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
          .includes(term)
      );
    }

    const getAmount = (value: string) =>
      Number(value.replace(/[₹,]/g, ""));

    if (sort === "name") {
      result.sort((a, b) => a.title.localeCompare(b.title));
    }

    if (sort === "price-low") {
      result.sort(
        (a, b) => getAmount(a.price) - getAmount(b.price)
      );
    }

    if (sort === "price-high") {
      result.sort(
        (a, b) => getAmount(b.price) - getAmount(a.price)
      );
    }

    return result;
  }, [activeFilter, search, sort]);

  /* =========================================
     FILTERED SUBSCRIPTIONS
  ========================================= */

  const filteredSubscriptions = subscriptions.filter((item) =>
    statusFilter === "All" ? true : item.status === statusFilter
  );

  /* =========================================
     MODAL FUNCTIONS
  ========================================= */

  const closeModal = () => {
    setModal("none");
  };

  const resetClaimCheckout = () => {
    setClaimStep(1);
    setClaimQuantity(1);
    setSettlementMethod("vault");
    setTermsAccepted(false);
    setClaimSubmitted(false);
    setClaimReference("");
    setPurchaserName("");
    setPurchaserEmail("");
    setPurchaserPhone("");
  };

  const openOffer = (
    offer: Offer,
    type: ModalType = "details"
  ) => {
    setSelectedOffer(offer);

    if (type === "claim") {
      resetClaimCheckout();
    }

    setModal(type);
  };

  const openSubscription = (
    item: Subscription,
    type: ModalType = "manage"
  ) => {
    setSelectedSubscription(item);
    setModal(type);
  };

  /* =========================================
     CATEGORY FILTER
  ========================================= */

  const selectCategory = (filter: string) => {
    setActiveFilter(filter);

    document
      .getElementById("marketplace-offers")
      ?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
  };

  const resetFilters = () => {
    setActiveFilter("All Privileges");
    setSearch("");
    setSort("featured");
  };

  /* =========================================
     CLAIM CHECKOUT CALCULATIONS
  ========================================= */

  const getOfferAmount = () => {
    if (!selectedOffer) return 0;

    return Number(
      selectedOffer.price.replace(/[₹,]/g, "")
    );
  };

  const getClaimTotal = () => {
    return getOfferAmount() * claimQuantity;
  };

  const formatRupees = (amount: number) => {
    return `₹${amount.toLocaleString("en-IN")}`;
  };

  /* =========================================
     CLAIM CHECKOUT VALIDATION
  ========================================= */

  const continueClaim = () => {
    if (!selectedOffer) return;

    if (claimStep === 1) {
      setClaimStep(2);
      return;
    }

    if (claimStep === 2) {
      if (!purchaserName.trim()) {
        notify("Please enter purchaser name.");
        return;
      }

      if (!purchaserEmail.trim()) {
        notify("Please enter email address.");
        return;
      }

      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      if (!emailPattern.test(purchaserEmail)) {
        notify("Please enter a valid email address.");
        return;
      }

      if (
        purchaserPhone.trim() &&
        !/^[0-9+\-\s()]{7,18}$/.test(purchaserPhone)
      ) {
        notify("Please enter a valid contact number.");
        return;
      }

      if (!termsAccepted) {
        notify("Please accept the privilege terms.");
        return;
      }

      setClaimStep(3);
    }
  };

  const confirmClaim = () => {
    if (!selectedOffer) return;

    if (!termsAccepted || !purchaserName.trim()) {
      notify("Please complete the required checkout details.");
      return;
    }

    const reference = `PRV-${Date.now()
      .toString()
      .slice(-8)}`;

    setClaimReference(reference);
    setClaimSubmitted(true);

    /*
      FRONTEND PROTOTYPE ONLY.

      Connect your backend API here before creating a real order.

      Backend should validate:
      - Authenticated user
      - Current offer price
      - Offer availability
      - Quantity limits
      - Vault balance
      - Settlement authorization

      Do not deduct money from the frontend.
    */
  };

  const finishClaim = () => {
    const reference = claimReference;

    closeModal();

    notify(
      `Privilege request ${reference} prepared successfully.`
    );
  };

  /* =========================================
     CONCIERGE REQUEST
  ========================================= */

  const submitConcierge = (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (!requestName.trim() || !requestEmail.trim()) {
      notify("Please enter your name and email.");
      return;
    }

    notify(
      "Concierge request prepared. Connect your backend to submit it."
    );

    setRequestName("");
    setRequestEmail("");
    setRequestMessage("");

    closeModal();
  };

  /* =========================================
     SUBSCRIPTION ACTIONS
  ========================================= */

  const handleSubscriptionAction = () => {
    if (!selectedSubscription) return;

    if (modal === "topup") {
      const amount = Number(topUpAmount);

      if (!Number.isFinite(amount) || amount <= 0) {
        notify("Enter a valid top-up amount.");
        return;
      }

      notify(`Top-up request for ${formatRupees(amount)} prepared.`);
    } else if (modal === "buyanother") {
      notify(
        `Request for ${quantity} additional item(s) prepared.`
      );
    } else if (modal === "renew") {
      notify(
        renewalEnabled
          ? "Auto-renewal preference enabled."
          : "Auto-renewal preference disabled."
      );
    } else {
      notify("Subscription management request prepared.");
    }

    closeModal();
  };

  /* =========================================
     INVOICE SUMMARY DOWNLOAD
  ========================================= */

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

    const blob = new Blob([content], {
      type: "text/plain",
    });

    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");

    anchor.href = url;
    anchor.download = `subscription-${item.id}-summary.txt`;

    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();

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

  /* =========================================
     OFFER CAROUSEL
  ========================================= */

  const scrollOffers = (direction: "left" | "right") => {
    const grid = document.querySelector(".offers-grid");

    if (!grid) return;

    grid.scrollBy({
      left: direction === "left" ? -300 : 300,
      behavior: "smooth",
    });
  };

  /* =========================================
     RENDER
  ========================================= */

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
            <h1>
              Sovereign Marketplace & Curated Privileges
            </h1>

            <p>
              Institutional procurement, luxury lifestyle vouchers,
              and priority executive services with direct ledger
              settlement.
            </p>
          </div>

          <div className="marketplace-header-actions">
            <button
              type="button"
              className="marketplace-btn marketplace-btn-outline"
              onClick={() => setModal("concierge")}
            >
              <Headset size={15} />
              Concierge Request
            </button>

            <button
              type="button"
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
                type="button"
                className="search-clear"
                onClick={() => setSearch("")}
                aria-label="Clear search"
              >
                <X size={15} />
              </button>
            )}

            <span className="search-shortcut">Ctrl K</span>
          </div>

          <div className="marketplace-discovery-bottom">
            <div className="marketplace-filter-tabs">
              {filters.map((filter) => (
                <button
                  type="button"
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
              type="button"
              className="filter-toggle"
              onClick={() =>
                setShowFilters((value) => !value)
              }
              aria-expanded={showFilters}
            >
              <SlidersHorizontal size={14} />
              Sort
            </button>
          </div>

          {showFilters && (
            <div className="marketplace-sort-panel">
              <label htmlFor="marketplace-sort">
                Sort privileges
              </label>

              <select
                id="marketplace-sort"
                value={sort}
                onChange={(event) =>
                  setSort(event.target.value as SortOption)
                }
              >
                <option value="featured">Featured</option>
                <option value="name">Alphabetical</option>
                <option value="price-low">
                  Price: Low to High
                </option>
                <option value="price-high">
                  Price: High to Low
                </option>
              </select>

              <button
                type="button"
                onClick={resetFilters}
              >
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

            <span className="section-count">
              6 VAULT PORTFOLIOS
            </span>
          </div>

          <div className="procurement-grid">
            {categories.map((category) => {
              const Icon = category.icon;

              return (
                <button
                  type="button"
                  key={category.filter}
                  className={`procurement-card ${category.className} ${
                    activeFilter === category.filter
                      ? "selected"
                      : ""
                  }`}
                  onMouseEnter={() =>
                    setActiveFilter(category.filter)
                  }
                  onFocus={() =>
                    setActiveFilter(category.filter)
                  }
                  onClick={() =>
                    selectCategory(category.filter)
                  }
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

                    <Icon
                      className="procurement-watermark"
                      size={42}
                    />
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
              <h2>
                Trending Sovereign Offers & Privileges
              </h2>

              <p>
                Time-sensitive high-capital incentives curated for
                Reserve accounts.
              </p>
            </div>

            <div className="offers-heading-actions">
              <span>
                Swipe / Browse All ({filteredOffers.length})
              </span>

              <button
                type="button"
                aria-label="Previous offers"
                onClick={() => scrollOffers("left")}
              >
                <ChevronLeft size={17} />
              </button>

              <button
                type="button"
                aria-label="Next offers"
                onClick={() => scrollOffers("right")}
              >
                <ChevronRight size={17} />
              </button>
            </div>
          </div>

          <div className="offers-grid">
            {filteredOffers.map((offer) => {
              const Icon = offer.icon;

              return (
                <article
                  className="offer-card"
                  key={offer.id}
                >
                  <div className="offer-card-top">
                    <div className={`offer-brand brand-${offer.id}`}>
                      {Icon ? (
                        <Icon size={23} />
                      ) : (
                        offer.logo
                      )}
                    </div>

                    <span className="offer-badge">
                      {offer.badge}
                    </span>

                    <button
                      type="button"
                      className="offer-view-button"
                      aria-label={`View ${offer.title}`}
                      onClick={() =>
                        openOffer(offer, "details")
                      }
                    >
                      <Eye size={15} />
                    </button>
                  </div>

                  <div className="offer-card-content">
                    <span className="offer-category">
                      {offer.category}
                    </span>

                    <h3>{offer.title}</h3>

                    <p>{offer.description}</p>
                  </div>

                  <div className="offer-card-price">
                    <span>{offer.priceLabel}</span>
                    <strong>{offer.price}</strong>
                  </div>

                  <button
                    type="button"
                    className="offer-claim-button"
                    onClick={() =>
                      openOffer(offer, "claim")
                    }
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
                <p>
                  Try a different search or category.
                </p>

                <button
                  type="button"
                  onClick={resetFilters}
                >
                  Reset filters
                </button>
              </div>
            )}
          </div>
        </section>

        {/* SUBSCRIPTIONS */}

        <section className="marketplace-section subscription-section">
          <div className="marketplace-section-heading">
            <div>
              <h2>
                Recently Procured & Active Subscriptions
              </h2>

              <p>
                Live institutional contracts linked to Reserve
                Custody settlement.
              </p>
            </div>

            <button
              type="button"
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
              {[
                "All",
                "Active",
                "Redeemed",
                "Completed",
              ].map((status) => (
                <button
                  type="button"
                  key={status}
                  className={
                    statusFilter === status ? "active" : ""
                  }
                  onClick={() => setStatusFilter(status)}
                >
                  {status}
                </button>
              ))}
            </div>

            <span>
              {filteredSubscriptions.length} records
            </span>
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

                    <td className="subscription-amount">
                      {item.amount}
                    </td>

                    <td>
                      <span
                        className={`subscription-status ${item.status.toLowerCase()}`}
                      >
                        <i />
                        {item.status}
                      </span>
                    </td>

                    <td className="subscription-note">
                      {item.note}
                    </td>

                    <td>
                      <button
                        type="button"
                        className="subscription-action"
                        onClick={() =>
                          handleSubscriptionButton(item)
                        }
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

          <button
            type="button"
            onClick={() => setToast("")}
            aria-label="Dismiss"
          >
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
              type="button"
              className="marketplace-modal-close"
              onClick={closeModal}
              aria-label="Close"
            >
              <X size={19} />
            </button>

            {/* CONCIERGE MODAL */}

            {modal === "concierge" && (
              <>
                <div className="modal-icon">
                  <Headset size={22} />
                </div>

                <span className="modal-kicker">
                  PERSONAL ASSISTANCE
                </span>

                <h2>Concierge Request</h2>

                <p className="modal-description">
                  Submit your requirements to the concierge team.
                </p>

                <form
                  onSubmit={submitConcierge}
                  className="modal-form"
                >
                  <label htmlFor="request-name">
                    Full name
                  </label>

                  <input
                    id="request-name"
                    value={requestName}
                    onChange={(event) =>
                      setRequestName(event.target.value)
                    }
                    placeholder="Enter your full name"
                    required
                  />

                  <label htmlFor="request-email">
                    Email address
                  </label>

                  <input
                    id="request-email"
                    type="email"
                    value={requestEmail}
                    onChange={(event) =>
                      setRequestEmail(event.target.value)
                    }
                    placeholder="Enter your email"
                    required
                  />

                  <label htmlFor="request-message">
                    Request details
                  </label>

                  <textarea
                    id="request-message"
                    rows={4}
                    value={requestMessage}
                    onChange={(event) =>
                      setRequestMessage(event.target.value)
                    }
                    placeholder="Describe your requirements..."
                  />

                  <button
                    className="modal-primary-button"
                    type="submit"
                  >
                    Prepare Request <ArrowRight size={15} />
                  </button>
                </form>
              </>
            )}

            {/* LEDGER MODAL */}

            {modal === "ledger" && (
              <>
                <div className="modal-icon">
                  <ClipboardList size={22} />
                </div>

                <span className="modal-kicker">
                  ACCOUNT OVERVIEW
                </span>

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
                      {
                        subscriptions.filter(
                          (item) => item.status === "Active"
                        ).length
                      }
                    </strong>
                  </div>

                  <div>
                    <span>Completed / Redeemed</span>
                    <strong>
                      {
                        subscriptions.filter(
                          (item) => item.status !== "Active"
                        ).length
                      }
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

                <button
                  type="button"
                  className="modal-primary-button"
                  onClick={closeModal}
                >
                  Close Ledger
                </button>
              </>
            )}

            {/* OFFER DETAILS MODAL */}

            {modal === "details" && selectedOffer && (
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

                <button
                  type="button"
                  className="modal-primary-button"
                  onClick={() =>
                    openOffer(selectedOffer, "claim")
                  }
                >
                  Proceed to Claim <ArrowRight size={15} />
                </button>
              </>
            )}

            {/* ADVANCED CLAIM CHECKOUT */}

            {modal === "claim" && selectedOffer && (
              <div className="privilege-checkout">
                {!claimSubmitted ? (
                  <>
                    <div className="checkout-header">
                      <div className="modal-icon">
                        <Crown size={22} />
                      </div>

                      <span className="modal-kicker">
                        SOVEREIGN PRIVILEGE INITIATION
                      </span>

                      <h2>Claim Your Privilege</h2>

                      <p>
                        Secure your selected institutional privilege.
                      </p>
                    </div>

                    {/* PROGRESS */}

                    <div className="checkout-progress">
                      {[1, 2, 3].map((step) => (
                        <div
                          key={step}
                          className={`checkout-progress-step ${
                            claimStep >= step ? "active" : ""
                          }`}
                        >
                          <span>
                            {claimStep > step ? (
                              <Check size={14} />
                            ) : (
                              step
                            )}
                          </span>

                          <small>
                            {step === 1
                              ? "Review"
                              : step === 2
                                ? "Settlement"
                                : "Confirm"}
                          </small>
                        </div>
                      ))}
                    </div>

                    {/* STEP 1 */}

                    {claimStep === 1 && (
                      <div className="checkout-stage">
                        <h3>Privilege Summary</h3>

                        <div className="checkout-product">
                          <div className="checkout-product-logo">
                            {selectedOffer.logo}
                          </div>

                          <div>
                            <strong>
                              {selectedOffer.title}
                            </strong>

                            <small>
                              {selectedOffer.category}
                            </small>
                          </div>
                        </div>

                        <p className="checkout-description">
                          {selectedOffer.description}
                        </p>

                        <label
                          className="checkout-label"
                          htmlFor="claim-quantity"
                        >
                          Select quantity
                        </label>

                        <div className="quantity-control">
                          <button
                            type="button"
                            disabled={claimQuantity <= 1}
                            onClick={() =>
                              setClaimQuantity((value) =>
                                Math.max(1, value - 1)
                              )
                            }
                          >
                            −
                          </button>

                          <strong>{claimQuantity}</strong>

                          <button
                            type="button"
                            disabled={claimQuantity >= 10}
                            onClick={() =>
                              setClaimQuantity((value) =>
                                Math.min(10, value + 1)
                              )
                            }
                          >
                            +
                          </button>
                        </div>

                        <div className="checkout-total">
                          <span>Estimated total</span>

                          <strong>
                            {formatRupees(getClaimTotal())}
                          </strong>
                        </div>
                      </div>
                    )}

                    {/* STEP 2 */}

                    {claimStep === 2 && (
                      <div className="checkout-stage">
                        <h3>Settlement Details</h3>

                        <label className="checkout-label">
                          Select settlement method
                        </label>

                        <div className="settlement-options">
                          <button
                            type="button"
                            className={
                              settlementMethod === "vault"
                                ? "selected"
                                : ""
                            }
                            onClick={() =>
                              setSettlementMethod("vault")
                            }
                          >
                            <Wallet size={20} />

                            <span>
                              <strong>Vault Balance</strong>
                              <small>
                                Subject to available balance
                              </small>
                            </span>

                            {settlementMethod === "vault" && (
                              <CheckCircle2 size={17} />
                            )}
                          </button>

                          <button
                            type="button"
                            className={
                              settlementMethod === "bank"
                                ? "selected"
                                : ""
                            }
                            onClick={() =>
                              setSettlementMethod("bank")
                            }
                          >
                            <Landmark size={20} />

                            <span>
                              <strong>Bank Transfer</strong>
                              <small>
                                Manual settlement approval required
                              </small>
                            </span>

                            {settlementMethod === "bank" && (
                              <CheckCircle2 size={17} />
                            )}
                          </button>
                        </div>

                        <label
                          className="checkout-label"
                          htmlFor="purchaser-name"
                        >
                          Purchaser name
                        </label>

                        <input
                          id="purchaser-name"
                          className="modal-input"
                          value={purchaserName}
                          onChange={(event) =>
                            setPurchaserName(event.target.value)
                          }
                          placeholder="Enter full name"
                        />

                        <label
                          className="checkout-label"
                          htmlFor="purchaser-email"
                        >
                          Email address
                        </label>

                        <input
                          id="purchaser-email"
                          className="modal-input"
                          type="email"
                          value={purchaserEmail}
                          onChange={(event) =>
                            setPurchaserEmail(event.target.value)
                          }
                          placeholder="Enter email address"
                        />

                        <label
                          className="checkout-label"
                          htmlFor="purchaser-phone"
                        >
                          Contact number (optional)
                        </label>

                        <input
                          id="purchaser-phone"
                          className="modal-input"
                          type="tel"
                          value={purchaserPhone}
                          onChange={(event) =>
                            setPurchaserPhone(event.target.value)
                          }
                          placeholder="Enter contact number"
                        />

                        <label className="checkout-terms">
                          <input
                            type="checkbox"
                            checked={termsAccepted}
                            onChange={(event) =>
                              setTermsAccepted(event.target.checked)
                            }
                          />

                          <span>
                            I confirm that the details are correct
                            and agree to the privilege terms and
                            settlement conditions.
                          </span>
                        </label>
                      </div>
                    )}

                    {/* STEP 3 */}

                    {claimStep === 3 && (
                      <div className="checkout-stage">
                        <h3>Review & Confirm</h3>

                        <div className="checkout-confirm-product">
                          <strong>{selectedOffer.title}</strong>
                          <span>{selectedOffer.brand}</span>
                        </div>

                        <div className="checkout-breakdown">
                          <div>
                            <span>Unit price</span>
                            <strong>{selectedOffer.price}</strong>
                          </div>

                          <div>
                            <span>Quantity</span>
                            <strong>{claimQuantity}</strong>
                          </div>

                          <div>
                            <span>Settlement method</span>
                            <strong>
                              {settlementMethod === "vault"
                                ? "Vault Balance"
                                : "Bank Transfer"}
                            </strong>
                          </div>

                          <div>
                            <span>Purchaser</span>
                            <strong>{purchaserName}</strong>
                          </div>

                          <div>
                            <span>Email</span>
                            <strong>{purchaserEmail}</strong>
                          </div>

                          <div className="checkout-grand-total">
                            <span>Total estimated amount</span>

                            <strong>
                              {formatRupees(getClaimTotal())}
                            </strong>
                          </div>
                        </div>

                        <div className="modal-notice">
                          <ShieldCheck size={18} />

                          Confirmation prepares a privilege
                          initiation request. Actual payment and
                          order creation require backend integration
                          and approval.
                        </div>
                      </div>
                    )}

                    {/* CHECKOUT NAVIGATION */}

                    <div className="checkout-actions">
                      {claimStep > 1 && (
                        <button
                          type="button"
                          className="checkout-back-button"
                          onClick={() =>
                            setClaimStep((step) => step - 1)
                          }
                        >
                          <ChevronLeft size={15} />
                          Back
                        </button>
                      )}

                      <button
                        type="button"
                        className="modal-primary-button"
                        onClick={
                          claimStep === 3
                            ? confirmClaim
                            : continueClaim
                        }
                      >
                        {claimStep === 1
                          ? "Continue to Settlement"
                          : claimStep === 2
                            ? "Review Order"
                            : "Confirm Initiation"}

                        <ArrowRight size={15} />
                      </button>
                    </div>
                  </>
                ) : (
                  /* SUCCESS SCREEN */

                  <div className="checkout-success">
                    <div className="checkout-success-icon">
                      <CheckCircle2 size={38} />
                    </div>

                    <span className="modal-kicker">
                      REQUEST PREPARED
                    </span>

                    <h2>Privilege Request Created!</h2>

                    <p>
                      Your initiation request has been prepared
                      for institutional processing. No payment
                      has been taken.
                    </p>

                    <div className="checkout-reference">
                      <span>Request Reference</span>
                      <strong>{claimReference}</strong>
                    </div>

                    <div className="checkout-success-details">
                      <div>
                        <span>Privilege</span>
                        <strong>{selectedOffer.title}</strong>
                      </div>

                      <div>
                        <span>Estimated amount</span>
                        <strong>
                          {formatRupees(getClaimTotal())}
                        </strong>
                      </div>

                      <div>
                        <span>Settlement</span>
                        <strong>
                          {settlementMethod === "vault"
                            ? "Vault Balance"
                            : "Bank Transfer"}
                        </strong>
                      </div>
                    </div>

                    <button
                      type="button"
                      className="modal-primary-button"
                      onClick={finishClaim}
                    >
                      Done <CheckCircle2 size={15} />
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* SUBSCRIPTION MANAGEMENT MODALS */}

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

                  <span className="modal-kicker">
                    SUBSCRIPTION MANAGEMENT
                  </span>

                  <h2>{selectedSubscription.name}</h2>

                  <p className="modal-description">
                    {selectedSubscription.reference}
                  </p>

                  <div className="modal-info-grid">
                    <div>
                      <span>Procured date</span>
                      <strong>
                        {selectedSubscription.date}
                      </strong>
                    </div>

                    <div>
                      <span>Settlement volume</span>
                      <strong>
                        {selectedSubscription.amount}
                      </strong>
                    </div>
                  </div>

                  {modal === "topup" && (
                    <>
                      <label
                        className="modal-field-label"
                        htmlFor="topup-amount"
                      >
                        Top-up amount (₹)
                      </label>

                      <input
                        id="topup-amount"
                        className="modal-input"
                        type="number"
                        min="1"
                        value={topUpAmount}
                        onChange={(event) =>
                          setTopUpAmount(event.target.value)
                        }
                      />
                    </>
                  )}

                  {modal === "buyanother" && (
                    <>
                      <label
                        className="modal-field-label"
                        htmlFor="buy-quantity"
                      >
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
                              Math.min(
                                20,
                                Number(event.target.value) || 1
                              )
                            )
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
                    type="button"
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
