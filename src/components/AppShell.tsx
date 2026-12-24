"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import {
  LayoutDashboard,
  FilePlus2,
  Files,
  LayoutTemplate,
  Building2,
  Settings,
  LogOut,
  Menu,
  X,
  FileText,
} from "lucide-react";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/proposals/new", label: "Create Proposal", icon: FilePlus2 },
  { href: "/proposals", label: "All Proposals", icon: Files },
  { href: "/templates", label: "Templates", icon: LayoutTemplate },
  { href: "/profile", label: "Company Profile", icon: Building2 },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function AppShell({
  companyName,
  email,
  children,
}: {
  companyName: string;
  email: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white border-r border-[#E2E8E4]">
      <div className="p-5 border-b border-[#E2E8E4] flex items-center justify-between">
        <Link href="/dashboard" className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-[#1D6B4C] flex items-center justify-center text-white">
            <FileText className="w-5 h-5" />
          </div>
          <div>
            <span className="font-bold text-[#17251F] text-base block leading-tight">
              ProposalDesk
            </span>
            <span className="text-[11px] text-[#5C6F66] block truncate max-w-[140px]">
              {companyName || "Workspace"}
            </span>
          </div>
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="lg:hidden p-1.5 rounded-lg text-[#5C6F66] hover:bg-[#F5F7F5]"
          aria-label="Close sidebar"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active =
            item.href === "/proposals"
              ? pathname === "/proposals"
              : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition ${
                active
                  ? "bg-[#1D6B4C] text-white shadow-xs"
                  : "text-[#17251F] hover:bg-[#F5F7F5]"
              }`}
            >
              <Icon className={`w-4 h-4 ${active ? "text-[#D9F06B]" : "text-[#5C6F66]"}`} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="p-3 border-t border-[#E2E8E4]">
        <div className="px-3 py-2 mb-2 rounded-xl bg-[#F5F7F5]">
          <p className="text-xs font-semibold text-[#17251F] truncate">{companyName}</p>
          <p className="text-[11px] text-[#5C6F66] truncate">{email}</p>
        </div>
        <button
          type="button"
          onClick={() => signOut({ callbackUrl: "/login" })}
          className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-red-700 hover:bg-red-50 transition cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#F5F7F5] text-[#17251F]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/30"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative w-64 max-w-[80vw] h-full z-10">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="lg:hidden bg-white border-b border-[#E2E8E4] px-4 py-3 flex items-center justify-between sticky top-0 z-30">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="p-2 rounded-lg border border-[#E2E8E4] text-[#17251F]"
            aria-label="Open navigation"
          >
            <Menu className="w-5 h-5" />
          </button>
          <span className="font-bold text-[#17251F]">ProposalDesk</span>
          <Link
            href="/proposals/new"
            className="px-3 py-1.5 rounded-lg bg-[#1D6B4C] text-white text-xs font-medium"
          >
            + New
          </Link>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
