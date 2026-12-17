import { Link } from "react-router-dom";
import { ROUTES } from "../../utils/constants";
import Footer from "./Footer";
import Header from "./Header";

export default function PlaceholderPage({ title }: { title: string }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <Header />
      <main className="grid flex-1 place-items-center px-4 py-16">
        <div className="w-full max-w-[560px] rounded-[32px] border border-slate-200 bg-white p-10 text-center shadow-[0_20px_60px_-20px_rgba(15,31,68,0.15)]">
          <h1 className="font-display text-3xl font-semibold tracking-tight">{title}</h1>
          <p className="mt-3 text-slate-600">This page is coming soon.</p>
          <Link to={ROUTES.login} className="mt-8 inline-block font-medium text-gold-700 hover:underline">
            Back to login
          </Link>
        </div>
      </main>
      <Footer />
    </div>
  );
}
