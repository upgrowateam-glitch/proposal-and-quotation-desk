"use client";

import { useState } from "react";
import Link from "next/link";
import type { CompanySnapshot, Proposal, TemplateId } from "@/types/proposal";
import { TEMPLATE_REGISTRY } from "@/lib/templates/registry";
import { ProposalRenderer } from "@/components/templates/ProposalRenderer";
import { Eye, ArrowRight, X, Check } from "lucide-react";

function buildSampleProposal(
  templateId: TemplateId,
  snapshot: CompanySnapshot,
  currency: string,
  terms: string
): Proposal {
  return {
    proposalId: "preview",
    companyId: "preview",
    companyEmail: snapshot.contactEmail,
    templateId,
    referenceNumber: "QTN-2026-001",
    title: "Interlock Paving & Material Supply",
    proposalDate: new Date().toISOString().slice(0, 10),
    validityDate: new Date(Date.now() + 14 * 86400000)
      .toISOString()
      .slice(0, 10),
    status: "draft",
    currency,
    customerName: "Sample Customer Pvt. Ltd.",
    customerPhone: "+91 98765 43210",
    customerWhatsapp: "+91 98765 43210",
    customerEmail: "client@example.com",
    customerAddress: "14 MG Road, Kochi, Kerala 682016",
    proposalDescription:
      "Supply and installation of high-strength interlocking pavers with base preparation.",
    scopeOfWork:
      "1. Site leveling and compaction\n2. Supply of 60mm M35 grade interlock tiles\n3. Laying, joint sand filling, and finishing",
    notes: "Material delivery within 3 working days of advance confirmation.",
    termsAndConditions: terms || "Standard company terms & conditions apply.",
    paymentInfo: "50% advance, 50% on completion.",
    deliveryInfo: "Site delivery included within 25 km.",
    subtotal: 112280,
    discountType: "flat",
    discountValue: 0,
    discountAmount: 0,
    taxRate: 0,
    taxAmount: 0,
    labourCharges: 5000,
    additionalCharges: 1500,
    grandTotal: 118780,
    companySnapshot: snapshot,
    items: [
      {
        itemId: "sample-1",
        proposalId: "preview",
        sortOrder: 0,
        name: "Interlock Paver 60mm",
        description: "M35 Grade heavy-duty grey & red pavers",
        workDetails: "Supply + laying",
        areaSqFt: 1338,
        quantity: 1338,
        unit: "Sq.Ft",
        rate: 80,
        discount: 0,
        amount: 107040,
      },
      {
        itemId: "sample-2",
        proposalId: "preview",
        sortOrder: 1,
        name: "Kerb Stone & Fixing",
        description: "32 Running Feet concrete kerb edging",
        workDetails: "Excavation & mortar fixing",
        areaSqFt: 0,
        quantity: 32,
        unit: "Rft",
        rate: 163.75,
        discount: 0,
        amount: 5240,
      },
    ],
    createdAt: "",
    updatedAt: "",
  };
}

export function TemplateGalleryClient({
  snapshot,
  currency,
  terms,
  defaultTemplateId,
}: {
  snapshot: CompanySnapshot;
  currency: string;
  terms: string;
  defaultTemplateId: TemplateId;
}) {
  const [previewId, setPreviewId] = useState<TemplateId | null>(null);

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {TEMPLATE_REGISTRY.map((tpl) => {
          const sample = buildSampleProposal(
            tpl.id,
            snapshot,
            currency,
            terms
          );
          const isDefault = tpl.id === defaultTemplateId;

          return (
            <div
              key={tpl.id}
              className="bg-white border border-[#E2E8E4] rounded-2xl overflow-hidden flex flex-col hover:border-[#1D6B4C]/50 transition shadow-xs"
            >
              {/* Scaled Live Thumbnail */}
              <div className="relative h-64 bg-[#F5F7F5] border-b border-[#E2E8E4] overflow-hidden flex justify-center pt-3">
                <div
                  className="pointer-events-none select-none origin-top shadow-sm"
                  style={{ transform: "scale(0.32)", width: "794px" }}
                >
                  <ProposalRenderer proposal={sample} />
                </div>
                {tpl.badge && (
                  <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-[#17251F] text-[#D9F06B] text-[10px] font-bold uppercase tracking-wider">
                    {tpl.badge}
                  </span>
                )}
                {isDefault && (
                  <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-[#1D6B4C] text-white text-[10px] font-semibold inline-flex items-center gap-1">
                    <Check className="w-3 h-3" /> Default
                  </span>
                )}
              </div>

              {/* Card Body */}
              <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <h3 className="font-bold text-base text-[#17251F]">
                      {tpl.name}
                    </h3>
                    <span className="text-[11px] px-2 py-0.5 rounded-md bg-[#F5F7F5] text-[#5C6F66] font-medium">
                      {tpl.category}
                    </span>
                  </div>
                  <p className="text-xs text-[#5C6F66] leading-relaxed mb-2">
                    {tpl.description}
                  </p>
                  <p className="text-[11px] text-[#1D6B4C] font-medium">
                    Best for: {tpl.bestFor}
                  </p>
                </div>

                <div className="flex items-center gap-2 pt-2 border-t border-[#E2E8E4]">
                  <button
                    type="button"
                    onClick={() => setPreviewId(tpl.id)}
                    className="flex-1 py-2 px-3 rounded-xl border border-[#E2E8E4] hover:bg-[#F5F7F5] text-xs font-semibold text-[#17251F] inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>Preview</span>
                  </button>
                  <Link
                    href={`/proposals/new?template=${tpl.id}`}
                    className="flex-1 py-2 px-3 rounded-xl bg-[#1D6B4C] hover:bg-[#16543B] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5"
                  >
                    <span>Use Template</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Fullscreen Preview Modal */}
      {previewId && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-[#F5F7F5] rounded-2xl max-w-4xl w-full max-h-[92vh] flex flex-col overflow-hidden">
            <div className="bg-white border-b border-[#E2E8E4] px-5 py-3.5 flex items-center justify-between">
              <h3 className="font-bold text-sm text-[#17251F]">
                Template Preview:{" "}
                {TEMPLATE_REGISTRY.find((t) => t.id === previewId)?.name}
              </h3>
              <div className="flex items-center gap-2">
                <Link
                  href={`/proposals/new?template=${previewId}`}
                  className="px-4 py-1.5 rounded-lg bg-[#1D6B4C] text-white text-xs font-semibold"
                >
                  Use This Template
                </Link>
                <button
                  type="button"
                  onClick={() => setPreviewId(null)}
                  className="p-1.5 rounded-lg hover:bg-[#F5F7F5] text-[#5C6F66] cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
            <div className="flex-1 overflow-auto p-6 flex justify-center">
              <div className="shadow-md">
                <ProposalRenderer
                  proposal={buildSampleProposal(
                    previewId,
                    snapshot,
                    currency,
                    terms
                  )}
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
