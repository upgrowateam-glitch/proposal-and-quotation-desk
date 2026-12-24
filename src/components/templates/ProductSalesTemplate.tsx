import type { Proposal } from "@/types/proposal";
import { formatMoney } from "@/lib/currency";
import { CompanyLogo, CompanySignature } from "./TemplateHelpers";

/**
 * Template 6: Product Sales Quotation
 * Designed for product-based businesses, retail, and wholesale vendors.
 */
export function ProductSalesTemplate({ proposal }: { proposal: Proposal }) {
  const c = proposal.companySnapshot;

  return (
    <div className="a4-sheet p-9 bg-white text-[#17251F] flex flex-col justify-between">
      <div>
        {/* Indigo Product Header */}
        <div className="flex justify-between items-center pb-6 border-b border-[#E2E8E4] mb-6">
          <div className="flex items-center gap-4">
            <CompanyLogo
              logoUrl={c.logoUrl}
              companyName={c.companyName}
              className="h-14 w-auto object-contain"
            />
            <div>
              <h1 className="text-xl font-bold text-[#17251F]">
                {c.companyName}
              </h1>
              <p className="text-xs text-[#4338CA] font-medium">
                {c.businessCategory || "Product Sales & Supply"}
              </p>
              <p className="text-[11px] text-[#5C6F66] mt-0.5">
                {[c.address, c.phone, c.contactEmail].filter(Boolean).join(" • ")}
              </p>
            </div>
          </div>

          <div className="text-right">
            <span className="inline-block px-3 py-1 rounded-full bg-[#4338CA]/10 text-[#4338CA] font-bold text-xs">
              SALES QUOTATION
            </span>
            <p className="text-base font-bold mt-1.5">
              #{proposal.referenceNumber}
            </p>
            <p className="text-xs text-[#5C6F66]">Date: {proposal.proposalDate}</p>
          </div>
        </div>

        {/* Customer Info */}
        <div className="flex justify-between items-start bg-[#EEF2FF]/60 border border-[#C7D2FE] rounded-xl p-4 mb-6 text-xs">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#4338CA] mb-1">
              Customer
            </p>
            <p className="font-bold text-sm">{proposal.customerName}</p>
            <p className="text-[#5C6F66] whitespace-pre-line">
              {proposal.customerAddress}
            </p>
            <p className="text-[#5C6F66] mt-0.5">
              {[proposal.customerPhone, proposal.customerEmail]
                .filter(Boolean)
                .join(" • ")}
            </p>
          </div>
          <div className="text-right">
            {proposal.validityDate && (
              <p className="text-[#5C6F66]">
                Quote Valid Until:{" "}
                <span className="font-semibold text-[#17251F]">
                  {proposal.validityDate}
                </span>
              </p>
            )}
            {c.gstNumber && (
              <p className="text-[#5C6F66] mt-1">GSTIN: {c.gstNumber}</p>
            )}
          </div>
        </div>

        {/* Product Table */}
        <table className="w-full border-collapse text-xs">
          <thead>
            <tr className="bg-[#4338CA] text-white">
              <th className="py-2.5 px-3 text-left font-semibold rounded-tl-lg">
                Product Name &amp; Description
              </th>
              <th className="py-2.5 px-2 text-center font-semibold">Qty</th>
              <th className="py-2.5 px-3 text-right font-semibold">
                Unit Price
              </th>
              <th className="py-2.5 px-3 text-right font-semibold">
                Discount
              </th>
              <th className="py-2.5 px-3 text-right font-semibold rounded-tr-lg">
                Amount
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E8E4] border-x border-b border-[#E2E8E4]">
            {proposal.items.map((item) => (
              <tr key={item.itemId}>
                <td className="py-3 px-3">
                  <p className="font-semibold text-[#17251F]">
                    {item.name || "Product"}
                  </p>
                  {item.description && (
                    <p className="text-[11px] text-[#5C6F66] mt-0.5">
                      {item.description}
                    </p>
                  )}
                </td>
                <td className="py-3 px-2 text-center">
                  {item.quantity} {item.unit}
                </td>
                <td className="py-3 px-3 text-right">
                  {formatMoney(item.rate, proposal.currency)}
                </td>
                <td className="py-3 px-3 text-right text-emerald-700">
                  {item.discount > 0
                    ? `-${formatMoney(item.discount, proposal.currency)}`
                    : "—"}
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
                <span>Order Discount</span>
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
                <span>Shipping / Handling</span>
                <span>
                  {formatMoney(
                    proposal.additionalCharges + proposal.labourCharges,
                    proposal.currency
                  )}
                </span>
              </div>
            )}
            <div className="flex justify-between pt-2.5 border-t-2 border-[#4338CA] text-base font-bold text-[#4338CA]">
              <span>Total</span>
              <span>{formatMoney(proposal.grandTotal, proposal.currency)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="pt-6 mt-6 border-t border-[#E2E8E4] grid grid-cols-12 gap-6 items-end text-xs">
        <div className="col-span-8 space-y-2">
          {proposal.deliveryInfo && (
            <p className="text-[11px] text-[#5C6F66]">
              <span className="font-semibold text-[#17251F]">Delivery: </span>
              {proposal.deliveryInfo}
            </p>
          )}
          {proposal.termsAndConditions && (
            <p className="text-[11px] text-[#5C6F66] whitespace-pre-line">
              {proposal.termsAndConditions}
            </p>
          )}
        </div>
        <div className="col-span-4 text-center">
          <CompanySignature
            signatureUrl={c.signatureUrl}
            companyName={c.companyName}
          />
          <div className="border-t border-[#CBD5E1] pt-1 font-semibold">
            Authorized Signatory
          </div>
        </div>
      </div>
    </div>
  );
}
