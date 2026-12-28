import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Bell, ChevronDown, Gem, Menu, MessageSquare, ScanQrCode, Search } from "lucide-react";
import { Bell, ChevronDown, LayoutGrid, LogOut, Menu, MessageSquare, ScanQrCode, UserRound } from "lucide-react";
import { ROUTES } from "../../utils/constants";

interface TopNavbarProps {
  userName?: string;
  userRole?: string;
  avatarUrl?: string;
  vaultBalance?: number;
  onMenuClick?: () => void;
  onScanQR?: () => void;
  onNotifications?: () => void;
  onMessages?: () => void;
  onSearch?: (query: string) => void;
  onLogout?: () => void;
}

const PILL = "h-9 shrink-0 items-center rounded-full border border-slate-200 bg-slate-50 md:h-11";
const ICON_BTN = `${PILL} flex w-9 justify-center text-slate-700 hover:bg-slate-100 md:w-11`;
const IS_MAC = typeof navigator !== "undefined" && /Mac/i.test(navigator.userAgent);

export default function TopNavbar({
  userName = "Vikramaditya S.",
  userName = "Member",
  userRole = "Sovereign Patron",
  avatarUrl = "",
  vaultBalance = 485250,
  onMenuClick,
  onScanQR = () => {},
  onNotifications = () => {},
  onMessages = () => {},
  onSearch = () => {},
  onLogout = () => {},
}: TopNavbarProps) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  const fullBalance = vaultBalance.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  const shortBalance = new Intl.NumberFormat("en-IN", {
    notation: "compact",
    maximumFractionDigits: 2,
  }).format(vaultBalance);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchRef.current?.focus();
      }
      if (e.key === "Escape") setOpen(false);
    };
    const onClick = (e: MouseEvent) => {
      if (!menuRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onClick);
    };
  }, []);

  return (
    <header className="sticky top-0 z-30 w-full overflow-x-clip border-b border-slate-200 bg-white">
      <div className="flex h-14 flex-nowrap items-center gap-1 px-1.5 min-[240px]:h-16 min-[240px]:px-2 md:h-[72px] md:gap-2 md:px-6">
        {onMenuClick && (
          <button
            type="button"
            aria-label="Open menu"
            onClick={onMenuClick}
            className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-slate-700 hover:bg-slate-100 min-[240px]:h-9 min-[240px]:w-9 lg:hidden"
          >
            <Menu size={18} />
          </button>
        )}

        <Link to={ROUTES.dashboard} aria-label="Aureus home" className="flex shrink-0 items-center gap-2">
          <span className="grid h-7 w-7 place-items-center rounded-lg bg-[#0b1b3b] text-[#e6c36a] min-[240px]:h-8 min-[240px]:w-8">
            <Gem size={16} />
          </span>
          <span className="hidden font-display text-lg font-extrabold tracking-tight text-[#0b1b3b] sm:inline">
            AUREUS
          </span>
        </Link>

        <label className="hidden h-9 min-w-0 flex-1 items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-2 focus-within:border-[#c9a14a] min-[220px]:flex md:ml-2 md:h-11 md:max-w-[220px] md:px-3">
          <Search size={16} className="shrink-0 text-slate-500" />
          <input
          id="search-input"
            ref={searchRef}
            type="search"
            aria-label="Search services"
            placeholder="Search services"
          <span className="font-display text-lg font-extrabold tracking-tight text-[#0b1b3b]">
            AUREUS
          </span>
          <span className="hidden rounded-md bg-[#eef2ff] px-2 py-0.5 text-[11px] font-semibold tracking-wide text-slate-600 sm:inline">
            VAULT
          </span>
        </Link>

        <label className="hidden h-9 min-w-0 flex-1 items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 focus-within:border-[#c9a14a] min-[220px]:flex md:ml-2 md:h-11 md:max-w-[230px] md:px-3.5">
          <LayoutGrid size={16} className="shrink-0 text-slate-500" />
          <input
            id="search-input"
            ref={searchRef}
            type="search"
            aria-label="Search credit"
            placeholder="Search credit..."
            onKeyDown={(e) => {
              const query = e.currentTarget.value.trim();
              if (e.key === "Enter" && query) onSearch(query);
            }}
            className="w-full min-w-0 bg-transparent text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none"
          />
          <kbd className="hidden shrink-0 rounded border border-slate-300 bg-white px-1.5 text-[10px] text-slate-500 md:block">
          <kbd className="hidden shrink-0 rounded-md border border-slate-300 bg-white px-1.5 py-0.5 text-[10px] text-slate-500 md:block">
            {IS_MAC ? "⌘K" : "Ctrl K"}
          </kbd>
        </label>

        <button
          type="button"
          onClick={onScanQR}
          aria-label="Scan QR"
          className={`${ICON_BTN} hidden min-[300px]:flex lg:w-auto lg:gap-2 lg:px-4`}
        >
          <ScanQrCode size={18} />
          <span className="hidden whitespace-nowrap text-sm font-semibold lg:inline">Scan QR</span>
        </button>

        <div className={`${PILL} hidden gap-1.5 whitespace-nowrap px-2 min-[360px]:flex md:px-4`}>
          <span className="h-2 w-2 rounded-full bg-emerald-500" />
          <span className="hidden text-xs text-slate-500 md:inline">Vault:</span>
          <span className="text-xs font-bold text-slate-900 md:hidden">₹{shortBalance}</span>
          <span className="hidden text-sm font-bold text-slate-900 md:inline">₹ {fullBalance}</span>
        <div className="hidden h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-[#e6c875] bg-[#fffdf5] px-2.5 min-[360px]:flex md:h-11 md:px-4">
          <span className="hidden text-xs text-slate-500 md:inline">Ledger:</span>
          <span className="text-xs font-bold text-[#0b1b3b] md:hidden">₹{shortBalance}</span>
          <span className="hidden text-sm font-bold text-[#0b1b3b] md:inline">₹ {fullBalance}</span>
        </div>

        <button
          type="button"
          onClick={onNotifications}
          aria-label="Notifications"
          className={`${ICON_BTN} relative ml-auto hidden min-[180px]:flex md:ml-auto`}
        >
          <Bell size={18} />
          <span className="absolute right-2 top-1.5 h-2 w-2 rounded-full bg-red-500 ring-2 ring-white md:top-2.5" />
        </button>
        <button
          type="button"
          onClick={onMessages}
          aria-label="Messages"
          className={`${ICON_BTN} hidden min-[320px]:flex`}
        >
          <MessageSquare size={18} />
        </button>

        <span className="mx-1 hidden h-8 w-px shrink-0 bg-slate-200 md:block" />

        <div ref={menuRef} className="relative ml-auto shrink-0 min-[180px]:ml-0">
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-label="User menu"
            className="flex items-center gap-2"
          >
            {avatarUrl ? (
              <img src={avatarUrl} alt="" className="h-7 w-7 rounded-full object-cover min-[240px]:h-8 min-[240px]:w-8 md:h-10 md:w-10" />
            ) : (
              <span className="grid h-7 w-7 place-items-center rounded-full bg-[#0b1b3b] text-xs font-semibold text-[#e6c36a] min-[240px]:h-8 min-[240px]:w-8 min-[240px]:text-sm md:h-10 md:w-10">
                {userName.charAt(0)}
              <img
                src={avatarUrl}
                alt={userName}
                className="h-7 w-7 rounded-full border border-slate-200 object-cover min-[240px]:h-8 min-[240px]:w-8 md:h-10 md:w-10"
              />
            ) : (
              <span className="grid h-7 w-7 place-items-center rounded-full bg-[#0b1b3b] text-xs font-semibold text-[#f5d57a] min-[240px]:h-8 min-[240px]:w-8 min-[240px]:text-sm md:h-10 md:w-10">
                {userName
                  .split(" ")
                  .filter(Boolean)
                  .map((part) => part.charAt(0))
                  .join("")
                  .slice(0, 2)
                  .toUpperCase()}
              </span>
            )}
            <span className="hidden whitespace-nowrap text-left leading-tight lg:block">
              <span className="block text-sm font-semibold text-slate-900">{userName}</span>
              <span className="block text-xs text-slate-500">{userRole}</span>
            </span>
            <ChevronDown size={16} className="hidden text-slate-500 md:block" />
          </button>

          {open && (
            <div className="absolute right-0 mt-3 w-52 max-w-[calc(100vw-1rem)] rounded-xl border border-slate-200 bg-white p-2 shadow-lg">
              <div className="border-b border-slate-100 px-3 py-2">
                <p className="text-sm font-semibold text-slate-900">{userName}</p>
                <p className="text-xs text-slate-500">{userRole}</p>
              </div>
                <p className="truncate text-sm font-semibold text-slate-900">{userName}</p>
                <p className="truncate text-xs text-slate-500">{userRole}</p>
              </div>
              <Link
                to={ROUTES.profile}
                onClick={() => setOpen(false)}
                className="mt-1 flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm font-medium text-slate-700 hover:bg-slate-100"
              >
                <UserRound size={15} className="text-slate-500" />
                Profile &amp; Services
              </Link>
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  onLogout();
                }}
                className="block w-full rounded-lg px-3 py-2 text-left text-sm text-red-600 hover:bg-red-50"
              >
                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm font-medium text-red-600 hover:bg-red-50"
              >
                <LogOut size={15} />
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
