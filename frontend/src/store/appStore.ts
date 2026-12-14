import { create } from "zustand";

export interface ToastItem {
  id: string;
  message: string;
  tone: "success" | "error" | "info";
}

interface AppState {
  mobileSidebarOpen: boolean;
  commandPaletteOpen: boolean;
  qrScannerOpen: boolean;
  toasts: ToastItem[];
  setMobileSidebarOpen: (open: boolean) => void;
  setCommandPaletteOpen: (open: boolean) => void;
  toggleCommandPalette: () => void;
  setQrScannerOpen: (open: boolean) => void;
  pushToast: (message: string, tone?: ToastItem["tone"]) => void;
  dismissToast: (id: string) => void;
}

export const useAppStore = create<AppState>((set) => ({
  mobileSidebarOpen: false,
  commandPaletteOpen: false,
  qrScannerOpen: false,
  toasts: [],
  setMobileSidebarOpen: (open) => set({ mobileSidebarOpen: open }),
  setCommandPaletteOpen: (open) => set({ commandPaletteOpen: open }),
  toggleCommandPalette: () =>
    set((state) => ({ commandPaletteOpen: !state.commandPaletteOpen })),
  setQrScannerOpen: (open) => set({ qrScannerOpen: open }),
  pushToast: (message, tone = "info") =>
    set((state) => ({
      toasts: [
        ...state.toasts,
        { id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, message, tone },
      ],
    })),
  dismissToast: (id) =>
    set((state) => ({
      toasts: state.toasts.filter((item) => item.id !== id),
    })),
}));
