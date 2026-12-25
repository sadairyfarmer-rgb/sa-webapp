import Image from "next/image";

// The orange double wave, drawn in code (used by the ticker).
export function Wave({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 40" className={className} aria-hidden>
      <defs>
        <linearGradient id="sa-wave" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#e8620f" />
          <stop offset="1" stopColor="#ffa52e" />
        </linearGradient>
      </defs>
      <path
        d="M2 8c10 12 24 18 44 12C66 14 84 2 118 6c-20 4-34 14-52 24C46 40 22 38 6 24 3 20 2 14 2 8z"
        fill="url(#sa-wave)"
      />
      <path d="M62 36c12-8 26-14 50-14-16 3-28 9-38 17-4 1-9 0-12-3z" fill="url(#sa-wave)" />
    </svg>
  );
}

// The owner's original logo, cut from public/brand/logo-original.jpg with
// its background made see-through. `full` adds the line
// "Quality Feed, Healthy Herds". `dark` (with full) is the same logo with white
// letters for dark backgrounds (public/brand/logo-full-dark.png). Set the
// height with className (e.g. h-10).
export function Logo({ className = "h-10", full = false, dark = false, priority = false }: { className?: string; full?: boolean; dark?: boolean; priority?: boolean }) {
  return (
    <Image
      src={full ? (dark ? "/brand/logo-full-dark.png" : "/brand/logo-full.png") : "/brand/logo.png"}
      alt="SA Dairies — Dairies & Feeds"
      width={600}
      height={full ? 236 : 191}
      priority={priority}
      sizes="300px"
      className={`w-auto ${className}`}
    />
  );
}
