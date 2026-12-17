// Ilustrações simples em SVG (sem imagens externas). As cores vêm das variáveis do tema.

export function HeroIllustration() {
  return (
    <svg viewBox="0 0 480 400" className="illustration" role="img" aria-label="Ilustração: celular com gráfico, cofrinho e moedas">
      {/* fundo */}
      <circle cx="250" cy="200" r="170" fill="var(--brand-soft)" />
      <circle cx="400" cy="90" r="34" fill="var(--sun-soft)" />
      <circle cx="80" cy="320" r="26" fill="var(--coral-soft)" />
      {/* celular */}
      <rect x="170" y="50" width="170" height="300" rx="28" fill="var(--surface)" stroke="var(--ink-soft)" strokeWidth="3" />
      <rect x="225" y="64" width="60" height="8" rx="4" fill="var(--surface-3)" />
      <rect x="188" y="88" width="134" height="58" rx="16" fill="var(--brand-fill)" />
      <rect x="200" y="102" width="50" height="8" rx="4" fill="var(--brand-contrast)" opacity=".55" />
      <rect x="200" y="118" width="84" height="14" rx="7" fill="var(--brand-contrast)" />
      {/* barras */}
      <rect x="196" y="236" width="18" height="40" rx="6" fill="var(--sun)" />
      <rect x="222" y="214" width="18" height="62" rx="6" fill="var(--coral)" />
      <rect x="248" y="196" width="18" height="80" rx="6" fill="var(--brand-fill)" />
      <rect x="274" y="174" width="18" height="102" rx="6" fill="var(--in-fill)" />
      <rect x="300" y="204" width="18" height="72" rx="6" fill="var(--violet)" />
      <path d="M196 170 L236 184 L262 160 L300 150" fill="none" stroke="var(--ink-soft)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="2 7" />
      <rect x="188" y="292" width="134" height="12" rx="6" fill="var(--surface-3)" />
      <rect x="188" y="312" width="92" height="12" rx="6" fill="var(--surface-3)" />
      {/* cofrinho */}
      <g transform="translate(330 250)">
        <ellipse cx="60" cy="62" rx="62" ry="50" fill="var(--coral)" />
        <circle cx="104" cy="52" r="5" fill="var(--ink)" />
        <ellipse cx="122" cy="66" rx="12" ry="10" fill="var(--coral-strong)" />
        <rect x="40" y="20" width="36" height="7" rx="3.5" fill="var(--coral-strong)" />
        <rect x="18" y="100" width="16" height="22" rx="6" fill="var(--coral-strong)" />
        <rect x="80" y="100" width="16" height="22" rx="6" fill="var(--coral-strong)" />
        <path d="M30 30 L40 6 L54 24 Z" fill="var(--coral-strong)" />
      </g>
      {/* moedas */}
      <g>
        <circle cx="380" cy="214" r="20" fill="var(--sun)" stroke="var(--sun-strong)" strokeWidth="4" />
        <text x="380" y="221" textAnchor="middle" fontSize="18" fontWeight="800" fill="var(--sun-strong)">$</text>
        <circle cx="110" cy="150" r="24" fill="var(--sun)" stroke="var(--sun-strong)" strokeWidth="4" />
        <text x="110" y="158" textAnchor="middle" fontSize="20" fontWeight="800" fill="var(--sun-strong)">$</text>
        <circle cx="128" cy="236" r="16" fill="var(--sun)" stroke="var(--sun-strong)" strokeWidth="4" />
      </g>
      {/* alvo / meta */}
      <g transform="translate(64 40)">
        <rect width="88" height="64" rx="18" fill="var(--surface)" stroke="var(--ink-soft)" strokeWidth="3" />
        <circle cx="30" cy="32" r="14" fill="none" stroke="var(--brand-fill)" strokeWidth="5" />
        <circle cx="30" cy="32" r="4" fill="var(--coral)" />
        <rect x="52" y="22" width="24" height="7" rx="3.5" fill="var(--surface-3)" />
        <rect x="52" y="36" width="16" height="7" rx="3.5" fill="var(--in-fill)" />
      </g>
      {/* brilhos */}
      <path d="M430 160 l4 10 10 4 -10 4 -4 10 -4 -10 -10 -4 10 -4z" fill="var(--sun)" />
      <path d="M60 230 l3 7 7 3 -7 3 -3 7 -3 -7 -7 -3 7 -3z" fill="var(--brand-fill)" />
    </svg>
  );
}

