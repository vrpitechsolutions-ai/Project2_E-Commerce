import type { ReactNode } from "react";
import { Outlet } from "react-router-dom";
import { Footer } from "@/components/common/Footer";
import { Header } from "@/components/common/Header";
import { Sidebar } from "@/components/common/Sidebar";

interface MainLayoutProps {
  children?: ReactNode;
}

export function MainLayout({ children }: MainLayoutProps) {
  return (
    <div className="min-h-screen bg-[#f8f9ff] text-[#45464e]">
      <Sidebar />

      <div className="flex min-h-screen flex-col lg:pl-[264px]">
        <Header />
        <main className="flex-1 p-4 sm:p-8">{children ?? <Outlet />}</main>
        <Footer />
      </div>
    </div>
  );
}
