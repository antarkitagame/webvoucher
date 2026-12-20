import type { Metadata, Viewport } from "next";
import "@fontsource/poppins/300.css";
import "@fontsource/poppins/400.css";
import "@fontsource/poppins/500.css";
import "@fontsource/poppins/600.css";
import "@fontsource/poppins/700.css";
import "./globals.css";
import AuthRedirect from "@/components/AuthRedirect";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  title: { default: "Antarkita Gaming — Voucher Main Online", template: "%s · Antarkita Gaming" },
  description:
    "Beli voucher main 2 jam Antarkita Gaming Malang secara online. Private room PS5, Nintendo, Netflix & karaoke. Bayar transfer BCA, kode voucher dikirim otomatis.",
  openGraph: { images: ["/images/lobby-hero.webp"], locale: "id_ID", type: "website" },
};

export const viewport: Viewport = { themeColor: "#13171b" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body className="min-h-dvh">
        <AuthRedirect />
        {children}
      </body>
    </html>
  );
}
