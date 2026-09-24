import type {
  BrandColor,
  Creativity,
  FontPairing,
  LogoConcept,
  LogoSpec,
  LookPreset,
  NameCandidate,
  NameTone,
  PaletteOption,
  SimilarityResult,
} from '@/lib/contracts';
import { renderLogo } from '@/lib/logo';

/** Simulates token-by-token LLM streaming so the UI handles real SSE unchanged. */
export async function* streamTokens(
  text: string,
  opts: { signal?: AbortSignal; delayMs?: number } = {},
): AsyncGenerator<string> {
  const { signal, delayMs = 18 } = opts;
  const chunks = text.match(/\S+\s*/g) ?? [text];
  for (const chunk of chunks) {
    if (signal?.aborted) return;
    await new Promise((resolve) => setTimeout(resolve, delayMs));
    yield chunk;
  }
}

export function delay(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve) => {
    if (signal?.aborted) return resolve();
    setTimeout(resolve, ms);
  });
}

const MOCK_NAMES: NameCandidate[] = [
  {
    id: 'nimbus',
    name: 'Nimbus',
    tone: 'techy',
    rationale: 'Light, cloud-like, and easy to say — reads modern and infrastructural.',
    trademark: 'safe',
    domains: [
      { tld: '.com', status: 'taken' },
      { tld: '.io', status: 'available' },
      { tld: '.dev', status: 'available' },
    ],
    clearance: {
      trademarks: [
        { office: 'USPTO', status: 'safe', matches: [] },
        { office: 'EUIPO', status: 'safe', matches: [] },
      ],
      socials: [
        { platform: 'X', handle: '@nimbus', available: false },
        { platform: 'GitHub', handle: 'nimbus', available: false },
        { platform: 'Instagram', handle: '@nimbus.app', available: true },
        { platform: 'LinkedIn', handle: 'nimbus-hq', available: true },
      ],
      languages: [
        { language: 'Spanish', ok: true, note: '"Nimbo" is a rain cloud — neutral.' },
        { language: 'German', ok: true, note: 'No meaning; pronounced naturally.' },
        { language: 'Hindi', ok: true, note: 'No conflicting meaning.' },
        { language: 'Japanese', ok: true, note: 'Reads cleanly as ニンバス.' },
      ],
    },
  },
  {
    id: 'ledgr',
    name: 'Ledgr',
    tone: 'serious',
    rationale: 'A trimmed "ledger" — precise and fintech-native without sounding stiff.',
    trademark: 'safe',
    domains: [
      { tld: '.com', status: 'available' },
      { tld: '.io', status: 'available' },
      { tld: '.dev', status: 'expiring' },
    ],
    clearance: {
      trademarks: [
        { office: 'USPTO', status: 'safe', matches: [] },
        { office: 'EUIPO', status: 'safe', matches: [] },
      ],
      socials: [
        { platform: 'X', handle: '@ledgr', available: true },
        { platform: 'GitHub', handle: 'ledgr', available: false },
        { platform: 'Instagram', handle: '@ledgr', available: true },
        { platform: 'LinkedIn', handle: 'ledgr', available: true },
      ],
      languages: [
        { language: 'Spanish', ok: true, note: 'No meaning.' },
        { language: 'German', ok: true, note: 'No meaning.' },
        { language: 'Hindi', ok: true, note: 'No conflicting meaning.' },
        { language: 'Japanese', ok: true, note: 'Reads as レジャー.' },
      ],
      spellingWarning:
        'People will hear "ledger" and type ledger.com. Grab the full spelling as a redirect, or say it out loud in your onboarding.',
    },
  },
  {
    id: 'vaultly',
    name: 'Vaultly',
    tone: 'bold',
    rationale: 'Security-forward with a friendly "-ly" — confident but approachable.',
    trademark: 'crowded',
    domains: [
      { tld: '.com', status: 'taken' },
      { tld: '.io', status: 'taken' },
      { tld: '.dev', status: 'available' },
    ],
    clearance: {
      trademarks: [
        {
          office: 'USPTO',
          status: 'crowded',
          matches: ['VAULTLY — registered, class 36 (finance)', 'VaultlyPay — pending, class 9'],
        },
        { office: 'EUIPO', status: 'safe', matches: [] },
      ],
      socials: [
        { platform: 'X', handle: '@vaultly', available: false },
        { platform: 'GitHub', handle: 'vaultly', available: true },
        { platform: 'Instagram', handle: '@vaultly', available: false },
        { platform: 'LinkedIn', handle: 'vaultly', available: false },
      ],
      languages: [
        { language: 'Spanish', ok: true, note: 'No meaning.' },
        { language: 'German', ok: true, note: 'No meaning.' },
        { language: 'Hindi', ok: true, note: 'No conflicting meaning.' },
        { language: 'Japanese', ok: true, note: 'Reads as ボルトリー.' },
      ],
    },
  },
  {
    id: 'aria',
    name: 'Aria',
    tone: 'elegant',
    rationale: 'Short, melodic, and premium — works across a wide range of products.',
    trademark: 'crowded',
    domains: [
      { tld: '.com', status: 'taken' },
      { tld: '.io', status: 'available' },
      { tld: '.dev', status: 'available' },
    ],
    clearance: {
      trademarks: [
        {
          office: 'USPTO',
          status: 'crowded',
          matches: ['ARIA — registered, class 9 (software)', 'Aria Systems — registered, class 42'],
        },
        { office: 'EUIPO', status: 'crowded', matches: ['ARIA — registered, class 9'] },
      ],
      socials: [
        { platform: 'X', handle: '@aria', available: false },
        { platform: 'GitHub', handle: 'aria', available: false },
        { platform: 'Instagram', handle: '@aria', available: false },
        { platform: 'LinkedIn', handle: 'aria', available: false },
      ],
      languages: [
        { language: 'Italian', ok: true, note: 'Means "air" or an opera solo — positive.' },
        { language: 'Hebrew', ok: true, note: 'Means "lion" — positive.' },
        {
          language: 'Developer audiences',
          ok: false,
          note: 'Collides with WAI-ARIA, the web accessibility standard — search results will be crowded.',
        },
        { language: 'Japanese', ok: true, note: 'Reads as アリア.' },
      ],
    },
  },
  {
    id: 'pockit',
    name: 'Pockit',
    tone: 'playful',
    rationale: 'A playful spin on "pocket" — memorable and great for a consumer app.',
    trademark: 'conflict',
    domains: [
      { tld: '.com', status: 'taken' },
      { tld: '.io', status: 'taken' },
      { tld: '.dev', status: 'taken' },
    ],
    clearance: {
      trademarks: [
        {
          office: 'USPTO',
          status: 'conflict',
          matches: ['POCKIT — registered, class 9', 'Pockit Ltd — registered, class 36'],
        },
        {
          office: 'EUIPO',
          status: 'conflict',
          matches: ['POCKIT — registered, class 36 (fintech)'],
        },
      ],
      socials: [
        { platform: 'X', handle: '@pockit', available: false },
        { platform: 'GitHub', handle: 'pockit', available: false },
        { platform: 'Instagram', handle: '@pockit', available: false },
        { platform: 'LinkedIn', handle: 'pockit', available: false },
      ],
      languages: [
        { language: 'Spanish', ok: true, note: 'No meaning.' },
        { language: 'German', ok: true, note: 'No meaning.' },
        { language: 'Hindi', ok: true, note: 'No conflicting meaning.' },
        { language: 'Japanese', ok: true, note: 'Reads as ポキット.' },
      ],
      spellingWarning:
        'A creative spelling of "pocket" — expect mistyped searches and lost word of mouth.',
    },
  },
];

