import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Providers from "./providers";
import Header from "@/components/Header";
import CartDrawer from "@/components/CartDrawer"; // ✅ TAMBAHKAN INI

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Food Court - Stand & Menu",
  description: "Pilih stand dan lihat menu makanan",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <Providers>
          <Header />
          <main className="min-h-screen bg-gray-50">
            {children}
          </main>
          <CartDrawer /> {/* ✅ TAMBAHKAN INI - muncul di semua halaman */}
        </Providers>
      </body>
    </html>
  );
}