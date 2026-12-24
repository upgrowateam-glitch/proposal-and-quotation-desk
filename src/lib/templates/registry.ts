import type { TemplateId, TemplateMetadata } from "@/types/proposal";

export const TEMPLATE_REGISTRY: TemplateMetadata[] = [
  {
    id: "classic-order-form",
    name: "Classic Order Form",
    category: "Order Form",
    description:
      "Traditional bordered order form with prominent company header, Sq.Ft. area & rate columns, boxed terms, amount in words, and dual signature footer.",
    bestFor: "Interlocks, bricks, tiles, pavers, and local trade businesses",
    accentColor: "#1F2937",
    badge: "Reference Design",
  },
  {
    id: "modern-quotation",
    name: "Modern Quotation",
    category: "Minimal",
    description:
      "Clean, minimal layout with generous whitespace, Forest Green accents, itemized pricing, discount, tax, and payment terms.",
    bestFor: "Agencies, studios, consultants, and modern B2B teams",
    accentColor: "#1D6B4C",
    badge: "Popular",
  },
  {
    id: "service-proposal",
    name: "Service Proposal",
    category: "Services",
    description:
      "Dedicated layout highlighting service name, work details, service rate, labour charges, and additional charges.",
    bestFor: "Contractors, maintenance, installation, and field services",
    accentColor: "#0F766E",
  },
  {
    id: "business-proposal",
    name: "Business Proposal",
    category: "Corporate",
    description:
      "Formal executive proposal featuring proposal title, project narrative, structured scope of work, pricing summary, validity, and signatures.",
    bestFor: "Enterprise B2B deals, retainers, and consulting engagements",
    accentColor: "#1E3A5F",
  },
  {
    id: "construction-material",
    name: "Construction & Material Quotation",
    category: "Construction",
    description:
      "Structured engineering & supply table with material name, area, quantity, unit, rate/unit, labour, and additional site charges.",
    bestFor: "Construction firms, interlocks, bricks, tiles, and building suppliers",
    accentColor: "#B45309",
  },
  {
    id: "product-sales",
    name: "Product Sales Quotation",
    category: "Retail & Wholesale",
    description:
      "Commercial product quotation with product name, specification, quantity, unit price, per-item discount, and net total.",
    bestFor: "Wholesalers, distributors, hardware, and product vendors",
    accentColor: "#4338CA",
  },
  {
    id: "detailed-professional",
    name: "Detailed Professional Quotation",
    category: "Executive",
    description:
      "Comprehensive multi-section quotation with full company & customer blocks, itemized table, tax/discount breakdown, delivery/payment terms, notes, and signatures.",
    bestFor: "High-value formal tenders and multi-item commercial quotes",
    accentColor: "#17251F",
    badge: "Comprehensive",
  },
];

export function getTemplateMeta(id: TemplateId): TemplateMetadata {
  return (
    TEMPLATE_REGISTRY.find((t) => t.id === id) ?? TEMPLATE_REGISTRY[0]
  );
}
