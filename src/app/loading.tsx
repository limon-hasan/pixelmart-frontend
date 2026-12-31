export default function GlobalLoading() {
  return (
    <div className="flex min-h-[65vh] flex-col items-center justify-center bg-paper px-4">
      <div className="flex flex-col items-center gap-4 rounded-sm border border-ink bg-surface px-8 py-7 shadow-ink-sm">
        <div className="grid grid-cols-3 gap-1.5">
          {Array.from({ length: 9 }).map((_, idx) => (
            <span
              key={idx}
              className={`h-2.5 w-2.5 animate-pulse ${
                idx === 2
                  ? "bg-vermilion"
                  : idx % 2 === 0
                    ? "bg-ink"
                    : "bg-rule"
              }`}
              style={{ animationDelay: `${idx * 90}ms` }}
            />
          ))}
        </div>
        <p className="font-mono text-xs font-medium uppercase tracking-widest text-ink-muted">
          Loading PixelMart...
        </p>
      </div>
    </div>
  );
}