// Steer how abstract results feel, and pull a saved favourite's tone to the front (adaptive learning).
const TONE_ORDER: Record<Creativity, NameTone[]> = {
  safe: ['serious', 'techy', 'elegant', 'bold', 'playful'],
  balanced: ['techy', 'bold', 'elegant', 'serious', 'playful'],
  bold: ['playful', 'bold', 'elegant', 'techy', 'serious'],
};

export function mockNames(
  creativity: Creativity = 'balanced',
  biasTone?: NameTone,
): NameCandidate[] {
  const order = TONE_ORDER[creativity];
  const sorted = [...MOCK_NAMES].sort((a, b) => order.indexOf(a.tone) - order.indexOf(b.tone));
  if (biasTone) {
    sorted.sort((a, b) => Number(b.tone === biasTone) - Number(a.tone === biasTone));
  }
  return sorted;
}

const CREATIVITY_PHRASE: Record<Creativity, string> = {
  safe: 'kept close to what you described',
  balanced: 'a balanced mix of familiar and inventive',
  bold: 'leaning bold and abstract — more ownable, less literal',
};

export function namesIntro(
  prompt: string,
  creativity: Creativity = 'balanced',
  biasTone?: NameTone,
): string {
  const subject = prompt.trim().replace(/[.!?]+$/, '');
  const label = subject.length > 0 && subject.length <= 60 ? subject : 'your product';
  const bias = biasTone ? ` I leaned toward the ${biasTone} feel you saved before.` : '';
  return (
    `Here are five brandable directions for ${label} — ${CREATIVITY_PHRASE[creativity]}.${bias} ` +
    `I checked basic trademark risk and domain availability for every option — pick the one ` +
    `that feels right and I'll save it to your brand kit.`
  );
}

