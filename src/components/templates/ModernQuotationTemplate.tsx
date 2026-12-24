import type { Proposal } from "@/types/proposal";
import { formatMoney } from "@/lib/currency";
import { CompanyLogo, CompanySignature } from "./TemplateHelpers";

/**
 * Template 2: Modern Quotation
 * Clean, minimal SaaS-grade layout with Forest Green accents.
 */
export function ModernQuotationTemplate({ proposal }: { proposal: Proposal }) {
  const c = proposal.companySnapshot;

  return (
    <div className="a4-sheet p-10 bg-white text-[#17251F] flex flex-col justify-between">
      <div>
        {/* Top Accent Bar */}
        <div className="h-2 w-full bg-[#1D6B4C] rounded-full mb-8" />

        {/* Header */}
        <div className="flex justify-between items-start gap-6 pb-8 border-b border-[#E2E8E4]">
          <div className="flex items-start gap-4">
            <CompanyLogo
              logoUrl={c.logoUrl}
              companyName={c.companyName}
              className="h-14 w-auto object-contain"
            />
            <div>
              <h1 className="text-xl font-bold text-[#17251F]">
                {c.companyName}
              </h1>
              {c.tagline && (
                <p className="text-xs text-[#5C6F66] mt-0.5">{c.tagline}</p>
              )}
              <p className="text-xs text-[#5C6F66] mt-2 whitespace-pre-line">
                {c.address}
              </p>
              <p className="text-xs text-[#5C6F66] mt-1">
                {[c.phone, c.contactEmail, c.gstNumber ? `GST: ${c.gstNumber}` : ""]
                  .filter(Boolean)
                  .join(" • ")}
              </p>
            </div>
          </div>

          <div className="text-right shrink-0">
            <span className="text-xs font-bold uppercase tracking-widest text-[#1D6B4C]">
              Quotation
            </span>
            <p className="text-lg font-bold text-[#17251F] mt-1">
              #{proposal.referenceNumber}
            </p>
            <div className="text-xs text-[#5C6F66] mt-2 space-y-0.5">
              <p>Date: {proposal.proposalDate}</p>
              {proposal.validityDate && (
                <p>Valid Until: {proposal.validityDate}</p>
              )}
            </div>
          </div>
        </div>

        {/* Bill To */}
        <div className="py-6 grid grid-cols-2 gap-6">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#5C6F66] mb-1.5">
              Prepared For
            </p>
            <p className="font-semibold text-sm text-[#17251F]">
              {proposal.customerName}
            </p>
            {proposal.customerAddress && (
              <p className="text-xs text-[#5C6F66] mt-1 whitespace-pre-line">
                {proposal.customerAddress}
              </p>
            )}
            <p className="text-xs text-[#5C6F66] mt-1">
              {[proposal.customerPhone, proposal.customerEmail]
                .filter(Boolean)
                .join(" • ")}
            </p>
          </div>
          {proposal.title && (
            <div className="text-right">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#5C6F66] mb-1.5">
                Subject
              </p>
              <p className="font-semibold text-sm text-[#17251F]">
                {proposal.title}
              </p>
            </div>
          )}
        </div>

        {/* Itemized Pricing Table */}
        <table className="w-full border-collapse text-xs mt-2">
          <thead>
            <tr className="bg-[#F5F7F5] text-[#17251F] border-y border-[#E2E8E4]">
              <th className="py-3 px-3 text-left font-semibold">Item</th>
              <th className="py-3 px-3 text-center font-semibold">Qty</th>
              <th className="py-3 px-3 text-right font-semibold">Rate</th>
              <th className="py-3 px-3 text-right font-semibold">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E8E4]">
            {proposal.items.map((item) => (
              <tr key={item.itemId}>
                <td className="py-3 px-3">
                  <p className="font-semibold text-[#17251F]">
                    {item.name || item.description}
                  </p>
                  {item.name && item.description && (
                    <p className="text-[11px] text-[#5C6F66] mt-0.5">
                      {item.description}
                    </p>
                  )}
                </td>
                <td className="py-3 px-3 text-center">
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

        {/* Totals */}
        <div className="mt-6 flex justify-end">
          <div className="w-72 space-y-2 text-xs">
            <div className="flex justify-between text-[#5C6F66]">
              <span>Subtotal</span>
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
              <div className="flex justify-between text-[#5C6F66]">
                <span>Tax ({proposal.taxRate}%)</span>
                <span>{formatMoney(proposal.taxAmount, proposal.currency)}</span>
              </div>
            )}
            {proposal.additionalCharges + proposal.labourCharges > 0 && (
              <div className="flex justify-between text-[#5C6F66]">
                <span>Additional Charges</span>
                <span>
                  {formatMoney(
                    proposal.additionalCharges + proposal.labourCharges,
                    proposal.currency
                  )}
                </span>
              </div>
            )}
            <div className="flex justify-between pt-3 border-t-2 border-[#1D6B4C] text-base font-bold text-[#17251F]">
              <span>Grand Total</span>
              <span>{formatMoney(proposal.grandTotal, proposal.currency)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Payment Terms & Signature */}
      <div className="pt-8 mt-8 border-t border-[#E2E8E4] grid grid-cols-12 gap-6 items-end">
        <div className="col-span-8 space-y-3 text-xs text-[#5C6F66]">
          {proposal.paymentInfo && (
            <div>
              <p className="font-semibold text-[#17251F] mb-0.5">
                Payment Terms
              </p>
              <p className="whitespace-pre-line">{proposal.paymentInfo}</p>
            </div>
          )}
          {proposal.termsAndConditions && (
            <div>
              <p className="font-semibold text-[#17251F] mb-0.5">
                Terms &amp; Conditions
              </p>
              <p className="whitespace-pre-line text-[11px]">
                {proposal.termsAndConditions}
              </p>
            </div>
          )}
        </div>
        <div className="col-span-4 text-center text-xs">
          <CompanySignature
            signatureUrl={c.signatureUrl}
            companyName={c.companyName}
          />
          <div className="border-t border-[#E2E8E4] pt-1.5 font-semibold text-[#17251F]">
            Authorized Signatory
          </div>
        </div>
      </div>
    </div>
  );
}
