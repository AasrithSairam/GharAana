import React from "react";

interface IconProps {
  className?: string;
}

/** Matchbox-inspired arched doorway + diya emblem */
export function GharAanaSeal({ className = "w-9 h-9" }: IconProps) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <rect x="3" y="3" width="34" height="34" />
      <path d="M10 34V19a10 10 0 0 1 20 0v15" />
      <path d="M20 15c2.2 2.4 3 4.2 3 5.8a3 3 0 1 1-6 0c0-1.6.8-3.4 3-5.8Z" />
      <path d="M14 27h12" />
    </svg>
  );
}

export function MicStrokeIcon({ className = "w-4 h-4" }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <rect x="9" y="3" width="6" height="11" rx="3" />
      <path d="M5 11a7 7 0 0 0 14 0" />
      <path d="M12 18v4" />
      <path d="M8 22h8" />
    </svg>
  );
}

export function StopStrokeIcon({ className = "w-4 h-4" }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <rect x="6" y="6" width="12" height="12" />
    </svg>
  );
}

export function HornSpeakIcon({ className = "w-4 h-4" }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M4 9v6h4l5 4V5L8 9H4Z" />
      <path d="M16.5 8.5a5 5 0 0 1 0 7" />
      <path d="M19 6a8.5 8.5 0 0 1 0 12" />
    </svg>
  );
}

export function PostcardIcon({ className = "w-4 h-4" }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <rect x="3" y="5" width="18" height="14" />
      <path d="M12 5v14" />
      <rect x="14.5" y="7.5" width="4" height="4" />
      <path d="M5.5 10h4.5M5.5 14h4.5" />
    </svg>
  );
}

export function AlbumBookIcon({ className = "w-4 h-4" }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M4 4h13a3 3 0 0 1 3 3v13H7a3 3 0 0 1-3-3V4Z" />
      <path d="M7 4v16" />
      <path d="M10.5 9.5h6M10.5 13h4.5" />
    </svg>
  );
}

export function LetterScanIcon({ className = "w-4 h-4" }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M6 3h9l4 4v14H6V3Z" />
      <path d="M15 3v4h4" />
      <path d="M9 12h7M9 16h5" />
    </svg>
  );
}

export function BrassTagIcon({ className = "w-4 h-4" }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M4 12V5h7l9 9-7 7-9-9Z" />
      <circle cx="8.5" cy="9.5" r="1.2" />
    </svg>
  );
}

export function DoorArchIcon({ className = "w-4 h-4" }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M5 21V11a7 7 0 0 1 14 0v10" />
      <path d="M3 21h18" />
      <circle cx="15" cy="14" r="1" />
    </svg>
  );
}

export function HandUnderline({ className = "w-32 h-3" }: IconProps) {
  return (
    <svg
      viewBox="0 0 140 12"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M2 8.5C38 4.2 92 3.1 138 7.2"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function HandArrow({ className = "w-5 h-5" }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M4 12c5-.6 10-.4 15 0" />
      <path d="M14.5 7.5 19.5 12l-5 4.5" />
    </svg>
  );
}

