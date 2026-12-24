import type { Proposal } from "@/types/proposal";
import { formatMoney } from "@/lib/currency";
import { CompanyLogo, CompanySignature } from "./TemplateHelpers";

/**
 * Template 4: Business Proposal
 * Formal executive proposal with title, narrative description, scope of work, and signatures.
 */
export function BusinessProposalTemplate({ proposal }: { proposal: Proposal }) {
  const c = proposal.companySnapshot;

  return (
    <div className="a4-sheet p-10 bg-white text-[#17251F] flex flex-col justify-between">
      <div>
        {/* Executive Header */}
        <div className="flex justify-between items-start border-b-4 border-[#1E3A5F] pb-5 mb-6">
          <div className="flex items-center gap-4">
            <CompanyLogo
              logoUrl={c.logoUrl}
              companyName={c.companyName}
              className="h-14 w-auto object-contain"
            />
            <div>
              <h1 className="text-xl font-bold text-[#1E3A5F]">
                {c.companyName}
              </h1>
              <p className="text-xs text-[#5C6F66]">{c.address}</p>
              <p className="text-xs text-[#5C6F66]">
                {[c.phone, c.contactEmail, c.website].filter(Boolean).join(" • ")}
              </p>
            </div>
          </div>
          <div className="text-right text-xs">
            <span className="px-3 py-1 rounded bg-[#1E3A5F] text-white font-bold uppercase tracking-wider text-[10px]">
              Business Proposal
            </span>
            <p className="font-bold text-sm mt-2">
              Ref: {proposal.referenceNumber}
            </p>
            <p className="text-[#5C6F66]">Date: {proposal.proposalDate}</p>
            {proposal.validityDate && (
              <p className="text-[#5C6F66]">
                Valid Until: {proposal.validityDate}
              </p>
            )}
          </div>
        </div>

        {/* Proposal Title & Client */}
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-[#17251F] mb-2">
            {proposal.title || "Project & Commercial Proposal"}
          </h2>
          <p className="text-xs text-[#5C6F66]">
            Prepared for:{" "}
            <span className="font-semibold text-[#17251F]">
              {proposal.customerName}
            </span>
            {proposal.customerAddress ? ` — ${proposal.customerAddress}` : ""}
          </p>
        </div>

        {/* Proposal Description & Scope of Work */}
        {proposal.proposalDescription && (
          <div className="mb-5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#1E3A5F] mb-1.5">
              Executive Summary
            </h3>
            <p className="text-xs text-[#374151] leading-relaxed whitespace-pre-line">
              {proposal.proposalDescription}
            </p>
          </div>
        )}

        {proposal.scopeOfWork && (
          <div className="mb-6 bg-[#F8FAFC] border border-[#E2E8E4] rounded-xl p-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#1E3A5F] mb-1.5">
              Scope of Work
            </h3>
            <p className="text-xs text-[#374151] leading-relaxed whitespace-pre-line">
              {proposal.scopeOfWork}
            </p>
          </div>
        )}

        {/* Pricing Breakdown */}
        <h3 className="text-xs font-bold uppercase tracking-wider text-[#1E3A5F] mb-2">
          Commercial Pricing Breakdown
        </h3>
        <table className="w-full border-collapse text-xs border border-[#E2E8E4]">
          <thead>
            <tr className="bg-[#1E3A5F] text-white">
              <th className="py-2.5 px-3 text-left font-semibold">Deliverable</th>
              <th className="py-2.5 px-3 text-center font-semibold">Qty</th>
              <th className="py-2.5 px-3 text-right font-semibold">Rate</th>
              <th className="py-2.5 px-3 text-right font-semibold">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E8E4]">
            {proposal.items.map((item) => (
              <tr key={item.itemId}>
                <td className="py-2.5 px-3">
                  <p className="font-semibold">{item.name || item.description}</p>
                  {item.name && item.description && (
                    <p className="text-[11px] text-[#5C6F66]">
                      {item.description}
                    </p>
                  )}
                </td>
                <td className="py-2.5 px-3 text-center">
                  {item.quantity} {item.unit}
                </td>
                <td className="py-2.5 px-3 text-right">
                  {formatMoney(item.rate, proposal.currency)}
                </td>
                <td className="py-2.5 px-3 text-right font-semibold">
                  {formatMoney(item.amount, proposal.currency)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="mt-4 flex justify-end">
          <div className="w-72 space-y-1.5 text-xs">
            <div className="flex justify-between">
              <span className="text-[#5C6F66]">Subtotal</span>
              <span>{formatMoney(proposal.subtotal, proposal.currency)}</span>
            </div>
            {proposal.discountAmount > 0 && (
              <div className="flex justify-between text-emerald-700">
                <span>Discount</span>
                <span>
                  -{formatMoney(proposal.discountAmount, proposal.currency)}
                </span>
              </div>
            )}
            {proposal.taxAmount > 0 && (
              <div className="flex justify-between">
                <span className="text-[#5C6F66]">Tax ({proposal.taxRate}%)</span>
                <span>{formatMoney(proposal.taxAmount, proposal.currency)}</span>
              </div>
            )}
            {proposal.additionalCharges + proposal.labourCharges > 0 && (
              <div className="flex justify-between">
                <span className="text-[#5C6F66]">Additional Charges</span>
                <span>
                  {formatMoney(
                    proposal.additionalCharges + proposal.labourCharges,
                    proposal.currency
                  )}
                </span>
              </div>
            )}
            <div className="flex justify-between pt-2 border-t-2 border-[#1E3A5F] text-base font-bold text-[#1E3A5F]">
              <span>Total Investment</span>
              <span>{formatMoney(proposal.grandTotal, proposal.currency)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Terms & Dual Signatures */}
      <div className="pt-6 mt-6 border-t border-[#E2E8E4] space-y-6 text-xs">
        {proposal.termsAndConditions && (
          <div>
            <p className="font-bold text-[#1E3A5F] mb-1">
              Terms &amp; Acceptance
            </p>
            <p className="text-[11px] text-[#5C6F66] whitespace-pre-line">
              {proposal.termsAndConditions}
            </p>
          </div>
        )}
        <div className="grid grid-cols-2 gap-10 pt-2">
          <div>
            <div className="h-12" />
            <div className="border-t border-[#94A3B8] pt-1 font-semibold">
              Client Acceptance ({proposal.customerName})
            </div>
          </div>
          <div className="text-center">
            <CompanySignature
              signatureUrl={c.signatureUrl}
              companyName={c.companyName}
            />
            <div className="border-t border-[#94A3B8] pt-1 font-semibold">
              For {c.companyName}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
