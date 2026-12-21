export default function SectionPlaceholder({ title }: { title: string }) {
  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm">
      <h1 className="font-display text-2xl font-semibold">{title}</h1>
      <p className="mt-2 text-slate-600">This section is coming soon.</p>
    </section>
  );
}
