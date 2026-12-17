import type { Metadata, Viewport } from "next";
import { Nunito } from "next/font/google";
import { themeScript } from "@/components/ThemeToggle";
import "./globals.css";

// Fonte amigável e arredondada, baixada no build e servida pelo próprio site.
const nunito = Nunito({ subsets: ["latin"], weight: ["400", "600", "700", "800", "900"], variable: "--font-nunito", display: "swap" });

export const metadata: Metadata = {
  title: { default: "equilíbriopro: controle financeiro pessoal", template: "%s | equilíbriopro" },
  description:
    "Organize suas finanças pessoais: registre entradas e saídas, defina orçamentos por categoria, acompanhe metas e veja relatórios claros. Comece grátis.",
  icons: { icon: "/icon.svg" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f3f8f7" },
    { media: "(prefers-color-scheme: dark)", color: "#0c1615" },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={nunito.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
