export default function Loading() {
  return (
    <main className="grid min-h-dvh place-items-center bg-base-200 px-4">
      <div role="status" aria-live="polite" className="flex items-center gap-3 rounded-2xl border border-base-300 bg-base-100 px-5 py-4 shadow-lg">
        <span className="loading loading-spinner loading-sm text-primary" aria-hidden="true" />
        <span className="text-sm font-semibold text-base-content/70">Loading...</span>
      </div>
    </main>
  );
}
