import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CivicCore | Rajshahi Zila Parishad",
  description: "Development Projects & Monitoring",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
