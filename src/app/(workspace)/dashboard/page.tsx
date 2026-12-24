import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { findCompanyById } from "@/lib/db/company-store";
import { listProposalsForCompany } from "@/lib/db/proposal-store";
import { formatMoney } from "@/lib/currency";
import { ProposalsListClient } from "@/components/ProposalsListClient";
import { FilePlus2, FileText, CheckCircle2, Send, Clock } from "lucide-react";

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user?.companyId) redirect("/login");

  const [company, proposals] = await Promise.all([
    findCompanyById(session.user.companyId),
    listProposalsForCompany(session.user.companyId),
  ]);

  const defaultCurrency = company?.defaultCurrency || "INR";
  const totalProposals = proposals.length;
  const totalValue = proposals.reduce((sum, p) => sum + p.grandTotal, 0);
  const draftCount = proposals.filter((p) => p.status === "draft").length;
  const sharedCount = proposals.filter(
    (p) => p.status === "shared" || p.status === "sent"
  ).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#17251F]">
            Welcome, {company?.companyName || session.user.companyName}
          </h1>
          <p className="text-sm text-[#5C6F66]">
            Overview of your quotations, drafts, and shared proposals.
          </p>
        </div>
        <Link
          href="/proposals/new"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#1D6B4C] hover:bg-[#16543B] text-white text-sm font-semibold transition"
        >
          <FilePlus2 className="w-4 h-4" />
          <span>Quick Create Proposal</span>
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: "Total Proposals",
            value: String(totalProposals),
            icon: FileText,
          },
          {
            label: "Total Quotation Value",
            value: formatMoney(totalValue, defaultCurrency),
            icon: CheckCircle2,
          },
          {
            label: "Draft Proposals",
            value: String(draftCount),
            icon: Clock,
          },
          {
            label: "Shared Proposals",
            value: String(sharedCount),
            icon: Send,
          },
        ].map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              className="bg-white border border-[#E2E8E4] rounded-2xl p-5"
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-medium text-[#5C6F66]">
                  {stat.label}
                </span>
                <div className="w-8 h-8 rounded-lg bg-[#1D6B4C]/10 text-[#1D6B4C] flex items-center justify-center">
                  <Icon className="w-4 h-4" />
                </div>
              </div>
              <p className="text-2xl font-bold text-[#17251F]">{stat.value}</p>
            </div>
          );
        })}
      </div>

      <ProposalsListClient
        initialProposals={proposals}
        title="Recent Proposals"
        showCreateButton={false}
        limit={10}
      />
    </div>
  );
}
