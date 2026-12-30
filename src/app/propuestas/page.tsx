import type { Metadata } from "next";
import { ProposalsDirectoryClient } from "@/components/portfolio/ProposalsDirectoryClient";

export const metadata: Metadata = {
  title: "Propuestas Web para Empresas de Lima — Alexander",
  description:
    "10 propuestas funcionales a medida creadas para empresas reales en distintos distritos de Lima, con diagnóstico técnico y contacto verificado.",
};

export default function PropuestasPage() {
  return <ProposalsDirectoryClient />;
}
