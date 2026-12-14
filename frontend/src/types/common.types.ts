export type StatusTone = "success" | "warning" | "danger" | "info" | "neutral";

export interface SelectOption<T = string> {
  label: string;
  value: T;
}

export interface NavItemConfig {
  label: string;
  path: string;
  category: string;
  adminOnly?: boolean;
}
