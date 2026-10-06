import { BrandThemeProvider } from '@/components/landing/brand-theme';
import { BuiltInPublic } from '@/components/landing/built-in-public';
import { Comparison } from '@/components/landing/comparison';
import { DesignStudio } from '@/components/landing/design-studio';
import { ExportStrip } from '@/components/landing/export-strip';
import { Faq } from '@/components/landing/faq';
import { Features } from '@/components/landing/features';
import { FinalCta } from '@/components/landing/final-cta';
import { Footer } from '@/components/landing/footer';
import { Hero } from '@/components/landing/hero';
import { HowItWorks } from '@/components/landing/how-it-works';
import { Navbar } from '@/components/landing/navbar';
import { Playground } from '@/components/landing/playground';
import { Pricing } from '@/components/landing/pricing';
import { LandingMotion } from '@/components/landing/primitives';
import { ProblemStatement } from '@/components/landing/problem-statement';
import { RebrandDock } from '@/components/landing/rebrand-dock';
import { Showcase } from '@/components/landing/showcase';

export default function LandingPage() {
  return (
    <LandingMotion>
      <BrandThemeProvider>
        <main className="relative min-h-screen overflow-x-clip bg-background">
          {/* Page-level structural grid — vertical container boundaries */}
          <div
            className="pointer-events-none fixed inset-0 z-1 flex w-full justify-center"
            aria-hidden="true"
          >
            <div className="h-full w-[calc(100%-2rem)] max-w-7xl border-x border-white/6 sm:w-[calc(100%-4rem)]" />
          </div>

          <Navbar />
          <Hero />
          <ExportStrip />
          <ProblemStatement />
          <HowItWorks />
          <Playground />
          <Features />
          <Showcase />
          <DesignStudio />
          <Comparison />
          <Pricing />
          <BuiltInPublic />
          <Faq />
          <FinalCta />
          <Footer />
        </main>
        <RebrandDock />
      </BrandThemeProvider>
    </LandingMotion>
  );
}
