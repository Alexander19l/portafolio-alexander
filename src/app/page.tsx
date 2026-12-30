import { PortfolioNavbar } from "@/components/portfolio/PortfolioNavbar";
import { PortfolioHero } from "@/components/portfolio/PortfolioHero";
import { ProjectShowcaseSection } from "@/components/portfolio/ProjectShowcaseSection";
import { AboutSection } from "@/components/portfolio/AboutSection";
import { ProcessSection } from "@/components/portfolio/ProcessSection";
import { ContactFooter } from "@/components/portfolio/ContactFooter";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-[#F7F6F2] text-[#111111] overflow-x-clip">
      <PortfolioNavbar />
      <main>
        <PortfolioHero />
        <ProjectShowcaseSection />
        <AboutSection />
        <ProcessSection />
      </main>
      <ContactFooter />
    </div>
  );
}
