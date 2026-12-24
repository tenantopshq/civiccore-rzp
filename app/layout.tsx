import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CivicCore | Rajshahi Zila Parishad",
  description: "Development Projects & Monitoring",
  icons: {
    icon: [{ url: "/branding/rzp-icon-clear.png", type: "image/png", sizes: "64x64" }],
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
