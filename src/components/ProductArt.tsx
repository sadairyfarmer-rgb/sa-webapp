import type { Product } from "@/lib/site";

// Drawn product plates matching the real packaging: a white woven bori with
// green side gussets, and the studded brown SA Cow Mat. Swap for the owner's
// product photos once they are in public/brand.

export function ProductArt({
  product,
  className,
}: {
  product: Product;
  className?: string;
}) {
  if (product.kind === "mat") return <MatArt className={className} />;
  const label = product.id === "dairy-feed" ? "DAIRY FEED" : product.name.en.toUpperCase();
  if (product.kind === "bag") return <BagArt className={className} label={label} id={product.id} kg={product.kg} />;
  return <BoxArt className={className} label={label} />;
}

// Plain parcel for products added on /admin that are neither a bag nor a mat
// and have no photo yet.
function BoxArt({ className, label }: { className?: string; label: string }) {
  const text = label.length > 16 ? `${label.slice(0, 15)}…` : label;
  return (
    <svg viewBox="0 0 200 240" className={className} role="img" aria-label={label}>
      <ellipse cx="100" cy="214" rx="76" ry="9" fill="#131313" opacity=".1" />
      <path d="M30 80 L100 50 L170 80 L170 196 L100 220 L30 196z" fill="#fbfaf7" stroke="#131313" strokeWidth="2.2" strokeLinejoin="round" />
      <path d="M30 80 L100 108 L170 80 M100 108 L100 220" fill="none" stroke="#131313" strokeWidth="2.2" strokeLinejoin="round" />
      <path d="M30 80 L100 108 L100 220 L30 196z" fill="#1f8f47" opacity=".9" />
      <path d="M65 65 L135 94" stroke="#d7261e" strokeWidth="5" strokeLinecap="round" />
      <text x="135" y="160" textAnchor="middle" fontSize="11" fontWeight="900" fill="#131313" fontFamily="Montserrat, ui-sans-serif, system-ui">
        {text}
      </text>
    </svg>
  );
}

const BAG = "M40 34 Q36 130 34 214 Q100 226 166 214 Q164 130 160 34 Q100 26 40 34z";

function BagArt({ className, label, id, kg }: { className?: string; label: string; id: string; kg?: number }) {
  const weave = `weave-${id}`;
  const clip = `bag-${id}`;
  return (
    <svg viewBox="0 0 200 240" className={className} role="img" aria-label={label}>
      <defs>
        <pattern id={weave} width="6" height="6" patternUnits="userSpaceOnUse">
          <path d="M0 3h6M3 0v6" stroke="#e4ddd0" strokeWidth="1" />
        </pattern>
        <clipPath id={clip}>
          <path d={BAG} />
        </clipPath>
      </defs>
      <ellipse cx="100" cy="226" rx="74" ry="9" fill="#131313" opacity=".1" />
      <path d={BAG} fill="#fbfaf7" />
      <path d={BAG} fill={`url(#${weave})`} />
      {/* green side gussets, as on the real SA bag */}
      <g clipPath={`url(#${clip})`}>
        <path d="M30 20 Q40 120 30 230 L52 230 Q58 120 50 20z" fill="#1f8f47" />
        <path d="M170 20 Q160 120 170 230 L148 230 Q142 120 150 20z" fill="#1f8f47" />
      </g>
      <path d={BAG} fill="none" stroke="#131313" strokeWidth="2.2" />
      <path
        d="M40 34 L30 22 L46 28 Q100 20 154 28 L170 22 L160 34"
        fill="#eee8dc"
        stroke="#131313"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <path d="M44 34 Q100 27 156 34" stroke="#131313" strokeWidth="1.4" strokeDasharray="4 4" fill="none" />
      {/* red brand arc like the bag's cow emblem */}
      <path d="M68 92 Q100 74 132 92" stroke="#d7261e" strokeWidth="5" fill="none" strokeLinecap="round" />
      <text x="100" y="114" textAnchor="middle" fontSize="12" fontWeight="900" fill="#d7261e" fontFamily="Montserrat, ui-sans-serif, system-ui">
        SA FEED
      </text>
      <text x="100" y="142" textAnchor="middle" fontSize="13" fontWeight="900" fill="#131313" fontFamily="Montserrat, ui-sans-serif, system-ui">
        {label.length > 14 ? `${label.slice(0, 13)}…` : label}
      </text>
      <path d="M70 154h60" stroke="#e7e0d5" strokeWidth="1.4" />
      {kg ? (
        <text x="100" y="176" textAnchor="middle" fontSize="16" fontWeight="900" fill="#131313" fontFamily="Montserrat, ui-sans-serif, system-ui">
          {kg} KG
        </text>
      ) : null}
    </svg>
  );
}

function MatArt({ className }: { className?: string }) {
  const studs = [];
  for (let r = 0; r < 7; r++) {
    for (let c = 0; c < 9; c++) {
      const x = 30 + c * 16 + r * 6;
      const y = 88 + r * 13;
      studs.push(
        <path
          key={`${r}-${c}`}
          d={`M${x - 5} ${y + 2} L${x + 3} ${y - 3} M${x - 1} ${y + 3} L${x + 6} ${y - 1}`}
          stroke="#3d2618"
          strokeWidth="2.2"
          strokeLinecap="round"
        />,
      );
    }
  }
  return (
    <svg viewBox="0 0 200 240" className={className} role="img" aria-label="SA Cow Mat">
      <defs>
        <clipPath id="matclip">
          <path d="M18 176 L50 78 L185 78 L153 176z" />
        </clipPath>
      </defs>
      <ellipse cx="100" cy="198" rx="88" ry="10" fill="#131313" opacity=".1" />
      <path d="M14 180 L48 74 L190 74 L190 86 L156 192 L14 192z" fill="#3a2415" />
      <path d="M14 180 L48 74 L190 74 L156 180z" fill="#6b4630" stroke="#131313" strokeWidth="2" strokeLinejoin="round" />
      <g clipPath="url(#matclip)">{studs}</g>
      <path d="M164 182 L164 196" stroke="#f2781c" strokeWidth="2.4" />
      <path d="M159 182h10M159 196h10" stroke="#f2781c" strokeWidth="2.4" />
      <text x="168" y="216" textAnchor="middle" fontSize="11" fontWeight="800" fill="currentColor" fontFamily="Montserrat, ui-sans-serif, system-ui">
        44–46 mm
      </text>
      <path d="M48 62 L190 62" stroke="#f2781c" strokeWidth="2.4" />
      <path d="M48 57v10M190 57v10" stroke="#f2781c" strokeWidth="2.4" />
      <text x="119" y="52" textAnchor="middle" fontSize="11" fontWeight="800" fill="currentColor" fontFamily="Montserrat, ui-sans-serif, system-ui">
        6.5 × 4 ft
      </text>
    </svg>
  );
}