/** Initial-monogram stamp replacing emoji faces */
export function MonogramStamp({
  name,
  active = false,
  size = "md",
}: {
  name: string;
  active?: boolean;
  size?: "sm" | "md" | "lg";
}) {
  const parts = name.trim().split(/\s+/);
  const initials =
    parts.length >= 2
      ? `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
      : name.slice(0, 2).toUpperCase();

  const dims =
    size === "lg"
      ? "w-14 h-14 text-lg"
      : size === "sm"
        ? "w-8 h-8 text-xs"
        : "w-10 h-10 text-sm";

  return (
    <span
      className={`${dims} shrink-0 inline-flex items-center justify-center font-display font-bold tracking-wider border-[1.5px] transition-colors ${
        active
          ? "bg-[var(--accent)] text-[var(--paper-card)] border-[var(--accent)]"
          : "bg-[var(--paper)] text-[var(--ink)] border-[var(--ink)]"
      }`}
      style={{ borderRadius: "2px" }}
      aria-hidden="true"
    >
      {initials}
    </span>
  );
}

/** 5 hand-drawn ink bars that dance gently while voice plays or records */
export function InkWaveform({ active }: { active: boolean }) {
  const heights = ["h-3", "h-4", "h-2.5", "h-4", "h-3"];
  return (
    <span
      className="inline-flex items-end gap-[2px] h-4"
      aria-hidden="true"
    >
      {heights.map((h, i) => (
        <span
          key={i}
          className={`w-[2px] bg-current ${h} ${active ? "ink-bar" : "opacity-60"}`}
          style={active ? { animationDelay: `${i * 90}ms` } : undefined}
        />
      ))}
    </span>
  );
}

/** Perforated postage-stamp SVG motif for postcards */
export function PostageStamp({
  label = "GHAR",
  className = "w-14 h-16",
}: {
  label?: string;
  className?: string;
}) {
  return (
    <div
      className={`${className} border-[1.5px] border-dashed border-[var(--brass)] bg-[var(--paper)] flex flex-col items-center justify-center p-1 select-none`}
      style={{ transform: "rotate(2deg)" }}
      aria-hidden="true"
    >
      <div className="w-full h-full border border-[var(--rule)] flex flex-col items-center justify-center gap-0.5">
        <span className="text-[9px] font-bold tracking-[0.18em] text-[var(--accent)]">
          {label}
        </span>
        <span className="w-5 h-[1px] bg-[var(--brass)]" />
        <span className="text-[8px] font-semibold text-[var(--ink-faint)] tabular-nums">
          2026
        </span>
      </div>
    </div>
  );
}

/** Traditional Indian mango-leaf & marigold Toran garland for the masthead */
export function ToranGarland() {
  const units = Array.from({ length: 12 });
  return (
    <div
      className="w-full overflow-hidden select-none pointer-events-none -mt-1 mb-5"
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 960 36"
        preserveAspectRatio="none"
        className="w-full h-7 sm:h-8"
        fill="none"
      >
        {units.map((_, i) => {
          const x = i * 80;
          return (
            <g key={i} transform={`translate(${x}, 0)`}>
              {/* Scalloped brass thread */}
              <path
                d="M0 2 Q40 16 80 2"
                stroke="var(--brass)"
                strokeWidth="1.4"
              />
              {/* Mango leaf left */}
              <path
                d="M22 8 C18 16, 20 24, 24 28 C28 24, 28 16, 22 8 Z"
                fill="var(--leaf)"
                fillOpacity="0.82"
                stroke="var(--ink)"
                strokeWidth="1"
              />
              {/* Marigold blossom center */}
              <g className="toran-sway" style={{ transformOrigin: "40px 10px" }}>
                <circle
                  cx="40"
                  cy="17"
                  r="6"
                  fill="var(--brass-wash)"
                  stroke="var(--accent)"
                  strokeWidth="1.4"
                />
                <circle cx="40" cy="17" r="2.3" fill="var(--accent)" />
              </g>
              {/* Mango leaf right */}
              <path
                d="M58 8 C54 16, 56 24, 60 28 C64 24, 64 16, 58 8 Z"
                fill="var(--leaf)"
                fillOpacity="0.82"
                stroke="var(--ink)"
                strokeWidth="1"
              />
              {/* Tiny brass bell / bead between scallops */}
              <circle cx="80" cy="5" r="2.2" fill="var(--brass)" />
            </g>
          );
        })}
      </svg>
    </div>
  );
}

/** Traditional Lotus (Kamal) letterpress divider */
export function LotusDivider({ className = "w-full my-2" }: { className?: string }) {
  return (
    <div
      className={`flex items-center justify-center gap-3 text-[var(--brass)] ${className}`}
      aria-hidden="true"
    >
      <span className="h-[1px] flex-1 bg-[var(--rule)]" />
      <svg viewBox="0 0 36 22" className="w-8 h-5" fill="none">
        <path
          d="M18 3C15 8 15 14 18 18C21 14 21 8 18 3Z"
          fill="var(--accent)"
          fillOpacity="0.2"
          stroke="var(--accent)"
          strokeWidth="1.4"
        />
        <path
          d="M18 18C12 16 9 11 10 6C13 8 16 12 18 18Z"
          stroke="var(--brass)"
          strokeWidth="1.3"
        />
        <path
          d="M18 18C24 16 27 11 26 6C23 8 20 12 18 18Z"
          stroke="var(--brass)"
          strokeWidth="1.3"
        />
        <path d="M8 19h20" stroke="var(--ink-faint)" strokeWidth="1.2" />
      </svg>
      <span className="h-[1px] flex-1 bg-[var(--rule)]" />
    </div>
  );
}
