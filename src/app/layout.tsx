import type { Metadata, Viewport } from "next";
import { PwaManager } from "@/components/PwaManager";
import { NumberScrollGuard } from "@/components/NumberScrollGuard";
import "./globals.css";

export const metadata: Metadata = {
  title: "ProposalDesk — Multi-Company Proposal & Quotation Management",
  description:
    "Create, customize, export, and share professional business proposals and quotations with multi-company isolation.",
  applicationName: "ProposalDesk",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "ProposalDesk",
  },
  icons: {
    icon: [
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [
      {
        url: "/icons/apple-touch-icon.png",
        sizes: "180x180",
        type: "image/png",
      },
    ],
  },
};

export const viewport: Viewport = {
  themeColor: "#1D6B4C",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full bg-[#F5F7F5] text-[#17251F] flex flex-col">
        {children}
        <NumberScrollGuard />
        <PwaManager />
      </body>
    </html>
  );
}
