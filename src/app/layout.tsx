import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = { title: "v4000 SDR Deal Room \u2014 SV Academy, Deferral Cushion & Aid" };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (<html lang="en"><body>{children}</body></html>);
}
