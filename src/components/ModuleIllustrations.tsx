import React from "react";

/**
 * 01 · Aaj Ka Haal: Matchbox-style postcard + radiating voice rings
 */
export function AajKaHaalArt({ className = "w-24 h-24" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 120 120"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      {/* Postcard body */}
      <rect
        x="12"
        y="24"
        width="96"
        height="72"
        fill="var(--paper)"
        stroke="var(--ink)"
        strokeWidth="2"
      />
      {/* Postage stamp */}
      <rect
        x="78"
        y="32"
        width="20"
        height="24"
        fill="var(--brass-wash)"
        stroke="var(--accent)"
        strokeWidth="1.5"
        strokeDasharray="3 2"
      />
      <circle cx="88" cy="44" r="4.5" fill="var(--accent)" />
      {/* Ruled ink lines */}
      <path
        d="M22 44h42M22 56h36M22 68h46"
        stroke="var(--ink-muted)"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      {/* Radiating voice waves on hover */}
      <g className="transition-transform duration-300 ease-out origin-[88px_76px] group-hover:scale-110">
        <circle cx="88" cy="76" r="4" fill="var(--accent)" />
        <path
          d="M78 68a13 13 0 0 0 0 16M98 68a13 13 0 0 1 0 16"
          stroke="var(--brass)"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <path
          d="M72 63a20 20 0 0 0 0 26M104 63a20 20 0 0 1 0 26"
          stroke="var(--accent)"
          strokeWidth="1.5"
          strokeLinecap="round"
          className="opacity-70 group-hover:opacity-100 transition-opacity duration-300"
        />
      </g>
    </svg>
  );
}

/**
 * 02 · Katha Vault: Open 1970s family photo album with brass corner mounts
 */
export function KathaVaultArt({ className = "w-24 h-24" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 120 120"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      {/* Album cover */}
      <rect
        x="14"
        y="22"
        width="92"
        height="76"
        fill="var(--paper-deep)"
        stroke="var(--ink)"
        strokeWidth="2"
      />
      {/* Spine */}
      <path d="M60 22v76" stroke="var(--ink)" strokeWidth="2" />
      {/* Left photo frame */}
      <g className="transition-transform duration-300 ease-out origin-center group-hover:-rotate-2">
        <rect
          x="22"
          y="34"
          width="30"
          height="36"
          fill="var(--paper-card)"
          stroke="var(--ink)"
          strokeWidth="1.6"
        />
        {/* Arch silhouette inside photo */}
        <path
          d="M28 64V50a9 9 0 0 1 18 0v14"
          fill="var(--brass-wash)"
          stroke="var(--accent)"
          strokeWidth="1.5"
        />
        <circle cx="37" cy="46" r="3.5" fill="var(--accent)" />
        {/* Brass corners */}
        <path d="M22 39v-5h5M47 70h5v-5" stroke="var(--brass)" strokeWidth="2" />
      </g>
      {/* Right story lines + ribbon */}
      <path
        d="M68 38h28M68 48h24M68 58h28M68 68h20"
        stroke="var(--ink-muted)"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M84 78v24l5-4 5 4V78"
        fill="var(--accent)"
        stroke="var(--ink)"
        strokeWidth="1.4"
        className="transition-transform duration-300 ease-out group-hover:translate-y-1"
      />
    </svg>
  );
}

/**
 * 03 · Purani Yaadein: Handwritten letter scroll + wax seal + nib
 */
export function PuraniYaadeinArt({ className = "w-24 h-24" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 120 120"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      {/* Back sheet */}
      <rect
        x="28"
        y="16"
        width="68"
        height="84"
        fill="var(--paper-deep)"
        stroke="var(--ink)"
        strokeWidth="1.6"
      />
      {/* Front letter sheet */}
      <rect
        x="20"
        y="22"
        width="68"
        height="84"
        fill="var(--paper)"
        stroke="var(--ink)"
        strokeWidth="2"
      />
      {/* Ruled script lines */}
      <path
        d="M30 38h46M30 49h38M30 60h44M30 71h32"
        stroke="var(--ink-muted)"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      {/* Wax seal */}
      <g className="transition-transform duration-300 ease-out origin-[68px_86px] group-hover:scale-110 group-hover:rotate-6">
        <circle
          cx="68"
          cy="86"
          r="11"
          fill="var(--accent)"
          stroke="var(--ink)"
          strokeWidth="1.6"
        />
        <circle
          cx="68"
          cy="86"
          r="6.5"
          stroke="var(--paper)"
          strokeWidth="1.2"
          strokeDasharray="2 2"
        />
      </g>
      {/* Fountain pen nib */}
      <path
        d="M84 44l18-18 6 6-18 18-8 2 2-8Z"
        fill="var(--brass-wash)"
        stroke="var(--ink)"
        strokeWidth="1.6"
        className="transition-transform duration-300 ease-out group-hover:-translate-x-1 group-hover:translate-y-1"
      />
    </svg>
  );
}

/**
 * 04 · NFC & Pulse: Arched Indian doorway + swinging brass tag
 */
export function NfcPulseArt({ className = "w-24 h-24" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 120 120"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      {/* Doorway arch */}
      <path
        d="M24 102V54a36 36 0 0 1 72 0v48"
        fill="var(--paper)"
        stroke="var(--ink)"
        strokeWidth="2"
      />
      <path
        d="M34 102V56a26 26 0 0 1 52 0v46"
        stroke="var(--brass)"
        strokeWidth="1.5"
        strokeDasharray="4 3"
      />
      <path d="M16 102h88" stroke="var(--ink)" strokeWidth="2.2" />
      {/* Hanging brass NFC tag that sways on hover */}
      <g className="transition-transform duration-300 ease-out origin-[60px_28px] group-hover:rotate-6">
        <path d="M60 28v16" stroke="var(--ink)" strokeWidth="1.6" />
        <path
          d="M50 44h20v24l-10 8-10-8V44Z"
          fill="var(--brass-wash)"
          stroke="var(--ink)"
          strokeWidth="1.8"
        />
        <circle cx="60" cy="57" r="4" fill="var(--accent)" />
        <path
          d="M52 57a8 8 0 0 1 16 0"
          stroke="var(--accent)"
          strokeWidth="1.3"
        />
      </g>
    </svg>
  );
}
