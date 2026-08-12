import type { Metadata } from "next";
import "./globals.css";
import Providers from "./providers";

export const metadata: Metadata = {
  title: "Trexo Inovasyon | Uretim & Stok Paneli",
  description: "Trexo Inovasyon ic operasyon - uretim sureci ve akilli stok takip paneli",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="tr" className="dark">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
