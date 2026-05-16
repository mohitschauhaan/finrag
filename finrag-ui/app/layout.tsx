import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
  weight: ["300", "400", "500", "600", "700", "800"],
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "FinRAG — SEC Filing Research",
  description:
    "Citation-enforced financial research AI over SEC EDGAR filings. Every answer is grounded in evidence from 10-K, 10-Q, and 8-K filings.",
  keywords: ["SEC", "EDGAR", "financial research", "10-K", "RAG", "AI"],
  authors: [{ name: "FinRAG" }],
};

export const viewport: Viewport = {
  colorScheme: "dark",
  themeColor: "#050508",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} ${jetbrainsMono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