export function AuthIllustration() {
  return (
    <svg viewBox="0 0 360 300" className="illustration" role="img" aria-label="Ilustração: carteira com moedas e gráfico subindo">
      <circle cx="180" cy="150" r="130" fill="rgba(255,255,255,.18)" />
      <circle cx="300" cy="60" r="22" fill="var(--sun)" />
      <circle cx="50" cy="240" r="16" fill="var(--coral)" />
      {/* carteira */}
      <rect x="80" y="110" width="200" height="130" rx="26" fill="#ffffff" />
      <rect x="80" y="110" width="200" height="40" rx="20" fill="#e6fbf7" />
      <rect x="210" y="160" width="86" height="50" rx="18" fill="#0f766e" />
      <circle cx="238" cy="185" r="10" fill="#fef3c7" />
      {/* moedas saindo */}
      <circle cx="130" cy="92" r="22" fill="var(--sun)" stroke="#d97706" strokeWidth="4" />
      <circle cx="176" cy="74" r="18" fill="var(--sun)" stroke="#d97706" strokeWidth="4" />
      {/* seta de crescimento */}
      <path d="M100 210 L140 186 L170 198 L200 160" fill="none" stroke="#14b8a6" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M186 158 L204 156 L202 174" fill="none" stroke="#14b8a6" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M310 130 l4 10 10 4 -10 4 -4 10 -4 -10 -10 -4 10 -4z" fill="#ffffff" />
      <path d="M40 120 l3 7 7 3 -7 3 -3 7 -3 -7 -7 -3 7 -3z" fill="#ffffff" />
    </svg>
  );
}

/** Ilustração pequena para telas vazias. */
export function EmptyIllustration({ variant = "list" }: { variant?: "list" | "wallet" | "target" | "chart" | "sparkle" }) {
  const accent =
    variant === "wallet" ? "var(--sun)" : variant === "target" ? "var(--coral)" : variant === "chart" ? "var(--violet)" : "var(--brand-fill)";
  return (
    <svg viewBox="0 0 160 120" width="160" height="120" aria-hidden="true" className="empty-illustration">
      <ellipse cx="80" cy="106" rx="56" ry="8" fill="var(--surface-3)" />
      <circle cx="80" cy="56" r="44" fill="var(--brand-soft)" />
      {variant === "list" && (
        <>
          <rect x="52" y="30" width="56" height="60" rx="12" fill="var(--surface)" stroke="var(--ink-soft)" strokeWidth="2.5" />
          <rect x="62" y="44" width="36" height="6" rx="3" fill={accent} />
          <rect x="62" y="58" width="28" height="6" rx="3" fill="var(--surface-3)" />
          <rect x="62" y="72" width="32" height="6" rx="3" fill="var(--coral)" />
        </>
      )}
      {variant === "wallet" && (
        <>
          <rect x="46" y="38" width="68" height="48" rx="14" fill="var(--surface)" stroke="var(--ink-soft)" strokeWidth="2.5" />
          <rect x="88" y="54" width="32" height="18" rx="8" fill={accent} />
          <circle cx="98" cy="63" r="3.5" fill="var(--ink)" />
        </>
      )}
      {variant === "target" && (
        <>
          <circle cx="80" cy="58" r="30" fill="var(--surface)" stroke="var(--ink-soft)" strokeWidth="2.5" />
          <circle cx="80" cy="58" r="18" fill="none" stroke={accent} strokeWidth="6" />
          <circle cx="80" cy="58" r="5" fill="var(--brand-fill)" />
        </>
      )}
      {variant === "chart" && (
        <>
          <rect x="50" y="64" width="12" height="24" rx="4" fill="var(--sun)" />
          <rect x="68" y="48" width="12" height="40" rx="4" fill="var(--coral)" />
          <rect x="86" y="36" width="12" height="52" rx="4" fill="var(--brand-fill)" />
          <rect x="104" y="54" width="12" height="34" rx="4" fill={accent} />
        </>
      )}
      {variant === "sparkle" && (
        <>
          <circle cx="80" cy="58" r="24" fill="var(--sun)" stroke="var(--sun-strong)" strokeWidth="4" />
          <text x="80" y="66" textAnchor="middle" fontSize="22" fontWeight="800" fill="var(--sun-strong)">$</text>
          <path d="M118 26 l3 8 8 3 -8 3 -3 8 -3 -8 -8 -3 8 -3z" fill="var(--brand-fill)" />
          <path d="M42 80 l2 6 6 2 -6 2 -2 6 -2 -6 -6 -2 6 -2z" fill="var(--coral)" />
        </>
      )}
    </svg>
  );
}
