import Link from "next/link";

export function LogoMark({ size = 34 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
      <rect width="40" height="40" rx="13" fill="#14b8a6" />
      <path d="M10 26 Q20 10 30 26" fill="none" stroke="#042f2a" strokeWidth="3.4" strokeLinecap="round" />
      <circle cx="12" cy="27" r="4.2" fill="#ffc93c" stroke="#042f2a" strokeWidth="2" />
      <circle cx="28" cy="27" r="4.2" fill="#ff7a59" stroke="#042f2a" strokeWidth="2" />
      <circle cx="20" cy="13" r="2.6" fill="#042f2a" />
    </svg>
  );
}

export function Logo({ href = "/" }: { href?: string }) {
  return (
    <Link href={href} className="logo" aria-label="equilíbriopro, página inicial">
      <LogoMark />
      <span>
        equilíbrio<strong>pro</strong>
      </span>
    </Link>
  );
}
