import type { Proposal, TemplateId } from "@/types/proposal";
import { ClassicOrderFormTemplate } from "./ClassicOrderFormTemplate";
import { ModernQuotationTemplate } from "./ModernQuotationTemplate";
import { ServiceProposalTemplate } from "./ServiceProposalTemplate";
import { BusinessProposalTemplate } from "./BusinessProposalTemplate";
import { ConstructionMaterialTemplate } from "./ConstructionMaterialTemplate";
import { ProductSalesTemplate } from "./ProductSalesTemplate";
import { DetailedProfessionalTemplate } from "./DetailedProfessionalTemplate";

const TEMPLATE_COMPONENT_MAP: Record<
  TemplateId,
  React.ComponentType<{ proposal: Proposal }>
> = {
  "classic-order-form": ClassicOrderFormTemplate,
  "modern-quotation": ModernQuotationTemplate,
  "service-proposal": ServiceProposalTemplate,
  "business-proposal": BusinessProposalTemplate,
  "construction-material": ConstructionMaterialTemplate,
  "product-sales": ProductSalesTemplate,
  "detailed-professional": DetailedProfessionalTemplate,
};

export function ProposalRenderer({ proposal }: { proposal: Proposal }) {
  const Component =
    TEMPLATE_COMPONENT_MAP[proposal.templateId] ?? ClassicOrderFormTemplate;
  return <Component proposal={proposal} />;
}
