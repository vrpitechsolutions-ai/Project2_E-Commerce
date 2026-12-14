const rawApiUrl = (import.meta.env.VITE_API_URL ?? "http://localhost:8000/api/v1").replace(
  /\/+$/,
  ""
);

function resolveWsUrl(apiUrl: string): string {
  const explicit = import.meta.env.VITE_WS_URL;
  if (explicit) {
    return explicit.replace(/\/+$/, "");
  }
  if (apiUrl.startsWith("http://") || apiUrl.startsWith("https://")) {
    return apiUrl.replace(/^http/, "ws");
  }
  if (typeof window !== "undefined") {
    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    return `${protocol}//${window.location.host}${apiUrl}`;
  }
  return `ws://localhost:8000${apiUrl}`;
}

export const env = {
  appName: import.meta.env.VITE_APP_NAME ?? "Aureus Luxe",
  apiUrl: rawApiUrl,
  wsUrl: resolveWsUrl(rawApiUrl),
  isDev: import.meta.env.DEV,
  isProd: import.meta.env.PROD,
} as const;
