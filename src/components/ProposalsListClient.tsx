"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import type { Proposal } from "@/types/proposal";
import { formatMoney } from "@/lib/currency";
import { getTemplateMeta } from "@/lib/templates/registry";
import {
  Search,
  Edit3,
  Trash2,
  FilePlus2,
  Calendar,
  Filter,
} from "lucide-react";

const STATUS_BADGE: Record<string, string> = {
  draft: "bg-slate-100 text-slate-700",
  sent: "bg-blue-50 text-blue-700",
  shared: "bg-emerald-50 text-emerald-700",
  accepted: "bg-[#D9F06B]/60 text-[#17251F]",
  rejected: "bg-red-50 text-red-700",
};

export function ProposalsListClient({
  initialProposals,
  title = "All Proposals",
  showCreateButton = true,
  limit,
}: {
  initialProposals: Proposal[];
  title?: string;
  showCreateButton?: boolean;
  limit?: number;
}) {
  const [proposals, setProposals] = useState<Proposal[]>(initialProposals);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = proposals.filter((p) => {
      if (statusFilter !== "all" && p.status !== statusFilter) return false;
      if (dateFrom && p.proposalDate < dateFrom) return false;
      if (dateTo && p.proposalDate > dateTo) return false;
      if (q) {
        const hay =
          `${p.referenceNumber} ${p.customerName} ${p.title} ${p.customerPhone}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
    return limit ? list.slice(0, limit) : list;
  }, [proposals, search, statusFilter, dateFrom, dateTo, limit]);

  async function handleDelete(proposalId: string, refNo: string) {
    if (!confirm(`Delete quotation ${refNo}? This action cannot be undone.`)) {
      return;
    }
    setDeletingId(proposalId);
    try {
      const res = await fetch(`/api/proposals/${proposalId}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setProposals((prev) => prev.filter((p) => p.proposalId !== proposalId));
      }
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="bg-white border border-[#E2E8E4] rounded-2xl overflow-hidden">
      <div className="p-5 border-b border-[#E2E8E4] flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-bold text-base text-[#17251F]">{title}</h2>
          {showCreateButton && (
            <Link
              href="/proposals/new"
              className="px-3.5 py-2 rounded-xl bg-[#1D6B4C] hover:bg-[#16543B] text-white text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <FilePlus2 className="w-3.5 h-3.5" />
              <span>Create Proposal</span>
            </Link>
          )}
        </div>

        {/* Search & Filters */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-[#5C6F66] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search customer, ref #, title..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 rounded-lg border border-[#E2E8E4] text-xs focus:outline-none focus:border-[#1D6B4C]"
            />
          </div>

          <div className="relative">
            <Filter className="w-3.5 h-3.5 text-[#5C6F66] absolute left-3 top-1/2 -translate-y-1/2" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full pl-9 pr-3 py-2 rounded-lg border border-[#E2E8E4] text-xs bg-white focus:outline-none focus:border-[#1D6B4C]"
            >
              <option value="all">All Statuses</option>
              <option value="draft">Draft</option>
              <option value="sent">Sent</option>
              <option value="shared">Shared</option>
              <option value="accepted">Accepted</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>

          <div className="relative">
            <Calendar className="w-3.5 h-3.5 text-[#5C6F66] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              aria-label="From date"
              className="w-full pl-9 pr-3 py-2 rounded-lg border border-[#E2E8E4] text-xs focus:outline-none focus:border-[#1D6B4C]"
            />
          </div>

          <div className="relative">
            <Calendar className="w-3.5 h-3.5 text-[#5C6F66] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              aria-label="To date"
              className="w-full pl-9 pr-3 py-2 rounded-lg border border-[#E2E8E4] text-xs focus:outline-none focus:border-[#1D6B4C]"
            />
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="p-10 text-center">
          <p className="text-sm font-medium text-[#17251F] mb-1">
            No proposals found
          </p>
          <p className="text-xs text-[#5C6F66] mb-4">
            Create your first quotation or adjust your search filters.
          </p>
          <Link
            href="/proposals/new"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1D6B4C] text-white text-xs font-semibold"
          >
            <FilePlus2 className="w-3.5 h-3.5" />
            <span>Create Proposal</span>
          </Link>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#F5F7F5] text-[#5C6F66] border-b border-[#E2E8E4]">
                <th className="py-3 px-4 font-semibold">Ref #</th>
                <th className="py-3 px-4 font-semibold">Customer</th>
                <th className="py-3 px-4 font-semibold">Template</th>
                <th className="py-3 px-4 font-semibold">Date</th>
                <th className="py-3 px-4 font-semibold">Status</th>
                <th className="py-3 px-4 font-semibold text-right">Amount</th>
                <th className="py-3 px-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8E4]">
              {filtered.map((p) => (
                <tr key={p.proposalId} className="hover:bg-[#F5F7F5]/60">
                  <td className="py-3 px-4 font-bold text-[#17251F]">
                    <Link
                      href={`/proposals/${p.proposalId}/edit`}
                      className="hover:text-[#1D6B4C] hover:underline"
                    >
                      {p.referenceNumber}
                    </Link>
                  </td>
                  <td className="py-3 px-4">
                    <p className="font-semibold text-[#17251F]">
                      {p.customerName}
                    </p>
                    {p.title && (
                      <p className="text-[11px] text-[#5C6F66]">{p.title}</p>
                    )}
                  </td>
                  <td className="py-3 px-4 text-[#5C6F66]">
                    {getTemplateMeta(p.templateId).name}
                  </td>
                  <td className="py-3 px-4 text-[#5C6F66]">{p.proposalDate}</td>
                  <td className="py-3 px-4">
                    <span
                      className={`px-2.5 py-1 rounded-full text-[11px] font-semibold capitalize ${
                        STATUS_BADGE[p.status] ?? STATUS_BADGE.draft
                      }`}
                    >
                      {p.status}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right font-bold text-[#17251F]">
                    {formatMoney(p.grandTotal, p.currency)}
                  </td>
                  <td className="py-3 px-4 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <Link
                        href={`/proposals/${p.proposalId}/edit`}
                        className="p-1.5 rounded-lg border border-[#E2E8E4] hover:bg-white text-[#17251F]"
                        title="Open & Edit"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </Link>
                      <button
                        type="button"
                        disabled={deletingId === p.proposalId}
                        onClick={() =>
                          handleDelete(p.proposalId, p.referenceNumber)
                        }
                        className="p-1.5 rounded-lg border border-red-200 hover:bg-red-50 text-red-600 cursor-pointer disabled:opacity-40"
                        title="Delete"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
