import type { Metadata } from "next";
import "./globals.css";
import Header from "@/components/Header";

export const metadata: Metadata = {
  title: "NexaKey Store",
  description: "Beli API key DeepSeek V4.1 Flash dan MiMo V2.6 Flash.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id">
      <body>
        <Header />
        <main className="wrap">{children}</main>
        <footer className="site">
          <div className="wrap">
            NexaKey Store. Harga masih contoh. Mode dummy aktif, belum ada
            uang yang benar-benar ditagih.
          </div>
        </footer>
      </body>
    </html>
  );
}
