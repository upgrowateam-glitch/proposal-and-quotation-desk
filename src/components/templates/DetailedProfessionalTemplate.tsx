import type { Proposal } from "@/types/proposal";
import { formatMoney } from "@/lib/currency";
import { CompanyLogo, CompanySignature } from "./TemplateHelpers";

/**
 * Template 7: Detailed Professional Quotation
 * Multi-section executive quotation with complete breakdown, notes, payment, validity, and signatures.
 */
export function DetailedProfessionalTemplate({
  proposal,
}: {
  proposal: Proposal;
}) {
  const c = proposal.companySnapshot;

  return (
    <div className="a4-sheet p-9 bg-white text-[#17251F] flex flex-col justify-between">
      <div>
        {/* Dark Charcoal Executive Banner */}
        <div className="bg-[#17251F] text-white rounded-2xl p-6 flex justify-between items-start mb-6">
          <div className="flex items-start gap-4">
            {c.logoUrl && (
              <div className="bg-white rounded-xl p-1.5">
                <CompanyLogo
                  logoUrl={c.logoUrl}
                  companyName={c.companyName}
                  className="h-12 w-auto object-contain"
                />
              </div>
            )}
            <div>
              <h1 className="text-xl font-bold">{c.companyName}</h1>
              {c.tagline && (
                <p className="text-xs text-[#D9F06B] mt-0.5">{c.tagline}</p>
              )}
              <p className="text-[11px] text-gray-300 mt-1.5 whitespace-pre-line">
                {c.address}
              </p>
              <p className="text-[11px] text-gray-300 mt-0.5">
                {[c.phone, c.contactEmail, c.website].filter(Boolean).join(" • ")}
              </p>
            </div>
          </div>

          <div className="text-right text-xs">
            <span className="px-3 py-1 rounded-full bg-[#D9F06B] text-[#17251F] font-bold uppercase tracking-wider text-[10px]">
              Official Quotation
            </span>
            <p className="text-lg font-bold mt-2">
              {proposal.referenceNumber}
            </p>
            <p className="text-gray-300 mt-1">Issued: {proposal.proposalDate}</p>
            {proposal.validityDate && (
              <p className="text-gray-300">
                Valid Until: {proposal.validityDate}
              </p>
            )}
          </div>
        </div>

        {/* Customer & Quotation Metadata */}
        <div className="grid grid-cols-12 gap-4 mb-6 text-xs">
          <div className="col-span-7 border border-[#E2E8E4] rounded-xl p-4">
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#1D6B4C] mb-1">
              Customer Details
            </p>
            <p className="font-bold text-sm">{proposal.customerName}</p>
            <p className="text-[#5C6F66] whitespace-pre-line mt-0.5">
              {proposal.customerAddress}
            </p>
            <p className="text-[#5C6F66] mt-1">
              {[
                proposal.customerPhone ? `Ph: ${proposal.customerPhone}` : "",
                proposal.customerWhatsapp
                  ? `WA: ${proposal.customerWhatsapp}`
                  : "",
                proposal.customerEmail,
              ]
                .filter(Boolean)
                .join(" • ")}
            </p>
          </div>
          <div className="col-span-5 border border-[#E2E8E4] rounded-xl p-4 bg-[#F5F7F5]">
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#1D6B4C] mb-1">
              Quotation Summary
            </p>
            <p className="font-semibold text-sm">
              {proposal.title || "Detailed Commercial Quotation"}
            </p>
            {c.gstNumber && (
              <p className="text-[#5C6F66] mt-1">Supplier GST: {c.gstNumber}</p>
            )}
            <p className="text-[#5C6F66] mt-0.5">
              Currency: {proposal.currency}
            </p>
          </div>
        </div>

        {/* Detailed Items Table */}
        <table className="w-full border-collapse text-xs border border-[#E2E8E4]">
          <thead>
            <tr className="bg-[#1D6B4C] text-white">
              <th className="py-2.5 px-2.5 text-left font-semibold">#</th>
              <th className="py-2.5 px-3 text-left font-semibold">
                Item &amp; Specification
              </th>
              <th className="py-2.5 px-2 text-center font-semibold">Qty</th>
              <th className="py-2.5 px-2.5 text-right font-semibold">Rate</th>
              <th className="py-2.5 px-2.5 text-right font-semibold">
                Discount
              </th>
              <th className="py-2.5 px-3 text-right font-semibold">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E8E4]">
            {proposal.items.map((item, idx) => (
              <tr key={item.itemId} className="align-top">
                <td className="py-2.5 px-2.5 text-[#5C6F66]">{idx + 1}</td>
                <td className="py-2.5 px-3">
                  <p className="font-semibold text-[#17251F]">
                    {item.name || item.description}
                  </p>
                  {item.name && item.description && (
                    <p className="text-[11px] text-[#5C6F66] mt-0.5">
                      {item.description}
                    </p>
                  )}
                </td>
                <td className="py-2.5 px-2 text-center">
                  {item.quantity} {item.unit}
                </td>
                <td className="py-2.5 px-2.5 text-right">
                  {formatMoney(item.rate, proposal.currency)}
                </td>
                <td className="py-2.5 px-2.5 text-right text-emerald-700">
                  {item.discount > 0
                    ? `-${formatMoney(item.discount, proposal.currency)}`
                    : "—"}
                </td>
                <td className="py-2.5 px-3 text-right font-semibold">
                  {formatMoney(item.amount, proposal.currency)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Notes + Pricing Breakdown */}
        <div className="mt-6 grid grid-cols-12 gap-6">
          <div className="col-span-7 space-y-3 text-xs">
            {proposal.notes && (
              <div className="bg-[#F5F7F5] border border-[#E2E8E4] rounded-xl p-3.5">
                <p className="font-bold text-[#17251F] mb-1">Notes</p>
                <p className="text-[11px] text-[#5C6F66] whitespace-pre-line">
                  {proposal.notes}
                </p>
              </div>
            )}
            {proposal.paymentInfo && (
              <div className="border border-[#E2E8E4] rounded-xl p-3.5">
                <p className="font-bold text-[#17251F] mb-1">Payment Terms</p>
                <p className="text-[11px] text-[#5C6F66] whitespace-pre-line">
                  {proposal.paymentInfo}
                </p>
              </div>
            )}
          </div>

          <div className="col-span-5 border border-[#E2E8E4] rounded-xl p-4 space-y-2 text-xs h-fit">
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
            {proposal.labourCharges > 0 && (
              <div className="flex justify-between">
                <span className="text-[#5C6F66]">Labour Charges</span>
                <span>
                  {formatMoney(proposal.labourCharges, proposal.currency)}
                </span>
              </div>
            )}
            {proposal.additionalCharges > 0 && (
              <div className="flex justify-between">
                <span className="text-[#5C6F66]">Additional Charges</span>
                <span>
                  {formatMoney(proposal.additionalCharges, proposal.currency)}
                </span>
              </div>
            )}
            <div className="flex justify-between pt-2.5 border-t-2 border-[#1D6B4C] text-base font-bold text-[#17251F]">
              <span>Grand Total</span>
              <span>{formatMoney(proposal.grandTotal, proposal.currency)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Terms & Dual Signatures */}
      <div className="pt-6 mt-6 border-t border-[#E2E8E4] space-y-5 text-xs">
        {proposal.termsAndConditions && (
          <div>
            <p className="font-bold text-[#17251F] mb-1">
              Terms &amp; Conditions
            </p>
            <p className="text-[11px] text-[#5C6F66] whitespace-pre-line">
              {proposal.termsAndConditions}
            </p>
          </div>
        )}
        <div className="grid grid-cols-2 gap-10">
          <div>
            <div className="h-12" />
            <div className="border-t border-[#94A3B8] pt-1 font-semibold">
              Customer Signature
            </div>
          </div>
          <div className="text-center">
            <CompanySignature
              signatureUrl={c.signatureUrl}
              companyName={c.companyName}
            />
            <div className="border-t border-[#94A3B8] pt-1 font-semibold">
              Authorized Signatory ({c.companyName})
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
