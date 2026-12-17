import Link from "next/link";

export function Logo({ href = "/" }: { href?: string }) {
  return (
    <Link href={href} className="logo" aria-label="equilíbriopro, página inicial">
      <svg width="28" height="28" viewBox="0 0 32 32" aria-hidden="true">
        <rect width="32" height="32" rx="8" fill="var(--brand)" />
        <path d="M8 20h16M16 8v12M10 13h12" stroke="var(--brand-contrast)" strokeWidth="2.4" strokeLinecap="round" />
        <circle cx="10" cy="16" r="2.2" fill="var(--brand-contrast)" />
        <circle cx="22" cy="16" r="2.2" fill="var(--brand-contrast)" />
      </svg>
      <span>
        equilíbrio<strong>pro</strong>
      </span>
    </Link>
  );
}
