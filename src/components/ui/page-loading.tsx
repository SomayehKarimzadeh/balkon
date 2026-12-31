const windows = [
  { x: 62, y: 58, delay: "[animation-delay:0ms]" },
  { x: 82, y: 58, delay: "[animation-delay:150ms]" },
  { x: 102, y: 58, delay: "[animation-delay:300ms]" },
  { x: 62, y: 80, delay: "[animation-delay:450ms]" },
  { x: 82, y: 80, delay: "[animation-delay:600ms]" },
  { x: 102, y: 80, delay: "[animation-delay:750ms]" },
  { x: 62, y: 102, delay: "[animation-delay:900ms]" },
  { x: 82, y: 102, delay: "[animation-delay:1050ms]" },
  { x: 102, y: 102, delay: "[animation-delay:1200ms]" },
];

/** Route loading reflects real pending work; it never delays navigation for animation. */
export function PageLoading({ message = "در حال آماده‌سازی صفحه" }: { message?: string }) {
  return (
    <section
      aria-label="بارگذاری صفحه"
      className="grid min-h-[65dvh] w-full min-w-0 place-items-center bg-canvas px-4 py-10 text-center text-ink"
    >
      <div className="relative isolate w-full max-w-sm overflow-hidden rounded-[28px] border border-line bg-surface px-5 py-8 shadow-[0_16px_60px_#09233f0a] sm:px-8 sm:py-10">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 start-1/2 -z-10 size-64 -translate-x-1/2 rounded-full bg-info-soft blur-3xl rtl:translate-x-1/2"
        />
        <div aria-hidden="true" className="relative mx-auto mb-5 grid size-44 place-items-center">
          <div className="absolute inset-0 rounded-full border border-line" />
          <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-link/70 border-e-warning/60 motion-safe:animate-spin motion-safe:[animation-duration:3s]" />
          <div className="absolute inset-3 rounded-full border border-dashed border-line motion-safe:animate-spin motion-safe:[animation-duration:24s] motion-safe:[animation-direction:reverse]" />
          <span className="absolute -end-1 top-20 size-2.5 rounded-full bg-warning ring-4 ring-surface motion-safe:animate-pulse" />
          <div className="absolute bottom-8 h-3 w-20 rounded-full bg-brand/15 blur-sm motion-safe:animate-pulse" />
          <svg
            viewBox="0 0 176 176"
            fill="none"
            focusable="false"
            className="relative size-40 motion-safe:animate-bounce motion-safe:[animation-duration:3s]"
          >
            <path d="M48 137V48L88 30L128 48V137" fill="#123b63" />
            <path d="M88 30L128 48V137H116V55L88 42V30Z" fill="#1e5577" />
            <path
              d="M48 48L88 30L128 48M48 137V48L88 66L128 48V137"
              stroke="#d7c295"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            {windows.map(({ x, y, delay }) => (
              <rect
                key={`${x}-${y}`}
                x={x}
                y={y}
                width="11"
                height="13"
                rx="2"
                fill="#f3d49a"
                className={`motion-safe:animate-pulse motion-safe:[animation-duration:2s] ${delay}`}
              />
            ))}
            <path d="M79 137V123H97V137" fill="#f3d49a" />
            <path d="M39 138H137" stroke="#9db2c5" strokeWidth="3" strokeLinecap="round" />
          </svg>
        </div>
        <span aria-hidden="true" className="text-sm font-bold tracking-wide text-warning">
          بالکن
        </span>
        <div role="status" aria-live="polite" aria-atomic="true" className="mt-2">
          <p className="text-lg font-bold leading-8 sm:text-xl">{message}</p>
          <p className="mt-2 text-sm leading-7 text-muted">لطفاً چند لحظه منتظر بمانید.</p>
        </div>
        <div aria-hidden="true" className="mt-6 flex justify-center gap-2">
          <span className="size-2 rounded-full bg-link motion-safe:animate-bounce motion-safe:[animation-delay:0ms]" />
          <span className="size-2 rounded-full bg-link/70 motion-safe:animate-bounce motion-safe:[animation-delay:150ms]" />
          <span className="size-2 rounded-full bg-warning motion-safe:animate-bounce motion-safe:[animation-delay:300ms]" />
        </div>
      </div>
    </section>
  );
}
