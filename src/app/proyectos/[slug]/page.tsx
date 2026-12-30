import { Suspense, type ComponentType } from "react";
import { notFound } from "next/navigation";
import dynamic from "next/dynamic";
import type { Metadata } from "next";
import { PROJECTS, getAdjacentProjects, getProjectBySlug } from "@/data/projects";
import { ShowcaseFloatingBar } from "@/components/ShowcaseFloatingBar";

const DEMO_COMPONENTS: Record<string, ComponentType> = {
  "cirujanos-barber-studio": dynamic(
    () => import("@/components/demos/CirujanosBarberSite")
  ),
  "alore-diseno-floral": dynamic(
    () => import("@/components/demos/AloreFloralSite")
  ),
  "altamar-ceramics": dynamic(
    () => import("@/components/demos/AltamarCeramicsSite")
  ),
  "tostaduria-bisetti": dynamic(
    () => import("@/components/demos/BisettiCoffeeSite")
  ),
  "el-pan-de-la-chola": dynamic(
    () => import("@/components/demos/PanDeLaCholaSite")
  ),
  "libreria-la-rebelde": dynamic(
    () => import("@/components/demos/LaRebeldeBookstoreSite")
  ),
  "el-cacaotal": dynamic(
    () => import("@/components/demos/ElCacaotalSite")
  ),
  "rider-lab": dynamic(() => import("@/components/demos/RiderLabSite")),
  "vertice-arquitectos": dynamic(
    () => import("@/components/demos/VerticeArquitectosSite")
  ),
  "la-canta-rana": dynamic(
    () => import("@/components/demos/LaCantaRanaSite")
  ),
  "vertical-escalada": dynamic(
    () => import("@/components/demos/VerticalEscaladaSite")
  ),
  "discos-eternos": dynamic(
    () => import("@/components/demos/DiscosEternosSite")
  ),
  "ocuvet-oftalmologia": dynamic(
    () => import("@/components/demos/OcuvetOftalmologiaSite")
  ),
  "dentive-dental-boutique": dynamic(
    () => import("@/components/demos/DentiveDentalSite")
  ),
  "ebanisteria-el-arte": dynamic(
    () => import("@/components/demos/EbanisteriaElArteSite")
  ),
  "connect-barranco-edifica": dynamic(
    () => import("@/components/demos/ConnectBarrancoSite")
  ),
  "boxiss-karaoke-miraflores": dynamic(
    () => import("@/components/demos/BoxissKaraokeSite")
  ),
};

export function generateStaticParams() {
  return PROJECTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project) return { title: "Proyecto no encontrado" };
  return {
    title: `${project.name} — Demo Funcional | Portafolio Alexander`,
    description: project.summary,
  };
}

export default async function ProjectShowcasePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  const DemoComponent = DEMO_COMPONENTS[slug];

  if (!project || !DemoComponent) {
    notFound();
  }

  const { prev, next } = getAdjacentProjects(slug);

  return (
    <div className="relative min-h-screen overflow-x-clip">
      <DemoComponent />
      <Suspense fallback={null}>
        <ShowcaseFloatingBar project={project} prev={prev} next={next} />
      </Suspense>
    </div>
  );
}
