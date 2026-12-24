import type { Proposal } from "@/types/proposal";
import { formatMoney } from "@/lib/currency";
import { CompanyLogo, CompanySignature } from "./TemplateHelpers";

/**
 * Template 3: Service Proposal
 * Designed for service-based businesses with work details, labour, and additional charges.
 */
export function ServiceProposalTemplate({ proposal }: { proposal: Proposal }) {
  const c = proposal.companySnapshot;

  return (
    <div className="a4-sheet p-9 bg-white text-[#17251F] flex flex-col justify-between">
      <div>
        {/* Teal Service Header */}
        <div className="bg-[#0F766E] text-white rounded-xl p-6 flex justify-between items-center mb-6">
          <div className="flex items-center gap-4">
            {c.logoUrl && (
              <div className="bg-white rounded-lg p-1.5">
                <CompanyLogo
                  logoUrl={c.logoUrl}
                  companyName={c.companyName}
                  className="h-12 w-auto object-contain"
                />
              </div>
            )}
            <div>
              <h1 className="text-xl font-bold">{c.companyName}</h1>
              <p className="text-xs text-teal-100">
                {c.businessCategory || "Professional Services"}
              </p>
              <p className="text-[11px] text-teal-50 mt-1">
                {[c.phone, c.contactEmail].filter(Boolean).join(" | ")}
              </p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-xs uppercase tracking-widest text-teal-200 font-semibold">
              Service Proposal
            </p>
            <p className="text-lg font-bold mt-0.5">
              #{proposal.referenceNumber}
            </p>
            <p className="text-xs text-teal-100 mt-1">{proposal.proposalDate}</p>
          </div>
        </div>

        {/* Client & Proposal Overview */}
        <div className="grid grid-cols-2 gap-4 mb-6 bg-[#F5F7F5] rounded-xl p-4 border border-[#E2E8E4] text-xs">
          <div>
            <p className="text-[11px] font-bold uppercase text-[#0F766E] mb-1">
              Client Details
            </p>
            <p className="font-bold text-sm">{proposal.customerName}</p>
            <p className="text-[#5C6F66] whitespace-pre-line mt-0.5">
              {proposal.customerAddress}
            </p>
            <p className="text-[#5C6F66] mt-0.5">
              {[proposal.customerPhone, proposal.customerEmail]
                .filter(Boolean)
                .join(" • ")}
            </p>
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase text-[#0F766E] mb-1">
              Service Summary
            </p>
            <p className="font-semibold text-sm">
              {proposal.title || "Service Engagement"}
            </p>
            {proposal.validityDate && (
              <p className="text-[#5C6F66] mt-1">
                Valid Until: {proposal.validityDate}
              </p>
            )}
            {proposal.deliveryInfo && (
              <p className="text-[#5C6F66] mt-0.5">
                Schedule: {proposal.deliveryInfo}
              </p>
            )}
          </div>
        </div>

        {/* Services Table */}
        <table className="w-full border-collapse text-xs">
          <thead>
            <tr className="bg-[#0F766E]/10 text-[#0F766E] border-y border-[#0F766E]/30">
              <th className="py-2.5 px-3 text-left font-bold">
                Service Name &amp; Description
              </th>
              <th className="py-2.5 px-3 text-left font-bold">Work Details</th>
              <th className="py-2.5 px-2 text-center font-bold">Qty</th>
              <th className="py-2.5 px-3 text-right font-bold">Service Rate</th>
              <th className="py-2.5 px-3 text-right font-bold">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E8E4]">
            {proposal.items.map((item) => (
              <tr key={item.itemId} className="align-top">
                <td className="py-3 px-3">
                  <p className="font-bold text-[#17251F]">
                    {item.name || "Service Item"}
                  </p>
                  {item.description && (
                    <p className="text-[11px] text-[#5C6F66] mt-0.5">
                      {item.description}
                    </p>
                  )}
                </td>
                <td className="py-3 px-3 text-[#5C6F66]">
                  {item.workDetails || "Standard execution"}
                </td>
                <td className="py-3 px-2 text-center">
                  {item.quantity} {item.unit}
                </td>
                <td className="py-3 px-3 text-right">
                  {formatMoney(item.rate, proposal.currency)}
                </td>
                <td className="py-3 px-3 text-right font-semibold">
                  {formatMoney(item.amount, proposal.currency)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Charges Breakdown */}
        <div className="mt-6 flex justify-end">
          <div className="w-80 bg-[#F5F7F5] border border-[#E2E8E4] rounded-xl p-4 space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-[#5C6F66]">Service Subtotal</span>
              <span className="font-medium">
                {formatMoney(proposal.subtotal, proposal.currency)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#5C6F66]">Labour Charges</span>
              <span className="font-medium">
                {formatMoney(proposal.labourCharges, proposal.currency)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#5C6F66]">Additional Charges</span>
              <span className="font-medium">
                {formatMoney(proposal.additionalCharges, proposal.currency)}
              </span>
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
            <div className="flex justify-between pt-2.5 border-t border-[#CBD5E1] text-base font-bold text-[#0F766E]">
              <span>Total</span>
              <span>{formatMoney(proposal.grandTotal, proposal.currency)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Terms & Signatures */}
      <div className="pt-6 mt-6 border-t border-[#E2E8E4] grid grid-cols-12 gap-6 items-end text-xs">
        <div className="col-span-8">
          <p className="font-bold text-[#17251F] mb-1">Terms &amp; Conditions</p>
          <p className="text-[11px] text-[#5C6F66] whitespace-pre-line">
            {proposal.termsAndConditions}
          </p>
        </div>
        <div className="col-span-4 text-center">
          <CompanySignature
            signatureUrl={c.signatureUrl}
            companyName={c.companyName}
          />
          <div className="border-t border-[#94A3B8] pt-1 font-semibold">
            Authorized Signature
          </div>
        </div>
      </div>
    </div>
  );
}
