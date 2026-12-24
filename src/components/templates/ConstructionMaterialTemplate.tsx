import type { Proposal } from "@/types/proposal";
import { formatMoney } from "@/lib/currency";
import { CompanyLogo, CompanySignature } from "./TemplateHelpers";

/**
 * Template 5: Construction & Material Quotation
 * Built for construction companies, interlock businesses, tile/brick/material suppliers.
 */
export function ConstructionMaterialTemplate({
  proposal,
}: {
  proposal: Proposal;
}) {
  const c = proposal.companySnapshot;

  return (
    <div className="a4-sheet p-8 bg-white text-[#17251F] flex flex-col justify-between">
      <div>
        {/* Industrial Amber Header */}
        <div className="border-l-8 border-[#B45309] pl-5 py-2 flex justify-between items-start mb-6">
          <div className="flex items-center gap-3.5">
            <CompanyLogo
              logoUrl={c.logoUrl}
              companyName={c.companyName}
              className="h-14 w-auto object-contain"
            />
            <div>
              <h1 className="text-2xl font-extrabold tracking-tight text-[#17251F]">
                {c.companyName}
              </h1>
              <p className="text-xs font-semibold text-[#B45309] uppercase tracking-wider">
                {c.businessCategory || "Construction & Building Materials"}
              </p>
              <p className="text-[11px] text-[#5C6F66] mt-1">{c.address}</p>
              <p className="text-[11px] text-[#5C6F66]">
                {[c.phone, c.whatsapp ? `WA: ${c.whatsapp}` : "", c.gstNumber ? `GST: ${c.gstNumber}` : ""]
                  .filter(Boolean)
                  .join(" • ")}
              </p>
            </div>
          </div>

          <div className="text-right text-xs bg-[#FFFBEB] border border-[#FDE68A] rounded-xl px-4 py-3">
            <p className="font-bold text-[#B45309] uppercase tracking-wider text-[10px]">
              Material Quotation
            </p>
            <p className="text-base font-bold text-[#17251F] mt-0.5">
              {proposal.referenceNumber}
            </p>
            <p className="text-[#5C6F66] mt-1">Date: {proposal.proposalDate}</p>
            {proposal.validityDate && (
              <p className="text-[#5C6F66]">Valid: {proposal.validityDate}</p>
            )}
          </div>
        </div>

        {/* Site / Customer Box */}
        <div className="grid grid-cols-2 gap-4 mb-6 text-xs">
          <div className="border border-[#E2E8E4] rounded-xl p-4">
            <p className="font-bold text-[#B45309] uppercase text-[10px] tracking-wider mb-1">
              Customer / Site Details
            </p>
            <p className="font-bold text-sm">{proposal.customerName}</p>
            <p className="text-[#5C6F66] whitespace-pre-line mt-0.5">
              {proposal.customerAddress}
            </p>
            <p className="text-[#5C6F66] mt-1">
              {[proposal.customerPhone, proposal.customerEmail]
                .filter(Boolean)
                .join(" • ")}
            </p>
          </div>
          <div className="border border-[#E2E8E4] rounded-xl p-4">
            <p className="font-bold text-[#B45309] uppercase text-[10px] tracking-wider mb-1">
              Delivery &amp; Site Info
            </p>
            <p className="font-semibold">{proposal.title || "Material Supply & Work"}</p>
            {proposal.deliveryInfo && (
              <p className="text-[#5C6F66] mt-1 whitespace-pre-line">
                {proposal.deliveryInfo}
              </p>
            )}
            {proposal.paymentInfo && (
              <p className="text-[#5C6F66] mt-1">
                Payment: {proposal.paymentInfo}
              </p>
            )}
          </div>
        </div>

        {/* Construction Materials Table */}
        <table className="w-full border-collapse text-xs border border-[#D1D5DB]">
          <thead>
            <tr className="bg-[#1F2937] text-white">
              <th className="py-2.5 px-2.5 text-left font-semibold">#</th>
              <th className="py-2.5 px-2.5 text-left font-semibold">
                Material Name
              </th>
              <th className="py-2.5 px-2 text-center font-semibold">
                Area (Sq.Ft)
              </th>
              <th className="py-2.5 px-2 text-center font-semibold">Qty</th>
              <th className="py-2.5 px-2 text-center font-semibold">Unit</th>
              <th className="py-2.5 px-2.5 text-right font-semibold">
                Rate / Unit
              </th>
              <th className="py-2.5 px-2.5 text-right font-semibold">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E5E7EB]">
            {proposal.items.map((item, i) => (
              <tr key={item.itemId} className="align-top">
                <td className="py-2.5 px-2.5 text-[#5C6F66]">{i + 1}</td>
                <td className="py-2.5 px-2.5">
                  <p className="font-semibold text-[#17251F]">
                    {item.name || item.description}
                  </p>
                  {item.name && item.description && (
                    <p className="text-[11px] text-[#5C6F66]">
                      {item.description}
                    </p>
                  )}
                </td>
                <td className="py-2.5 px-2 text-center">
                  {item.areaSqFt > 0 ? item.areaSqFt : "—"}
                </td>
                <td className="py-2.5 px-2 text-center">{item.quantity}</td>
                <td className="py-2.5 px-2 text-center">{item.unit}</td>
                <td className="py-2.5 px-2.5 text-right">
                  {formatMoney(item.rate, proposal.currency)}
                </td>
                <td className="py-2.5 px-2.5 text-right font-semibold">
                  {formatMoney(item.amount, proposal.currency)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Summary */}
        <div className="mt-5 flex justify-end">
          <div className="w-80 border border-[#E2E8E4] rounded-xl p-4 space-y-1.5 text-xs bg-[#F9FAFB]">
            <div className="flex justify-between">
              <span className="text-[#5C6F66]">Material Subtotal</span>
              <span>{formatMoney(proposal.subtotal, proposal.currency)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#5C6F66]">Labour Charges</span>
              <span>
                {formatMoney(proposal.labourCharges, proposal.currency)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#5C6F66]">Additional Charges</span>
              <span>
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
            <div className="flex justify-between pt-2 border-t border-[#D1D5DB] text-base font-bold text-[#B45309]">
              <span>Grand Total</span>
              <span>{formatMoney(proposal.grandTotal, proposal.currency)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="pt-6 mt-6 border-t border-[#E2E8E4] grid grid-cols-12 gap-6 items-end text-xs">
        <div className="col-span-8">
          <p className="font-bold mb-1">Terms &amp; Site Conditions</p>
          <p className="text-[11px] text-[#5C6F66] whitespace-pre-line">
            {proposal.termsAndConditions}
          </p>
        </div>
        <div className="col-span-4 text-center">
          <CompanySignature
            signatureUrl={c.signatureUrl}
            companyName={c.companyName}
          />
          <div className="border-t border-[#9CA3AF] pt-1 font-semibold">
            Authorized Signatory
          </div>
        </div>
      </div>
    </div>
  );
}
