import type { Metadata } from "next";
import { Courier_Prime, Playfair_Display, Caveat_Brush } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";

const courierPrime = Courier_Prime({
  subsets: ["latin"],
  weight: ["400", "700"],
  style: ["normal", "italic"],
  variable: "--font-courier-prime",
  display: "swap",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

const caveatBrush = Caveat_Brush({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-brush",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Personaliza tus Ideas · Taller Gráfico en Cali",
  description:
    "Camisetas en algodón peinado 190g con estampación DTF, tazas en cerámica horneada 11 oz y medias estampadas con tu mascota. Montaje digital previo gratis en Santiago de Cali.",
  openGraph: {
    title: "Personaliza tus Ideas · Taller Gráfico en Cali",
    description:
      "Camisetas algodón 190g, tazas 11 oz y medias estampadas con tu mascota. Montaje digital gratis y envíos a toda Colombia.",
    locale: "es_CO",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="es"
      className={cn(
        courierPrime.variable,
        playfair.variable,
        caveatBrush.variable
      )}
    >
      <body className="min-h-screen bg-[#f1ebe1] font-nb-mono text-[#1f1b16] antialiased">
        {children}
      </body>
    </html>
  );
}