const SIMILARITY: Record<LogoSpec['symbol'] | 'wordmark', SimilarityResult> = {
  wordmark: {
    verdict: 'distinct',
    score: 14,
    note: 'A custom-set wordmark is rarely confused with another mark — the name does the work.',
    comparedAgainst: 12400,
  },
  letter: {
    verdict: 'similar',
    score: 43,
    closestMark: 'Generic letter-badge app icons',
    note: 'A letter in a rounded square is one of the most common app-icon shapes — usable, but hard to own.',
    comparedAgainst: 12400,
  },
  orbits: {
    verdict: 'close',
    score: 71,
    closestMark: 'Mastercard (overlapping circles)',
    note: "Two overlapping circles side by side closely resemble Mastercard's mark — risky, especially in fintech. Try the Ring or Spark symbol.",
    comparedAgainst: 12400,
  },
  ring: {
    verdict: 'similar',
    score: 52,
    closestMark: 'Target (bullseye)',
    note: "A ring around a dot echoes Target's bullseye — fine outside retail, weaker in it.",
    comparedAgainst: 12400,
  },
  spark: {
    verdict: 'similar',
    score: 47,
    closestMark: 'Four-point AI sparkles (e.g. Google Gemini)',
    note: 'Four-point sparkles are everywhere in AI products — it will read as "AI feature" before it reads as you.',
    comparedAgainst: 12400,
  },
};

export function mockSimilarity(spec: LogoSpec): SimilarityResult {
  return SIMILARITY[spec.kind === 'wordmark' ? 'wordmark' : spec.symbol];
}

const CONCEPTS: {
  id: string;
  style: string;
  kind: LogoSpec['kind'];
  symbol: LogoSpec['symbol'];
}[] = [
  { id: 'wordmark', style: 'Wordmark', kind: 'wordmark', symbol: 'letter' },
  { id: 'monogram', style: 'Monogram', kind: 'monogram', symbol: 'letter' },
  { id: 'abstract', style: 'Abstract mark', kind: 'abstract', symbol: 'orbits' },
];

export function mockLogos(name: string): LogoConcept[] {
  const text = name.trim() || 'Brand';
  return CONCEPTS.map(({ id, style, kind, symbol }) => {
    const spec: LogoSpec = {
      kind,
      text,
      symbol,
      fontFamily: 'Plus Jakarta Sans',
      primary: '#4F7BFF',
      secondary: '#9CBAFF',
    };
    return { id, style, spec, svg: renderLogo(spec), similarity: mockSimilarity(spec) };
  });
}

export function logoIntro(name: string): string {
  return (
    `Here are three logo directions for ${name} — a wordmark, a monogram, and an abstract mark. ` +
    `Download any of them as SVG, PNG, or JPG, or save your favourite to the brand kit.`
  );
}

export function systemIntro(name: string): string {
  return (
    `Here's a starter style for ${name} — I picked a palette and a type pairing to match. ` +
    `Open the editor to preview them, type your own sample text, swap or tweak anything, then save.`
  );
}

