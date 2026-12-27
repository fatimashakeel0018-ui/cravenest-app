import Link from "next/link";

interface CraveNestLogoProps {
  variant?: "dark" | "light";
  showTagline?: boolean;
  size?: "sm" | "md" | "lg";
  asLink?: boolean;
}

export function CraveNestLogo({
  variant = "dark",
  showTagline = false,
  size = "md",
  asLink = true,
}: CraveNestLogoProps) {
  const iconSize = size === "sm" ? 32 : size === "lg" ? 46 : 38;
  const textSize = size === "sm" ? "text-lg" : size === "lg" ? "text-2xl" : "text-xl";
  const primaryColor = variant === "light" ? "#FFF7E8" : "#123C3A";
  const accentColor = "#F4A261";
  const innerStroke = variant === "light" ? "#DDEBE9" : "#1D5552";

  const content = (
    <span className="inline-flex items-center gap-2.5 select-none group">
      <svg
        width={iconSize}
        height={iconSize}
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0 transition-transform duration-200 group-hover:scale-105"
        aria-hidden="true"
      >
        <rect
          width="48"
          height="48"
          rx="14"
          fill={variant === "light" ? "#1D5552" : "#123C3A"}
        />
        {/* Warm sun / comfort glow cradled inside the nest bowl */}
        <circle cx="24" cy="19" r="5.5" fill={accentColor} />
        {/* Delicate rising steam lines */}
        <path
          d="M19 11.5C18.2 10 19.8 9 19.2 7.5"
          stroke="#FFF7E8"
          strokeWidth="1.8"
          strokeLinecap="round"
          opacity="0.75"
        />
        <path
          d="M29 11.5C28.2 10 29.8 9 29.2 7.5"
          stroke="#FFF7E8"
          strokeWidth="1.8"
          strokeLinecap="round"
          opacity="0.75"
        />
        {/* Woven nest-bowl arcs */}
        <path
          d="M10 22C10.8 30.8 16.8 37 24 37C31.2 37 37.2 30.8 38 22"
          stroke="#FFF7E8"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <path
          d="M13.5 26.5C16.2 30.2 19.9 32 24 32C28.1 32 31.8 30.2 34.5 26.5"
          stroke={accentColor}
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <path
          d="M17.5 39.5H30.5"
          stroke={variant === "light" ? accentColor : innerStroke === "#1D5552" ? "#F4A261" : accentColor}
          strokeWidth="2.4"
          strokeLinecap="round"
          opacity="0.9"
        />
      </svg>
      <span className="flex flex-col leading-none">
        <span
          className={`font-display font-extrabold tracking-tight ${textSize}`}
          style={{ color: primaryColor }}
        >
          Crave<span style={{ color: accentColor }}>Nest</span>
        </span>
        {showTagline && (
          <span
            className="text-[11px] font-medium tracking-wide mt-1"
            style={{ color: variant === "light" ? "#E8EDE8" : "#556962" }}
          >
            Good Food. Happy Moments.
          </span>
        )}
      </span>
    </span>
  );

  if (!asLink) return content;

  return (
    <Link href="/" aria-label="CraveNest Home" className="focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-warm rounded-xl">
      {content}
    </Link>
  );
}
