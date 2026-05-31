import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "FC Ghana DMS — Document Management System",
  description: "Paperless Document Management System for the Forestry Commission of Ghana",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
