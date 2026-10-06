import Image from 'next/image';
import Link from 'next/link';

const COLUMNS = [
  {
    title: 'Product',
    links: [
      { label: 'How it works', href: '#how-it-works' },
      { label: 'Playground', href: '#playground' },
      { label: 'Features', href: '#features' },
      { label: 'Showcase', href: '#showcase' },
      { label: 'Pricing', href: '#pricing' },
    ],
  },
  {
    title: 'Company',
    links: [
      { label: 'Design studio', href: '#design-studio' },
      { label: 'FAQ', href: '#faq' },
      { label: 'Sign in', href: '/auth?type=login' },
      { label: 'Get started', href: '/auth?type=signup' },
    ],
  },
  {
    title: 'Social',
    links: [
      { label: 'X', href: 'https://x.com' },
      { label: 'LinkedIn', href: 'https://linkedin.com' },
      { label: 'GitHub', href: 'https://github.com' },
    ],
  },
];

export function Footer() {
  return (
    <footer className="relative overflow-hidden border-t border-white/6">
      <div className="mx-auto w-[calc(100%-2rem)] max-w-7xl px-4 pt-16 sm:w-[calc(100%-4rem)] sm:px-8 lg:px-12">
        <div className="grid grid-cols-2 gap-x-6 gap-y-12 md:grid-cols-[1.4fr_repeat(3,1fr)]">
          <div className="col-span-2 flex flex-col gap-4 md:col-span-1">
            <Link href="/" className="flex items-center gap-2.5">
              <Image src="/logo.png" alt="" width={28} height={28} className="size-7" />
              <span className="font-display text-xl font-bold tracking-tight text-white">
                Deszyn
              </span>
            </Link>
            <p className="max-w-xs text-sm leading-6 text-white/50">
              The AI design studio for developers. Names, logos and themes you can ship.
            </p>
          </div>
          {COLUMNS.map((col) => (
            <nav key={col.title} aria-label={col.title} className="flex flex-col gap-3.5">
              <p className="text-sm font-medium text-white/40">{col.title}</p>
              {col.links.map((l) =>
                l.href.startsWith('http') ? (
                  <a
                    key={l.label}
                    href={l.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-fit text-sm text-white/70 transition-colors hover:text-white"
                  >
                    {l.label}
                  </a>
                ) : (
                  <Link
                    key={l.label}
                    href={l.href}
                    className="w-fit text-sm text-white/70 transition-colors hover:text-white"
                  >
                    {l.label}
                  </Link>
                ),
              )}
            </nav>
          ))}
        </div>
        <div className="mt-16 flex flex-col gap-2 border-t border-white/6 py-6 text-xs text-white/40 sm:flex-row sm:justify-between">
          <span>© {new Date().getFullYear()} Deszyn. All rights reserved.</span>
          <span>Built for developers who ship.</span>
        </div>
      </div>
      <p
        aria-hidden="true"
        className="pointer-events-none -mb-[0.22em] bg-clip-text text-center font-display text-[24vw] leading-none font-bold tracking-tighter text-transparent select-none mask-b-from-20% mask-b-to-95%"
        style={{
          backgroundImage: 'radial-gradient(circle, var(--brand-400) 1.4px, transparent 1.8px)',
          backgroundSize: '7px 7px',
        }}
      >
        Deszyn
      </p>
    </footer>
  );
}
