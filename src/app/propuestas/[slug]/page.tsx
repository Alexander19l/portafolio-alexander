import type { Metadata } from "next";
import { notFound } from "next/navigation";
import dynamic from "next/dynamic";
import { Suspense } from "react";
import {
  PROSPECTS,
  getAdjacentProspects,
  getProspectBySlug,
} from "@/data/prospects";
import { ProposalFloatingBar } from "@/components/ProposalFloatingBar";

const PROPOSAL_COMPONENTS: Record<string, React.ComponentType> = {
  climedent: dynamic(() =>
    import("@/components/propuestas/ClimedentProposal").then(
      (m) => m.ClimedentProposal
    )
  ),
  "estudio-jibaja": dynamic(() =>
    import("@/components/propuestas/EstudioJibajaProposal").then(
      (m) => m.EstudioJibajaProposal
    )
  ),
  "estudio-polo": dynamic(() =>
    import("@/components/propuestas/EstudioPoloProposal").then(
      (m) => m.EstudioPoloProposal
    )
  ),
  "libbera-psicologia": dynamic(() =>
    import("@/components/propuestas/LibberaPsicologiaProposal").then(
      (m) => m.LibberaPsicologiaProposal
    )
  ),
  "imprenta-peruana": dynamic(() =>
    import("@/components/propuestas/ImprentaPeruanaProposal").then(
      (m) => m.ImprentaPeruanaProposal
    )
  ),
  "ophthalmo-pet": dynamic(() =>
    import("@/components/propuestas/OphthalmoPetProposal").then(
      (m) => m.OphthalmoPetProposal
    )
  ),
  "rst-automotriz": dynamic(() =>
    import("@/components/propuestas/RstAutomotrizProposal").then(
      (m) => m.RstAutomotrizProposal
    )
  ),
  "estudio-caillaux": dynamic(() =>
    import("@/components/propuestas/EstudioCaillauxProposal").then(
      (m) => m.EstudioCaillauxProposal
    )
  ),
  "gps-group": dynamic(() =>
    import("@/components/propuestas/GpsGroupProposal").then(
      (m) => m.GpsGroupProposal
    )
  ),
  "classic-lavanderia": dynamic(() =>
    import("@/components/propuestas/ClassicLavanderiaProposal").then(
      (m) => m.ClassicLavanderiaProposal
    )
  ),
};

export function generateStaticParams() {
  return PROSPECTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const prospect = getProspectBySlug(slug);
  if (!prospect) return { title: "Propuesta no encontrada" };
  return {
    title: `${prospect.name} (${prospect.district}) — Propuesta Web | Alexander`,
    description: prospect.summary,
  };
}

export default async function PropuestaDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const prospect = getProspectBySlug(slug);
  const ProposalComponent = PROPOSAL_COMPONENTS[slug];

  if (!prospect || !ProposalComponent) {
    notFound();
  }

  const { prev, next } = getAdjacentProspects(slug);

  return (
    <main className="min-h-screen w-full overflow-x-clip">
      <ProposalComponent />
      <Suspense fallback={null}>
        <ProposalFloatingBar prospect={prospect} prev={prev} next={next} />
      </Suspense>
    </main>
  );
}
