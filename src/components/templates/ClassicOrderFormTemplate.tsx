import type { Proposal } from "@/types/proposal";
import { formatMoney } from "@/lib/currency";
import {
  CompanyLogo,
  CompanySignature,
  numberToWords,
} from "./TemplateHelpers";

/**
 * Template 1: Classic Order Form
 * Digital adaptation of the Parappuram Interlocks & Bricks physical order form.
 */
export function ClassicOrderFormTemplate({ proposal }: { proposal: Proposal }) {
  const c = proposal.companySnapshot;
  const amountWords = numberToWords(proposal.grandTotal);

  return (
    <div className="a4-sheet p-7 text-[#111827] font-serif bg-white">
      <div className="border-2 border-[#1F2937] flex flex-col min-h-[1055px]">
        {/* Top Company Header */}
        <div className="p-4 border-b-2 border-[#1F2937] grid grid-cols-12 gap-3 items-start">
          <div className="col-span-3 flex flex-col items-center justify-center text-center">
            <CompanyLogo
              logoUrl={c.logoUrl}
              companyName={c.companyName}
              className="h-14 w-auto object-contain mb-1"
            />
            {c.tagline && (
              <p className="text-[10px] italic text-[#374151] leading-tight">
                {c.tagline}
              </p>
            )}
          </div>

          <div className="col-span-6 text-center">
            <h1 className="text-2xl font-bold tracking-tight text-[#111827] leading-tight">
              {c.companyName || "Your Company Name"}
            </h1>
            {c.businessCategory && (
              <div className="inline-block bg-[#1F2937] text-white px-4 py-0.5 text-xs font-sans font-bold tracking-widest uppercase mt-1 mb-1.5">
                {c.businessCategory}
              </div>
            )}
            {c.address && (
              <p className="text-[11px] font-sans text-[#1F2937] leading-snug whitespace-pre-line">
                {c.address}
              </p>
            )}
            <p className="text-[11px] font-sans text-[#1F2937] mt-0.5">
              {c.phone && <span>Mob: {c.phone} (Office)</span>}
              {c.contactEmail && (
                <span className="block">{c.contactEmail}</span>
              )}
            </p>
          </div>

          <div className="col-span-3 text-right font-sans text-[11px] text-[#1F2937] space-y-0.5">
            {c.whatsapp && <p>WA: {c.whatsapp}</p>}
            {c.gstNumber && <p>GST: {c.gstNumber}</p>}
            {c.website && <p className="break-all text-[10px]">{c.website}</p>}
          </div>
        </div>

        {/* ORDER FORM Badge + Ref & Date */}
        <div className="px-4 pt-2 pb-3 border-b-2 border-[#1F2937] font-sans">
          <div className="flex justify-center -mt-5 mb-2">
            <span className="bg-[#1F2937] text-white text-xs font-bold tracking-widest uppercase px-5 py-1 rounded-sm">
              ORDER FORM
            </span>
          </div>

          <div className="flex justify-between items-center text-sm mb-2.5">
            <div className="flex items-center gap-2">
              <span className="font-semibold">Ref :</span>
              <span className="font-bold text-red-700 text-base">
                {proposal.referenceNumber}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="font-semibold">Date :</span>
              <span className="border-b border-dotted border-[#4B5563] min-w-[120px] text-center font-medium">
                {proposal.proposalDate}
              </span>
            </div>
          </div>

          <div className="text-xs space-y-1.5">
            <div className="flex items-baseline gap-2">
              <span className="font-semibold shrink-0">
                Customer Name &amp; Address:
              </span>
              <span className="border-b border-dotted border-[#4B5563] flex-1 font-medium pb-0.5">
                {proposal.customerName}
                {proposal.customerPhone ? ` (${proposal.customerPhone})` : ""}
              </span>
            </div>
            <div className="border-b border-dotted border-[#4B5563] min-h-[18px] pb-0.5 text-[#1F2937]">
              {proposal.customerAddress}
            </div>
          </div>
        </div>

        {/* 4-Column Item Table */}
        <div className="flex-1 flex flex-col font-sans">
          <table className="w-full border-collapse text-xs">
            <thead>
              <tr className="border-b-2 border-[#1F2937] bg-[#F3F4F6]">
                <th className="py-2 px-3 text-left font-bold border-r border-[#1F2937] w-[52%]">
                  Description
                </th>
                <th className="py-2 px-2 text-center font-bold border-r border-[#1F2937] w-[15%]">
                  Area (Sq.Ft.)
                </th>
                <th className="py-2 px-2 text-center font-bold border-r border-[#1F2937] w-[16%]">
                  Rate Per Sq.Ft.
                </th>
                <th className="py-2 px-3 text-right font-bold w-[17%]">
                  Amount
                </th>
              </tr>
            </thead>
            <tbody>
              {proposal.items.map((item, idx) => (
                <tr
                  key={item.itemId}
                  className="border-b border-[#E5E7EB] align-top"
                >
                  <td className="py-2 px-3 border-r border-[#1F2937]">
                    <span className="font-semibold">
                      {idx + 1}. {item.name || item.description}
                    </span>
                    {item.name && item.description && (
                      <p className="text-[11px] text-[#4B5563] mt-0.5">
                        {item.description}
                      </p>
                    )}
                  </td>
                  <td className="py-2 px-2 text-center border-r border-[#1F2937]">
                    {item.areaSqFt > 0 ? item.areaSqFt : item.quantity}
                  </td>
                  <td className="py-2 px-2 text-center border-r border-[#1F2937]">
                    {item.rate > 0
                      ? formatMoney(item.rate, proposal.currency)
                      : "—"}
                  </td>
                  <td className="py-2 px-3 text-right font-medium">
                    {formatMoney(item.amount, proposal.currency)}
                  </td>
                </tr>
              ))}
              {proposal.labourCharges > 0 && (
                <tr className="border-b border-[#E5E7EB]">
                  <td className="py-2 px-3 border-r border-[#1F2937] font-medium">
                    Labour / Installation Charges
                  </td>
                  <td className="py-2 px-2 text-center border-r border-[#1F2937]">
                    —
                  </td>
                  <td className="py-2 px-2 text-center border-r border-[#1F2937]">
                    —
                  </td>
                  <td className="py-2 px-3 text-right font-medium">
                    {formatMoney(proposal.labourCharges, proposal.currency)}
                  </td>
                </tr>
              )}
              {proposal.additionalCharges > 0 && (
                <tr className="border-b border-[#E5E7EB]">
                  <td className="py-2 px-3 border-r border-[#1F2937] font-medium">
                    Additional Charges
                  </td>
                  <td className="py-2 px-2 text-center border-r border-[#1F2937]">
                    —
                  </td>
                  <td className="py-2 px-2 text-center border-r border-[#1F2937]">
                    —
                  </td>
                  <td className="py-2 px-3 text-right font-medium">
                    {formatMoney(proposal.additionalCharges, proposal.currency)}
                  </td>
                </tr>
              )}
              {proposal.discountAmount > 0 && (
                <tr className="border-b border-[#E5E7EB]">
                  <td className="py-2 px-3 border-r border-[#1F2937] font-medium text-emerald-700">
                    Discount
                  </td>
                  <td className="py-2 px-2 text-center border-r border-[#1F2937]">
                    —
                  </td>
                  <td className="py-2 px-2 text-center border-r border-[#1F2937]">
                    —
                  </td>
                  <td className="py-2 px-3 text-right font-medium text-emerald-700">
                    -{formatMoney(proposal.discountAmount, proposal.currency)}
                  </td>
                </tr>
              )}
              {proposal.taxAmount > 0 && (
                <tr className="border-b border-[#E5E7EB]">
                  <td className="py-2 px-3 border-r border-[#1F2937] font-medium">
                    Tax ({proposal.taxRate}%)
                  </td>
                  <td className="py-2 px-2 text-center border-r border-[#1F2937]">
                    —
                  </td>
                  <td className="py-2 px-2 text-center border-r border-[#1F2937]">
                    —
                  </td>
                  <td className="py-2 px-3 text-right font-medium">
                    {formatMoney(proposal.taxAmount, proposal.currency)}
                  </td>
                </tr>
              )}
            </tbody>
          </table>

          {/* Empty vertical column filler so rows stay compact while borders reach the footer */}
          <div className="flex-1 flex min-h-[120px]">
            <div className="w-[52%] border-r border-[#1F2937]" />
            <div className="w-[15%] border-r border-[#1F2937]" />
            <div className="w-[16%] border-r border-[#1F2937]" />
            <div className="w-[17%]" />
          </div>

          {/* Bottom Terms + Total + Rupees in words */}
          <div className="border-t-2 border-[#1F2937] grid grid-cols-12">
            <div className="col-span-6 p-3 border-r border-[#1F2937] text-[10px] leading-relaxed">
              <p className="font-bold text-center underline mb-1.5 text-[11px]">
                Terms &amp; Conditions
              </p>
              <p className="whitespace-pre-line text-[#1F2937]">
                {proposal.termsAndConditions || "Standard company terms apply."}
              </p>
            </div>

            <div className="col-span-6 flex flex-col justify-between">
              <div className="p-3 text-[11px] text-[#374151] min-h-[60px]">
                {proposal.notes && (
                  <p className="whitespace-pre-line">{proposal.notes}</p>
                )}
              </div>

              <div className="border-t-2 border-[#1F2937]">
                <div className="grid grid-cols-2 border-b border-[#1F2937]">
                  <div className="py-2 px-3 font-bold text-sm text-center border-r border-[#1F2937]">
                    Total
                  </div>
                  <div className="py-2 px-3 font-bold text-base text-right">
                    {formatMoney(proposal.grandTotal, proposal.currency)}
                  </div>
                </div>
                <div className="p-2 text-[11px]">
                  <span className="font-semibold">Amount in words: </span>
                  <span className="italic">{amountWords} only</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Dual Signature Footer */}
        <div className="border-t-2 border-[#1F2937] px-6 py-4 grid grid-cols-2 gap-8 font-sans text-xs">
          <div className="flex flex-col justify-end items-start">
            <div className="h-12" />
            <div className="border-t border-[#4B5563] pt-1 w-44 font-semibold">
              Sign. (Customer)
            </div>
          </div>
          <div className="flex flex-col justify-end items-end text-center">
            <div className="w-48">
              <CompanySignature
                signatureUrl={c.signatureUrl}
                companyName={c.companyName}
              />
              <div className="border-t border-[#4B5563] pt-1 font-semibold">
                Sign. (Company)
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
