import type { Metadata, Viewport } from "next";
import { Gabarito, Inter, Onest } from "next/font/google";
import { cookies } from "next/headers";
import { brand } from "@/config/brand";
import { Toaster } from "@/components/ui";
import { Pwa } from "@/components/pwa";
import "./globals.css";

const display = Gabarito({ subsets: ["latin"], variable: "--f-display" });
const body = Onest({ subsets: ["latin"], variable: "--f-body" });
/** Títulos de la portada. */
const big = Inter({ subsets: ["latin"], variable: "--f-big" });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || process.env.RENDER_EXTERNAL_URL || "http://localhost:3210"),
  title: { default: `${brand.name}: ${brand.slogan}`, template: `%s | ${brand.name}` },
  description: "Regalos reales para streamers de Kick, sin revelar dónde viven.",
  applicationName: brand.name, appleWebApp: { capable: true, title: brand.name, statusBarStyle: "black-translucent" },
  icons: { icon: "/icono-192.png", apple: "/icono-180.png" },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: brand.dark };

export default async function Root({ children }: { children: React.ReactNode }) {
  const t = (await cookies()).get("tema")?.value === "light" ? "light" : "dark";
  return (
    <html lang="es-AR" data-theme={t} data-scroll-behavior="smooth" className={`${display.variable} ${body.variable} ${big.variable}`}>
      <body><a href="#contenido" className="btn btn-main sr-only left-4 top-4 z-[100] focus:not-sr-only focus:fixed">Ir al contenido</a>{children}<Toaster /><Pwa /></body>
    </html>
  );
}
