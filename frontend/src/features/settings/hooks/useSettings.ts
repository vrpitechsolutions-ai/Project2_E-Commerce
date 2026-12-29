import { useEffect, useState } from "react";
import { getSettings, type Settings } from "../services/settingsService";

export function useSettings() {
  const [data, setData] = useState<Settings | null>(null);
  useEffect(() => { getSettings().then(setData); }, []);

  const toggleMandate = (id: number) =>
    setData((d) => d && { ...d, mandates: d.mandates.map((m) => (m.id === id ? { ...m, active: !m.active } : m)) });

  const setPrimary = (id: number) => setData((d) => d && { ...d, primaryAccountId: id });

  return { data, toggleMandate, setPrimary };
}
