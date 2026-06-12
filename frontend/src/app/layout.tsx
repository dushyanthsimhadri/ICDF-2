import type { Metadata } from "next";
import "./globals.css";
import DashboardLayout from "@/components/DashboardLayout";

export const metadata: Metadata = {
  title: "ICDF 2.0 - Human-AI Delivery OS",
  description: "Futuristic Human-AI-Hybrid Workforce Operating System & Command Center",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full scroll-smooth">
      <body className="antialiased h-full bg-[#081122]">
        <DashboardLayout>{children}</DashboardLayout>
      </body>
    </html>
  );
}
