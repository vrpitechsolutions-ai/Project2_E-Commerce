import { useCallback, useEffect, useMemo, useRef, useState, type ChangeEvent } from "react";
import jsQR from "jsqr";
import QRCode from "qrcode";
import {
  BadgeCheck,
  Bell,
  Building,
  Building2,
  Camera,
  Check,
  CheckCircle2,
  Copy,
  Download,
  Flashlight,
  Headphones,
  ImageUp,
  Landmark,
  Lock,
  Plane,
  QrCode,
  ScanQrCode,
  Search,
  Share2,
  Shield,
  Wallet,
  X,
} from "lucide-react";
import { formatINR } from "../../../utils/formatters";

interface SovereignScannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  userName?: string;
  vaultBalance?: number;
}

interface MerchantEscrow {
  id: string;
  name: string;
  subtitle: string;
  vpa: string;
  defaultAmount: number;
  icon: "hotel" | "aviation" | "building" | "landmark";
}

interface DecodedQrPayload {
  raw: string;
  kind: "upi" | "url" | "text";
  payeeName?: string;
  vpa?: string;
  amount?: string;
  note?: string;
}

interface BarcodeDetectorResult {
  rawValue?: string;
}

interface BarcodeDetectorLike {
  detect(source: ImageBitmapSource): Promise<BarcodeDetectorResult[]>;
}

const MERCHANTS: MerchantEscrow[] = [
  {
    id: "taj",
    name: "Taj Mahal Palace",
    subtitle: "Mumbai • ₹ 1,42,000",
    vpa: "tajpalace.colaba@aureus",
    defaultAmount: 142000,
    icon: "hotel",
  },
  {
    id: "bombardier",
    name: "Bombardier Aviation",
    subtitle: "Escrow Rail • Verified",
    vpa: "charter.escrow@aureus",
    defaultAmount: 480000,
    icon: "aviation",
  },
  {
    id: "oberoi",
    name: "Oberoi Sky City",
    subtitle: "Monthly Escrow #772",
    vpa: "oberoi.skycity@aureus",
    icon: "building",
    defaultAmount: 95000,
  },
  {
    id: "dlf",
    name: "DLF CyberCity Lease",
    subtitle: "Commercial RTGS",
    vpa: "dlf.cybercity@aureus",
    defaultAmount: 215000,
    icon: "landmark",
  },
];

const MERCHANT_ICONS = {
  hotel: Building2,
  aviation: Plane,
  building: Building,
  landmark: Landmark,
};

const IS_MAC = typeof navigator !== "undefined" && /Mac/i.test(navigator.userAgent);

function parseQrPayload(rawText: string): DecodedQrPayload {
  const raw = rawText.trim();
  if (raw.toLowerCase().startsWith("upi://")) {
    try {
      const parsed = new URL(raw);
      return {
        raw,
        kind: "upi",
        payeeName: parsed.searchParams.get("pn") || "Verified UPI Merchant",
        vpa: parsed.searchParams.get("pa") || undefined,
        amount: parsed.searchParams.get("am") || "",
        note: parsed.searchParams.get("tn") || undefined,
      };
    } catch {
      return { raw, kind: "text" };
    }
  }
  if (/^https?:\/\//i.test(raw)) {
    return { raw, kind: "url" };
  }
  return { raw, kind: "text" };
}

function createQrMatrix(value: string): { size: number; darkCells: Array<[number, number]> } {
  const qr = QRCode.create(value, { errorCorrectionLevel: "H" });
  const size = qr.modules.size;
  const centerStart = Math.floor(size / 2) - 2;
  const centerEnd = Math.floor(size / 2) + 2;
  const darkCells: Array<[number, number]> = [];

  for (let row = 0; row < size; row += 1) {
    for (let col = 0; col < size; col += 1) {
      const inCenterBadge =
        row >= centerStart && row <= centerEnd && col >= centerStart && col <= centerEnd;
      if (!inCenterBadge && qr.modules.get(row, col)) {
        darkCells.push([col + 1, row + 1]);
      }
    }
  }
  return { size, darkCells };
}

