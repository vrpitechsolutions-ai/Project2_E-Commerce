export default function Notice({ message }: { message: string }) {
  return (
    <div role="status" aria-live="polite" className="pointer-events-none fixed bottom-4 right-4 z-50">
      {message && (
        <p className="max-w-[calc(100vw-2rem)] rounded-xl bg-navy-900 px-4 py-3 text-sm font-medium text-white shadow-lg">
          {message}
        </p>
      )}
    </div>
  );
}
