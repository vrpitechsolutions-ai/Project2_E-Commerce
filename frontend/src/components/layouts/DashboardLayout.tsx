import type { ReactNode } from "react";
import { MainLayout } from "@/components/layouts/MainLayout";

interface DashboardLayoutProps {
  children?: ReactNode;
}

export function DashboardLayout({ children }: DashboardLayoutProps) {
  return <MainLayout>{children}</MainLayout>;
}
