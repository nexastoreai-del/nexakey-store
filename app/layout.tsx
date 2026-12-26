import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "NexaKey Store",
  description: "Web sedang dalam pengembangan.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id">
      <body>
        <main className="wrap">{children}</main>
      </body>
    </html>
  );
}
