"use client";

import Link from "next/link";

const dropletSvg = (
  <svg
    width="32"
    height="32"
    viewBox="0 0 32 32"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className="shrink-0"
  >
    <path
      d="M16 4c-2 4-8 12-8 18a8 8 0 1 0 16 0c0-6-6-14-8-18z"
      fill="url(#sattva-drop)"
    />
    <defs>
      <linearGradient id="sattva-drop" x1="8" y1="4" x2="24" y2="28" gradientUnits="userSpaceOnUse">
        <stop stopColor="#5eead4" />
        <stop offset="1" stopColor="#14b8a6" />
      </linearGradient>
    </defs>
  </svg>
);

export function SattvaLogo({ href = "/" }: { href?: string }) {
  return (
    <Link
      href={href}
      className="inline-flex items-center gap-2 text-xl font-semibold text-slate-800 no-underline"
    >
      {dropletSvg}
      <span>Sattva</span>
    </Link>
  );
}

export function SattvaLogoIconOnly({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex shrink-0 items-center justify-center ${className}`}>
      {dropletSvg}
    </span>
  );
}