function buildSovereignQrSvg(value: string, vpa: string): string {
  const { size, darkCells } = createQrMatrix(value);
  const viewSize = size + 2;
  const badgeSize = 5;
  const badgeOffset = (viewSize - badgeSize) / 2;
  const center = viewSize / 2;

  const rects = darkCells
    .map(([x, y]) => `<rect x="${x}" y="${y}" width="1" height="1" fill="#0b1a38" />`)
    .join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${viewSize} ${viewSize}" width="512" height="512" role="img" aria-label="Sovereign QR for ${vpa}">
  <rect width="${viewSize}" height="${viewSize}" rx="2" fill="#ffffff"/>
  ${rects}
  <rect x="${badgeOffset}" y="${badgeOffset}" width="${badgeSize}" height="${badgeSize}" rx="1" fill="#0b1a38" stroke="#e2bf6a" stroke-width="0.45"/>
  <text x="${center}" y="${center + 1.05}" text-anchor="middle" fill="#f3d98b" font-family="Plus Jakarta Sans, Inter, sans-serif" font-size="3" font-weight="700">A</text>
</svg>`;
}

async function decodeCanvasQr(canvas: HTMLCanvasElement): Promise<string | null> {
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx || canvas.width === 0 || canvas.height === 0) return null;

  const BarcodeDetectorCtor = (
    window as unknown as {
      BarcodeDetector?: new (opts: { formats: string[] }) => BarcodeDetectorLike;
    }
  ).BarcodeDetector;

  if (BarcodeDetectorCtor) {
    try {
      const detector = new BarcodeDetectorCtor({ formats: ["qr_code"] });
      const results = await detector.detect(canvas);
      const match = results.find((item) => item.rawValue?.trim());
      if (match?.rawValue) return match.rawValue;
    } catch {
      // Fall back to jsQR if native BarcodeDetector fails.
    }
  }

  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const decoded = jsQR(imageData.data, imageData.width, imageData.height, {
    inversionAttempts: "attemptBoth",
  });
  return decoded?.data ?? null;
}

export default function SovereignScannerModal({
  isOpen,
  onClose,
  userName = "Vikramaditya Singhania",
  vaultBalance = 485250,
}: SovereignScannerModalProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState<"scan" | "identity">("scan");
  const [torchOn, setTorchOn] = useState(false);
  const [copied, setCopied] = useState(false);
  const [selectedMerchantId, setSelectedMerchantId] = useState<string>("taj");
  const [showAllMerchants, setShowAllMerchants] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");
  const [cameraState, setCameraState] = useState<"idle" | "starting" | "live" | "denied">("idle");
  const [decodedQr, setDecodedQr] = useState<DecodedQrPayload | null>(null);
  const [settleAmount, setSettleAmount] = useState("");

  const searchRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const displayName = userName.trim() || "Vikramaditya Singhania";
  const vpaAddress = "vikramaditya@aureus";
  const sovereignQrUri = useMemo(
    () => `upi://pay?pa=${vpaAddress}&pn=${encodeURIComponent(displayName)}&cu=INR`,
    [displayName]
  );
  const qrMatrix = useMemo(() => createQrMatrix(sovereignQrUri), [sovereignQrUri]);
  const qrViewSize = qrMatrix.size + 2;
  const qrBadgeSize = 5;
  const qrBadgeOffset = (qrViewSize - qrBadgeSize) / 2;
  const qrCenter = qrViewSize / 2;

  const formattedBalance = vaultBalance.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  const filteredMerchants = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return MERCHANTS;
    return MERCHANTS.filter(
      (m) =>
        m.name.toLowerCase().includes(query) ||
        m.subtitle.toLowerCase().includes(query) ||
        m.vpa.toLowerCase().includes(query)
    );
  }, [searchQuery]);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setTorchOn(false);
    setCameraState("idle");
  }, []);

  const handleDecodedValue = useCallback(
    (rawValue: string) => {
      const parsed = parseQrPayload(rawValue);
      setDecodedQr(parsed);
      setSettleAmount(parsed.amount || "");
      setStatusMessage(
        parsed.kind === "upi"
          ? `QR verified: ${parsed.payeeName} (${parsed.vpa ?? "UPI"})`
          : "QR payload decoded and ready for verification."
      );
      stopCamera();
    },
    [stopCamera]
  );

  const startCamera = useCallback(async () => {
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraState("denied");
      setStatusMessage("Camera API is unavailable here. Allow camera in HTTPS/localhost or upload a QR image.");
      return;
    }

    stopCamera();
    setCameraState("starting");
    setStatusMessage("Requesting camera permission...");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: "environment" },
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
        audio: false,
      });

      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setCameraState("live");
      setStatusMessage("Camera active. Align any QR code inside the frame.");
    } catch {
      stopCamera();
      setCameraState("denied");
      setStatusMessage("Camera permission required. Click Allow Camera Access or upload a QR image.");
    }
  }, [stopCamera]);

  const scanCurrentVideoFrame = useCallback(async (): Promise<string | null> => {
    const video = videoRef.current;
    if (!video || video.readyState < 2 || video.videoWidth === 0 || video.videoHeight === 0) {
      return null;
    }
    const canvas = canvasRef.current ?? document.createElement("canvas");
    canvasRef.current = canvas;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return null;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    return decodeCanvasQr(canvas);
  }, []);

  useEffect(() => {
    if (!isOpen) {
      stopCamera();
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchRef.current?.focus();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
      stopCamera();
    };
  }, [isOpen, onClose, stopCamera]);

  useEffect(() => {
    if (!isOpen || activeTab !== "scan" || decodedQr) {
      if (activeTab !== "scan") stopCamera();
      return;
    }
    void startCamera();
  }, [activeTab, decodedQr, isOpen, startCamera, stopCamera]);

  useEffect(() => {
    if (!isOpen || activeTab !== "scan" || cameraState !== "live" || decodedQr) return;

    let cancelled = false;
    const timer = window.setInterval(() => {
      if (cancelled) return;
      void scanCurrentVideoFrame().then((raw) => {
        if (!cancelled && raw) handleDecodedValue(raw);
      });
    }, 250);

    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, [activeTab, cameraState, decodedQr, handleDecodedValue, isOpen, scanCurrentVideoFrame]);

  if (!isOpen) return null;

  async function handleToggleTorch() {
    const nextTorch = !torchOn;
    const track = streamRef.current?.getVideoTracks()[0];
    if (track && typeof track.applyConstraints === "function") {
      try {
        const capabilities = track.getCapabilities?.() as { torch?: boolean } | undefined;
        if (capabilities?.torch) {
          await track.applyConstraints({
            advanced: [{ torch: nextTorch } as MediaTrackConstraintSet],
          });
          setTorchOn(nextTorch);
          setStatusMessage(nextTorch ? "Hardware optical torch enabled." : "Hardware optical torch off.");
          return;
        }
      } catch {
        // Fall back to visual frame illumination below.
      }
    }
    setTorchOn(nextTorch);
    setStatusMessage(nextTorch ? "Optical frame torch enabled." : "Optical frame torch off.");
  }

  async function handleCapture() {
    if (cameraState !== "live") {
      setDecodedQr(null);
      setActiveTab("scan");
      await startCamera();
      return;
    }
    const raw = await scanCurrentVideoFrame();
    if (raw) {
      handleDecodedValue(raw);
    } else {
      setStatusMessage("No QR code detected in frame. Hold steady inside the gold brackets.");
    }
  }

  async function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setActiveTab("scan");
    const objectUrl = URL.createObjectURL(file);
    try {
      const img = new Image();
      await new Promise<void>((resolve, reject) => {
        img.onload = () => resolve();
        img.onerror = () => reject(new Error("Image load failed"));
        img.src = objectUrl;
      });

      const canvas = canvasRef.current ?? document.createElement("canvas");
      canvasRef.current = canvas;
      const maxDim = 1024;
      const scale = Math.min(
        1,
        maxDim / Math.max(img.naturalWidth || 512, img.naturalHeight || 512)
      );
      canvas.width = Math.max(256, Math.round((img.naturalWidth || 512) * scale));
      canvas.height = Math.max(256, Math.round((img.naturalHeight || 512) * scale));

      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      if (!ctx) return;
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

      const raw = await decodeCanvasQr(canvas);
      if (raw) {
        handleDecodedValue(raw);
      } else {
        setStatusMessage(`No QR code detected in "${file.name}". Please upload a clear QR image.`);
      }
    } catch {
      setStatusMessage(`Unable to read "${file.name}". Please select a valid PNG, JPG, or SVG QR image.`);
    } finally {
      URL.revokeObjectURL(objectUrl);
    }
  }

  async function handleCopyValue(textToCopy = vpaAddress) {
    try {
      await navigator.clipboard?.writeText(textToCopy);
      setCopied(true);
      setStatusMessage(`Copied "${textToCopy}" to clipboard.`);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setStatusMessage(`Value: ${textToCopy}`);
    }
  }

  async function handleShareQr() {
    const shareText = `Send instant UPI / BharatQR settlement to ${displayName} (${vpaAddress})`;
    if (navigator.share) {
      try {
        await navigator.share({
          title: "Aureus Sovereign QR",
          text: shareText,
        });
        return;
      } catch {
        // Fallback to clipboard copy if share sheet is dismissed.
      }
    }
    await handleCopyValue(vpaAddress);
  }

  function handleDownloadQr() {
    const svgContent = buildSovereignQrSvg(sovereignQrUri, vpaAddress);
    const blob = new Blob([svgContent], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "aureus-sovereign-qr.svg";
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    URL.revokeObjectURL(url);
    setStatusMessage("Downloaded high-resolution Sovereign QR (SVG).");
  }

  function handleAuthorizePayment() {
    if (!decodedQr) return;
    const numericAmount = Number(settleAmount);
    const amountLabel = numericAmount > 0 ? ` for ${formatINR(numericAmount)}` : "";
    setStatusMessage(
      `Optical clearing authorized${amountLabel} to ${decodedQr.payeeName ?? decodedQr.vpa ?? "recipient"}.`
    );
    setDecodedQr(null);
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Sovereign Scanner and Clearance"
      className="fixed inset-0 z-50 flex flex-col overflow-y-auto overflow-x-hidden bg-navy-950 bg-[radial-gradient(ellipse_at_top,rgba(30,51,102,0.45),rgba(11,26,56,0.98)_65%)] font-sans text-white"
    >
      {/* Top Scanner Navbar */}
      <header className="sticky top-0 z-20 border-b border-white/10 bg-navy-950/95 px-2 py-2.5 backdrop-blur min-[240px]:px-3 sm:px-6 sm:py-3">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-2 sm:flex-nowrap sm:gap-3">
          <div className="flex min-w-0 flex-1 items-center gap-2 sm:flex-initial">
            <div className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-gold-300 via-gold-400 to-gold-500 text-navy-950 shadow-sm min-[240px]:h-9 min-[240px]:w-9">
              <Shield className="h-4 w-4 fill-navy-950" strokeWidth={2} />
            </div>
            <div className="min-w-0">
              <p className="truncate font-display text-xs font-semibold tracking-tight text-white min-[240px]:text-sm">
                AUREUS LUXE
              </p>
              <p className="hidden truncate text-[11px] font-semibold uppercase tracking-wider text-gold-300/90 min-[280px]:block">
                Sovereign Scanner &amp; Clearance
              </p>
            </div>
          </div>

          <div className="hidden items-center gap-1.5 whitespace-nowrap rounded-full border border-emerald-400/20 bg-navy-900/90 px-3 py-1.5 text-xs font-medium text-emerald-300 xl:flex">
            <span className="h-2 w-2 rounded-full bg-emerald-400" aria-hidden="true" />
            <span>NPCI / UPI 2.0 Optical Rail • Active</span>
          </div>

          <label
            htmlFor="scanner-search"
            className="hidden h-10 min-w-[175px] flex-1 items-center gap-2 rounded-full border border-white/10 bg-navy-900/90 px-3.5 focus-within:border-gold-400/60 md:flex md:max-w-[260px]"
          >
            <Search size={14} className="shrink-0 text-slate-400" />
            <input
              id="scanner-search"
              name="scannerSearch"
              ref={searchRef}
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label="Search VPA, IFCS or Merchant"
              placeholder="Search VPA, IFCS or Merch..."
              className="w-full min-w-0 bg-transparent text-xs text-white placeholder:text-slate-400 focus:outline-none"
            />
            <kbd className="hidden shrink-0 rounded border border-white/15 bg-navy-800 px-1.5 py-0.5 text-[10px] text-slate-400 xl:block">
              {IS_MAC ? "⌘K" : "Ctrl K"}
            </kbd>
          </label>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
            <div className="hidden h-10 items-center gap-2 whitespace-nowrap rounded-full border border-white/10 bg-navy-900/90 px-3.5 text-xs font-semibold tabular-nums text-white sm:flex">
              <Wallet size={14} className="shrink-0 text-gold-400" />
              <span>₹ {formattedBalance}</span>
            </div>

            <button
              type="button"
              onClick={() => {
                setDecodedQr(null);
                setActiveTab("scan");
                void startCamera();
              }}
              className="hidden h-10 items-center gap-1.5 whitespace-nowrap rounded-full bg-gold-400 px-3.5 text-xs font-bold text-navy-950 shadow-sm transition hover:bg-gold-300 min-[360px]:inline-flex"
            >
              <ScanQrCode size={15} />
              <span>Scan QR</span>
            </button>

            <button
              type="button"
              aria-label="Concierge support"
              onClick={() => setStatusMessage("24/7 Sovereign Optical Audit Rail is connected.")}
              className="hidden h-10 w-10 place-items-center rounded-full border border-white/10 bg-navy-900/90 text-slate-300 transition hover:bg-navy-800 hover:text-white lg:grid"
            >
              <Headphones size={16} />
            </button>

            <button
              type="button"
              aria-label="Notifications"
              onClick={() => setStatusMessage("All 38 merchant clearances are synced.")}
              className="relative hidden h-10 w-10 place-items-center rounded-full border border-white/10 bg-navy-900/90 text-slate-300 transition hover:bg-navy-800 hover:text-white lg:grid"
            >
              <Bell size={16} />
              <span className="absolute right-2.5 top-2.5 h-2 w-2 rounded-full bg-gold-400" />
            </button>

            <button
              type="button"
              aria-label="Esc to Exit"
              onClick={onClose}
              className="inline-flex h-8 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-full border border-white/15 bg-navy-900/90 px-2.5 text-xs font-semibold text-slate-200 transition hover:border-gold-400/50 hover:bg-navy-800 hover:text-white min-[240px]:h-9 min-[240px]:px-3 sm:h-10 sm:px-4"
            >
              <X size={14} className="shrink-0" />
              <span className="hidden min-[260px]:inline">Esc to Exit</span>
            </button>
          </div>
        </div>
      </header>

      {/* Center Optical Scanner Stage */}
      <div className="flex flex-1 flex-col items-center justify-center px-2 py-4 min-[240px]:px-3 min-[240px]:py-5 sm:px-6 sm:py-7">
        <div className="inline-flex max-w-full flex-wrap items-center justify-center gap-1.5 rounded-2xl border border-white/15 bg-navy-900/85 px-2.5 py-1.5 text-center text-[10px] font-semibold leading-snug tracking-wide text-slate-200 shadow-sm min-[260px]:rounded-full min-[260px]:px-4 min-[260px]:text-xs min-[260px]:uppercase min-[260px]:tracking-widest">
          <Shield size={13} className="shrink-0 text-gold-400" />
          <span className="min-w-0 break-words">
            Sovereign Clearance Chamber • Zero-Day Optical Encrypted
          </span>
        </div>

        {/* Optical Viewfinder or Decoded Result */}
        {decodedQr ? (
          <div className="mt-5 w-full max-w-md rounded-2xl border border-gold-400/40 bg-navy-900/90 p-4 shadow-2xl min-[260px]:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-300">
                <CheckCircle2 size={14} />
                QR Verified
              </span>
              <span className="text-xs font-semibold uppercase tracking-wider text-gold-300">
                {decodedQr.kind.toUpperCase()} RAIL
              </span>
            </div>

            {decodedQr.kind === "upi" ? (
              <div className="mt-4 space-y-3">
                <div>
                  <p className="text-xs text-slate-400">Payee Identity</p>
                  <p className="font-display text-lg font-semibold text-white break-words">
                    {decodedQr.payeeName}
                  </p>
                  {decodedQr.vpa && (
                    <p className="text-xs font-medium text-gold-300 break-all">{decodedQr.vpa}</p>
                  )}
                </div>

                <label htmlFor="scanner-settle-amount" className="block text-xs font-semibold text-slate-300">
                  Settlement Amount (₹)
                </label>
                <input
                  id="scanner-settle-amount"
                  name="settleAmount"
                  type="number"
                  min="1"
                  step="0.01"
                  value={settleAmount}
                  onChange={(e) => setSettleAmount(e.target.value)}
                  placeholder="Enter amount in INR"
                  className="h-10 w-full rounded-xl border border-white/15 bg-navy-950/90 px-3 text-sm font-semibold tabular-nums text-white outline-none focus:border-gold-400"
                />

                <div className="flex flex-wrap gap-2 pt-1">
                  <button
                    type="button"
                    onClick={handleAuthorizePayment}
                    className="flex-1 rounded-full bg-gold-400 px-4 py-2.5 text-sm font-bold text-navy-950 transition hover:bg-gold-300"
                  >
                    Authorize &amp; Pay
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setDecodedQr(null);
                      void startCamera();
                    }}
                    className="rounded-full border border-white/20 px-4 py-2.5 text-xs font-semibold text-white hover:bg-navy-800"
                  >
                    Scan Again
                  </button>
                </div>
              </div>
            ) : (
              <div className="mt-4 space-y-3">
                <p className="text-xs text-slate-400">Decoded Payload</p>
                <p className="break-all rounded-xl border border-white/10 bg-navy-950/80 p-3 text-xs text-slate-200">
                  {decodedQr.raw}
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => void handleCopyValue(decodedQr.raw)}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-gold-400 px-4 py-2.5 text-xs font-bold text-navy-950 hover:bg-gold-300"
                  >
                    <Copy size={14} />
                    Copy Payload
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setDecodedQr(null);
                      void startCamera();
                    }}
                    className="rounded-full border border-white/20 px-4 py-2.5 text-xs font-semibold text-white hover:bg-navy-800"
                  >
                    Scan Again
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div
            className={`relative mt-4 flex min-h-[180px] w-full max-w-[340px] flex-col justify-between gap-3 overflow-hidden rounded-2xl border p-3 shadow-2xl transition min-[260px]:mt-5 min-[260px]:p-4 min-[300px]:aspect-square ${
              torchOn
                ? "border-gold-300/40 bg-navy-800/80 shadow-[0_0_60px_rgba(226,191,106,0.18)]"
                : "border-white/10 bg-navy-900/65"
            }`}
          >
            {/* Live Camera Feed */}
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-300 ${
                cameraState === "live" ? "opacity-90" : "pointer-events-none opacity-0"
              }`}
            />

            {/* Four Gold Corner Brackets */}
            <span className="pointer-events-none absolute left-1.5 top-1.5 z-10 h-5 w-5 rounded-tl-xl border-l-2 border-t-2 border-gold-400 min-[260px]:left-2 min-[260px]:top-2 min-[260px]:h-7 min-[260px]:w-7" />
            <span className="pointer-events-none absolute right-1.5 top-1.5 z-10 h-5 w-5 rounded-tr-xl border-r-2 border-t-2 border-gold-400 min-[260px]:right-2 min-[260px]:top-2 min-[260px]:h-7 min-[260px]:w-7" />
            <span className="pointer-events-none absolute bottom-1.5 left-1.5 z-10 h-5 w-5 rounded-bl-xl border-b-2 border-l-2 border-gold-400 min-[260px]:bottom-2 min-[260px]:left-2 min-[260px]:h-7 min-[260px]:w-7" />
            <span className="pointer-events-none absolute bottom-1.5 right-1.5 z-10 h-5 w-5 rounded-br-xl border-b-2 border-r-2 border-gold-400 min-[260px]:bottom-2 min-[260px]:right-2 min-[260px]:h-7 min-[260px]:w-7" />

            {/* Top Telemetry Strip */}
            <div className="relative z-10 flex flex-wrap items-center justify-between gap-1 rounded-lg bg-navy-950/60 px-2 py-1 text-[10px] font-medium uppercase tracking-wider tabular-nums text-gold-300/90 backdrop-blur-sm min-[240px]:text-[11px]">
              <span className="flex items-center gap-1.5">
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    cameraState === "live" ? "bg-emerald-400" : "bg-gold-400"
                  }`}
                />
                {cameraState === "live" ? "LIVE • 60 FPS" : "REC • 60 FPS"}
              </span>
              <span>ISO 100 • F/1.8</span>
            </div>

            {/* Inner Dashed Reticle */}
            <div className="relative z-10 flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-white/20 px-2 py-4">
              <div className="pointer-events-none absolute inset-x-3 top-1/2 h-px -translate-y-6 bg-gradient-to-r from-transparent via-gold-400/50 to-transparent" />
              {cameraState !== "live" && (
                <>
                  <div className="grid h-10 w-10 place-items-center rounded-xl border border-white/10 bg-navy-950/80 text-slate-300 min-[240px]:h-12 min-[240px]:w-12">
                    <QrCode size={22} />
                  </div>
                  <p className="mt-2.5 max-w-full px-1 text-center text-[10px] font-semibold uppercase tracking-normal text-slate-300 break-words min-[240px]:text-xs min-[240px]:tracking-widest">
                    {cameraState === "starting"
                      ? "REQUESTING CAMERA..."
                      : cameraState === "denied"
                      ? "CAMERA PERMISSION NEEDED"
                      : "OPTICAL NODE READY"}
                  </p>
                  {cameraState === "denied" && (
                    <button
                      type="button"
                      onClick={() => void startCamera()}
                      className="mt-2.5 inline-flex max-w-full flex-wrap items-center justify-center gap-1.5 rounded-full bg-gold-400 px-2.5 py-1.5 text-center text-[11px] font-bold text-navy-950 shadow-sm transition hover:bg-gold-300 min-[240px]:px-3.5 min-[240px]:text-xs"
                    >
                      <Camera size={13} className="shrink-0" />
                      <span>Allow Camera Access</span>
                    </button>
                  )}
                </>
              )}
            </div>

            {/* Bottom Frame Instruction */}
            <div className="relative z-10 rounded-xl border border-white/10 bg-navy-950/90 px-2.5 py-1.5 text-center text-[10px] leading-snug text-slate-200 shadow min-[260px]:rounded-full min-[260px]:px-3 min-[260px]:text-xs">
              Align QR Code, BharatQR, or UPI SoundBox within frame
            </div>
          </div>
        )}

        {/* Scanner Quick Controls */}
        <div className="mt-4 flex w-full max-w-[340px] flex-wrap items-center justify-center gap-2 sm:max-w-none">
          <button
            type="button"
            onClick={() => void handleToggleTorch()}
            className={`inline-flex w-full items-center justify-center gap-2 rounded-full border px-3 py-2 text-xs font-semibold transition min-[240px]:w-auto min-[240px]:px-3.5 ${
              torchOn
                ? "border-gold-400 bg-gold-400/15 text-gold-300"
                : "border-white/15 bg-navy-900/90 text-slate-200 hover:bg-navy-800"
            }`}
          >
            <Flashlight size={14} className="shrink-0" />
            <span>{torchOn ? "Torch On" : "Torch Off"}</span>
          </button>

          <button
            type="button"
            onClick={() => void handleCapture()}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-white/15 bg-navy-900/90 px-3 py-2 text-xs font-semibold text-white transition hover:border-gold-400/50 hover:bg-navy-800 min-[240px]:w-auto min-[240px]:px-4"
          >
            <Camera size={14} className="shrink-0 text-gold-400" />
            <span>Capture</span>
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-white/15 bg-navy-900/90 px-3 py-2 text-xs font-semibold text-slate-200 transition hover:bg-navy-800 min-[240px]:w-auto min-[240px]:px-3.5"
          >
            <ImageUp size={14} className="shrink-0" />
            <span>Upload from Gallery</span>
          </button>
          <input
            id="scanner-file-upload"
            name="scannerFileUpload"
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={(e) => void handleFileChange(e)}
            className="hidden"
          />
        </div>

        {statusMessage && (
          <p
            role="status"
            className="mt-3 max-w-full break-words rounded-2xl border border-emerald-400/25 bg-navy-900/90 px-3 py-1.5 text-center text-xs font-medium text-emerald-300 min-[260px]:rounded-full min-[260px]:px-4"
          >
            {statusMessage}
          </p>
        )}
      </div>

      {/* Bottom Docked Sovereign Clearing Port Sheet */}
      <section className="mx-auto w-full max-w-[1440px] rounded-t-3xl border-x border-t border-white/15 bg-navy-900/95 px-2.5 pb-5 pt-3 shadow-2xl min-[240px]:px-4 sm:px-6 sm:pb-6">
        <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-white/20" aria-hidden="true" />

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-start gap-2.5">
            <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-gold-400" aria-hidden="true" />
            <div className="min-w-0">
              <h2 className="font-display text-sm font-semibold tracking-tight text-white min-[240px]:text-base sm:text-lg">
                Sovereign Clearing Port
              </h2>
              <p className="text-xs text-slate-400 break-words">
                Dual-Direction Optical Matrix &amp; Institutional Identity
              </p>
            </div>
          </div>

          <div
            role="tablist"
            aria-label="Clearing port mode"
            className="flex w-full max-w-full flex-col gap-1 self-start rounded-2xl border border-white/10 bg-navy-950/90 p-1 min-[260px]:w-auto min-[260px]:flex-row min-[260px]:flex-wrap min-[260px]:rounded-full"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "scan"}
              onClick={() => {
                setDecodedQr(null);
                setActiveTab("scan");
              }}
              className={`inline-flex w-full min-w-0 items-center justify-center gap-1.5 rounded-full px-2.5 py-1.5 text-center text-xs font-semibold transition min-[260px]:w-auto min-[260px]:px-3.5 ${
                activeTab === "scan"
                  ? "bg-gold-400 text-navy-950 shadow-sm"
                  : "text-slate-300 hover:text-white"
              }`}
            >
              <ScanQrCode size={14} className="shrink-0" />
              <span className="break-words">Scan Any QR</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "identity"}
              onClick={() => setActiveTab("identity")}
              className={`inline-flex w-full min-w-0 items-center justify-center gap-1.5 rounded-full px-2.5 py-1.5 text-center text-xs font-semibold transition min-[260px]:w-auto min-[260px]:px-3.5 ${
                activeTab === "identity"
                  ? "bg-gold-400 text-navy-950 shadow-sm"
                  : "text-slate-300 hover:text-white"
              }`}
            >
              <QrCode size={14} className="shrink-0" />
              <span className="break-words">My Sovereign QR</span>
            </button>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Left: Recent Scanned Merchants & Escrows */}
          <div className="min-w-0 rounded-2xl border border-white/10 bg-navy-950/65 p-2.5 min-[240px]:p-4 lg:col-span-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="min-w-0 text-[10px] font-semibold uppercase tracking-wide text-slate-400 break-words min-[240px]:text-xs min-[240px]:tracking-wider">
                Recent Scanned Merchants &amp; Escrows
              </p>
              <button
                type="button"
                onClick={() => {
                  setShowAllMerchants((prev) => !prev);
                  setStatusMessage("Showing verified institutional clearing directory (38 total).");
                }}
                className="text-xs font-semibold text-gold-300 hover:underline"
              >
                {showAllMerchants ? "Show Recent" : "View All (38)"}
              </button>
            </div>

            {filteredMerchants.length === 0 ? (
              <p className="mt-4 rounded-xl border border-white/10 bg-navy-900/60 p-4 text-center text-xs text-slate-400">
                No merchants or VPA rails match &ldquo;{searchQuery}&rdquo;.
              </p>
            ) : (
              <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {filteredMerchants.map((merchant) => {
                  const Icon = MERCHANT_ICONS[merchant.icon];
                  const isSelected = merchant.id === selectedMerchantId;
                  return (
                    <button
                      key={merchant.id}
                      type="button"
                      onClick={() => {
                        setSelectedMerchantId(merchant.id);
                        setDecodedQr({
                          raw: `upi://pay?pa=${merchant.vpa}&pn=${encodeURIComponent(merchant.name)}&am=${merchant.defaultAmount}&cu=INR`,
                          kind: "upi",
                          payeeName: merchant.name,
                          vpa: merchant.vpa,
                          amount: String(merchant.defaultAmount),
                        });
                        setSettleAmount(String(merchant.defaultAmount));
                        setStatusMessage(`Loaded ${merchant.name} (${merchant.vpa}) for quick clearing.`);
                      }}
                      className={`flex min-w-0 items-center gap-2.5 rounded-xl border p-2.5 text-left transition min-[240px]:gap-3 min-[240px]:p-3 ${
                        isSelected
                          ? "border-gold-400/50 bg-navy-800/90"
                          : "border-white/10 bg-navy-900/80 hover:border-white/20 hover:bg-navy-800/70"
                      }`}
                    >
                      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-navy-700/80 text-gold-300 min-[240px]:h-9 min-[240px]:w-9">
                        <Icon size={15} />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-xs font-semibold text-white">
                          {merchant.name}
                        </span>
                        <span className="mt-0.5 block truncate text-xs text-slate-400">
                          {merchant.subtitle}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3 text-xs text-slate-400">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 size={13} className="shrink-0 text-emerald-400" />
                <span>Automated AML Tier 3 Optical Validation</span>
              </span>
              <span className="font-semibold tabular-nums text-emerald-400">
                LATENCY &lt; 85ms
              </span>
            </div>
          </div>

          {/* Right: Sovereign QR Identity Card */}
          <div className="relative min-w-0 overflow-hidden rounded-2xl border border-white/10 bg-navy-950/65 p-2.5 min-[240px]:p-4 sm:p-5 lg:col-span-7">
            <Shield
              size={140}
              className="pointer-events-none absolute -bottom-6 -right-4 text-white/[0.03]"
              aria-hidden="true"
            />

            <div className="relative flex flex-col items-center gap-4 min-[260px]:gap-5 sm:flex-row sm:items-start">
              <div className="max-w-full shrink-0">
                <div className="rounded-xl bg-white p-1.5 shadow-lg min-[240px]:rounded-2xl min-[240px]:p-3">
                  <svg
                    viewBox={`0 0 ${qrViewSize} ${qrViewSize}`}
                    className="h-16 w-16 min-[200px]:h-28 min-[200px]:w-28 sm:h-36 sm:w-36"
                    role="img"
                    aria-label={`Sovereign QR code for ${vpaAddress}`}
                  >
                    <rect width={qrViewSize} height={qrViewSize} rx="2" fill="#ffffff" />
                    {qrMatrix.darkCells.map(([x, y]) => (
                      <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill="#0b1a38" />
                    ))}
                    <rect
                      x={qrBadgeOffset}
                      y={qrBadgeOffset}
                      width={qrBadgeSize}
                      height={qrBadgeSize}
                      rx="1"
                      fill="#0b1a38"
                      stroke="#e2bf6a"
                      strokeWidth="0.45"
                    />
                    <text
                      x={qrCenter}
                      y={qrCenter + 1.05}
                      textAnchor="middle"
                      fill="#f3d98b"
                      fontFamily="Plus Jakarta Sans, Inter, sans-serif"
                      fontSize="3"
                      fontWeight="700"
                    >
                      A
                    </text>
                  </svg>
                </div>
                <p className="mt-2 text-center text-[10px] font-semibold uppercase tracking-wider text-slate-400 min-[240px]:text-xs min-[240px]:tracking-widest">
                  OPTICAL CLEARANCE V2
                </p>
              </div>

              <div className="w-full min-w-0 flex-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-1.5">
                    <h3 className="font-display text-base font-semibold tracking-tight text-white break-words min-[240px]:text-lg sm:truncate sm:text-xl">
                      {displayName}
                    </h3>
                    <BadgeCheck size={17} className="shrink-0 text-gold-400" />
                  </div>

                  <span className="max-w-full rounded-full border border-gold-400/30 bg-navy-900 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-gold-300 min-[240px]:px-3 min-[240px]:text-xs">
                    PRIVATE TIER #8821
                  </span>
                </div>

                <div className="mt-2.5 inline-flex max-w-full items-center gap-2 rounded-xl border border-white/10 bg-navy-900/90 px-2.5 py-1.5 min-[240px]:px-3">
                  <span className="truncate text-xs font-medium text-gold-300">
                    {vpaAddress}
                  </span>
                  <button
                    type="button"
                    aria-label="Copy VPA address"
                    onClick={() => void handleCopyValue()}
                    className="shrink-0 text-slate-400 transition hover:text-white"
                  >
                    {copied ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
                  </button>
                </div>

                <p className="mt-2.5 text-xs text-slate-400 break-words">
                  Rails: UPI 2.0 • BharatQR • NPCI Direct • RTGS Instant
                </p>

                <div className="mt-4 flex flex-col gap-2.5">
                  <button
                    type="button"
                    onClick={() => void handleShareQr()}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-gold-400 px-4 py-2 text-center text-xs font-bold text-navy-950 shadow-sm transition hover:bg-gold-300 min-[240px]:px-5 min-[240px]:py-2.5 min-[240px]:text-sm sm:w-fit"
                  >
                    <Share2 size={15} className="shrink-0" />
                    <span>Share QR Code</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleDownloadQr}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-white/20 bg-navy-900/80 px-4 py-2 text-center text-xs font-semibold text-white transition hover:border-gold-400/40 hover:bg-navy-800 min-[240px]:px-5 min-[240px]:py-2.5 min-[240px]:text-sm sm:w-fit"
                  >
                    <Download size={15} className="shrink-0" />
                    <span>Download High-Res (PDF / SVG)</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Bottom Security Footer */}
      <footer className="break-words border-t border-white/10 bg-navy-950 px-2.5 py-3 text-[10px] uppercase tracking-wider text-slate-400 min-[240px]:px-4 min-[240px]:text-xs sm:px-6">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-2">
          <p className="flex items-center gap-1.5">
            <Lock size={12} className="shrink-0 text-slate-400" />
            <span>
              256-BIT OPTICAL HSM ENCRYPTION • NPCI &amp; BHARATQR COMPLIANT •
              ZERO-DAY STORAGE
            </span>
          </p>
          <p>BIOMETRIC PRIVACY VERIFIED • 24/7 CONCIERGE AUDIT RAIL</p>
        </div>
      </footer>
    </div>
  );
}
