import Link from 'next/link';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Accent, Reveal, Section, SectionHeading } from './primitives';

const FAQS = [
  {
    q: 'What is Deszyn?',
    a: 'A chat-first design studio for developers. Describe your product and Deszyn suggests names, then builds the logo, palette, type pairing, icons and a ready-to-paste theme around the one you pick.',
  },
  {
    q: 'Do I need any design skills?',
    a: 'No. You make choices the way you would review a pull request: look at the options, approve what works, ask for changes in plain words. The studio handles the colour science and the file formats.',
  },
  {
    q: 'What exactly is in the brand kit?',
    a: 'Twenty-eight files: the logo in four layouts as SVG, PNG and JPG, one-colour and reversed versions, favicons, a 1024px app icon, an Open Graph image, a globals.css theme for shadcn and Tailwind v4, typed React icon components and a README.',
  },
  {
    q: 'Are the names really checked for trademarks?',
    a: 'Each name is screened against USPTO and EUIPO records, plus domains, social handles and meanings in other languages. It is a strong first filter, not legal advice, so talk to a lawyer before you file.',
  },
  {
    q: 'Can I edit the logo after it is generated?',
    a: 'Yes. Every logo is built from a spec, so changing the font, symbol, colours or weight re-renders it and all its variations instantly instead of rolling the dice again.',
  },
  {
    q: 'When is the Design studio coming?',
    a: 'It is the next phase. It will turn your brand, or any URL you paste, into a design system and section-by-section React redesigns. Join the waitlist and you will hear first.',
  },
  {
    q: 'Is Deszyn free?',
    a: 'Yes, everything in the Brand studio is free while we are in beta. A Pro plan will arrive with the Design studio, and we will announce pricing well before it applies to anyone.',
  },
];

export function Faq() {
  return (
    <Section id="faq">
      <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <SectionHeading
            index="09"
            align="left"
            eyebrow="FAQ"
            title={
              <>
                Questions, <Accent>answered</Accent>
              </>
            }
            description="The short version of what developers ask us most."
          />
          <Reveal delay={0.1} className="mt-8">
            <Link
              href="/auth?type=signup"
              className="text-sm font-medium text-brand-400 underline-offset-4 transition-colors hover:text-brand-400 hover:underline"
            >
              Still curious? Try it free →
            </Link>
          </Reveal>
        </div>
        <Reveal delay={0.1}>
          <Accordion
            type="single"
            collapsible
            defaultValue="item-0"
            className="flex flex-col gap-3"
          >
            {FAQS.map((f, i) => (
              <AccordionItem
                key={f.q}
                value={`item-${i}`}
                className="rounded-xl border border-white/8 bg-white/[0.02] px-5 transition-colors last:border-b data-[state=open]:border-white/14 data-[state=open]:bg-white/[0.04] sm:px-6"
              >
                <AccordionTrigger className="py-5 text-base font-medium text-white hover:no-underline sm:text-[17px] [&>svg]:size-5 [&>svg]:text-white/50">
                  {f.q}
                </AccordionTrigger>
                <AccordionContent className="pb-5 text-[15px] leading-7 text-white/60">
                  {f.a}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </Reveal>
      </div>
    </Section>
  );
}
