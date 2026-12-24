import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ProposalDesk — Multi-Company Proposal & Quotation Management",
  description:
    "Create, customize, export, and share professional business proposals and quotations with multi-company isolation.",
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
      </body>
    </html>
  );
}