export const FONT_PAIRINGS: FontPairing[] = [
  {
    id: 'clean',
    label: 'Clean',
    displayFamily: 'Plus Jakarta Sans',
    bodyFamily: 'Geist',
    displayVar: 'var(--font-jakarta)',
    bodyVar: 'var(--font-geist-sans)',
    recommended: true,
  },
  {
    id: 'modern',
    label: 'Modern SaaS',
    displayFamily: 'Space Grotesk',
    bodyFamily: 'Inter',
    displayVar: 'var(--font-space-grotesk)',
    bodyVar: 'var(--font-inter)',
  },
  {
    id: 'editorial',
    label: 'Editorial',
    displayFamily: 'Playfair Display',
    bodyFamily: 'Source Serif 4',
    displayVar: 'var(--font-playfair)',
    bodyVar: 'var(--font-source-serif)',
  },
  {
    id: 'warm',
    label: 'Warm',
    displayFamily: 'Sora',
    bodyFamily: 'Space Grotesk',
    displayVar: 'var(--font-sora)',
    bodyVar: 'var(--font-space-grotesk)',
  },
  {
    id: 'refined',
    label: 'Refined',
    displayFamily: 'Instrument Serif',
    bodyFamily: 'Sora',
    displayVar: 'var(--font-instrument)',
    bodyVar: 'var(--font-sora)',
  },
];

function palette(
  primary: string,
  accent: string,
  ink: string,
  surface: string,
  neutral: string,
): BrandColor[] {
  return [
    { name: 'Primary', hex: primary, role: 'primary' },
    { name: 'Accent', hex: accent, role: 'accent' },
    { name: 'Ink', hex: ink, role: 'text' },
    { name: 'Surface', hex: surface, role: 'surface' },
    { name: 'Neutral', hex: neutral, role: 'neutral' },
  ];
}

export const PALETTE_OPTIONS: PaletteOption[] = [
  {
    id: 'signal',
    label: 'Signal',
    colors: palette('#4F7BFF', '#9CBAFF', '#0A0A0B', '#131316', '#8A8F98'),
  },
  {
    id: 'violet',
    label: 'Violet',
    colors: palette('#7C5CFF', '#C4B5FD', '#0A0A0B', '#141218', '#8B8792'),
  },
  {
    id: 'emerald',
    label: 'Emerald',
    colors: palette('#10B981', '#6EE7B7', '#06120E', '#0F1613', '#7E8B85'),
  },
  {
    id: 'sunset',
    label: 'Sunset',
    colors: palette('#FF6B4A', '#FFB088', '#140A08', '#17110F', '#948881'),
  },
];

export const LOOK_PRESETS: LookPreset[] = [
  {
    id: 'crisp',
    label: 'Crisp',
    description: 'Tight corners, flat surfaces — precise and tool-like.',
    radius: 0.375,
    shadow: 'none',
    spacing: 0.25,
    typeRatio: 1.2,
    iconStroke: 1.75,
    iconJoin: 'miter',
  },
  {
    id: 'soft',
    label: 'Soft',
    description: 'Rounded and cushioned — a friendly consumer feel.',
    radius: 0.875,
    shadow: 'soft',
    spacing: 0.25,
    typeRatio: 1.25,
    iconStroke: 2,
    iconJoin: 'round',
  },
  {
    id: 'editorial',
    label: 'Editorial',
    description: 'Square edges, big type contrast, generous space.',
    radius: 0,
    shadow: 'none',
    spacing: 0.275,
    typeRatio: 1.333,
    iconStroke: 1.5,
    iconJoin: 'miter',
  },
  {
    id: 'compact',
    label: 'Compact',
    description: 'Dense and efficient — dashboards and admin tools.',
    radius: 0.25,
    shadow: 'subtle',
    spacing: 0.2,
    typeRatio: 1.15,
    iconStroke: 2,
    iconJoin: 'round',
  },
];

export const lookOf = (id: LookPreset['id'] | undefined): LookPreset =>
  LOOK_PRESETS.find((l) => l.id === id) ?? LOOK_PRESETS[0];
