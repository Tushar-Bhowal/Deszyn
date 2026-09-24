export type ChatRole = 'user' | 'assistant';

export type AttachmentKind = 'image' | 'document';

export interface Attachment {
  id: string;
  kind: AttachmentKind;
  name: string;
  size: number;
  mimeType: string;
  /** Object URL for image thumbnails (revoked when the attachment is removed). */
  previewUrl?: string;
}

export type ModelTier = 'opus-4-8' | 'sonnet-5' | 'haiku-4-5';

export interface ModelOption {
  id: ModelTier;
  name: string;
  description: string;
}

export const MODEL_OPTIONS: ModelOption[] = [
  { id: 'opus-4-8', name: 'Claude Opus 4.8', description: 'Most capable — best quality' },
  { id: 'sonnet-5', name: 'Claude Sonnet 5', description: 'Balanced speed and quality' },
  { id: 'haiku-4-5', name: 'Claude Haiku 4.5', description: 'Fastest — quick drafts' },
];

export type TrademarkStatus = 'safe' | 'crowded' | 'conflict';

export type DomainStatus = 'available' | 'taken' | 'expiring';

export interface DomainResult {
  tld: string;
  status: DomainStatus;
}

export type NameTone = 'serious' | 'playful' | 'techy' | 'elegant' | 'bold';

/** How adventurous generations should be (Namelix-style randomness dial). */
export type Creativity = 'safe' | 'balanced' | 'bold';

export interface TrademarkOfficeResult {
  office: 'USPTO' | 'EUIPO';
  status: TrademarkStatus;
  matches: string[];
}

export interface SocialHandle {
  platform: 'X' | 'GitHub' | 'Instagram' | 'LinkedIn';
  handle: string;
  available: boolean;
}

export interface LanguageCheck {
  language: string;
  ok: boolean;
  note: string;
}

/** Everything checked before a name is worth committing to. */
export interface NameClearance {
  trademarks: TrademarkOfficeResult[];
  socials: SocialHandle[];
  languages: LanguageCheck[];
  /** Set when the spelling is likely to be misheard or mistyped. */
  spellingWarning?: string;
}

export interface NameCandidate {
  id: string;
  name: string;
  tone: NameTone;
  rationale: string;
  /** Worst verdict across trademark offices — drives the summary pill. */
  trademark: TrademarkStatus;
  domains: DomainResult[];
  clearance: NameClearance;
}

export type BrandColorRole = 'primary' | 'accent' | 'neutral' | 'surface' | 'text';

export interface BrandColor {
  name: string;
  hex: string;
  role: BrandColorRole;
}

export interface BrandFont {
  role: 'display' | 'body' | 'mono';
  family: string;
  note: string;
}

export type LogoKind = 'wordmark' | 'monogram' | 'abstract';

export type LogoSymbol = 'letter' | 'orbits' | 'ring' | 'spark';

/** The editable source of a logo; every SVG (and variation) is rendered from it. */
export interface LogoSpec {
  kind: LogoKind;
  text: string;
  symbol: LogoSymbol;
  fontFamily: string;
  primary: string;
  secondary: string;
}

export type LogoLayout = 'primary' | 'icon' | 'horizontal' | 'stacked';

export type LogoColorMode = 'color' | 'mono' | 'reversed';

export type SimilarityVerdict = 'distinct' | 'similar' | 'close';

export interface SimilarityResult {
  verdict: SimilarityVerdict;
  /** 0–100 visual similarity to the closest known mark. */
  score: number;
  closestMark?: string;
  note: string;
  comparedAgainst: number;
}

export interface LogoConcept {
  id: string;
  style: string;
  svg: string;
  spec: LogoSpec;
  similarity: SimilarityResult;
}

export type LookPresetId = 'crisp' | 'soft' | 'editorial' | 'compact';

/** Non-colour styling that keeps a UI from looking like every other default theme. */
export interface LookPreset {
  id: LookPresetId;
  label: string;
  description: string;
  /** Base corner radius in rem. */
  radius: number;
  shadow: 'none' | 'subtle' | 'soft';
  /** Tailwind v4 `--spacing` base unit in rem. */
  spacing: number;
  /** Modular type-scale ratio. */
  typeRatio: number;
  iconStroke: number;
  iconJoin: 'round' | 'miter';
}

/** A selectable display+body font pairing offered in the style editor. */
export interface FontPairing {
  id: string;
  label: string;
  displayFamily: string;
  bodyFamily: string;
  displayVar: string;
  bodyVar: string;
  recommended?: boolean;
}

/** A selectable colour palette offered in the style editor. */
export interface PaletteOption {
  id: string;
  label: string;
  colors: BrandColor[];
}

/** Assets the user has explicitly saved into their brand. */
export interface BrandKit {
  name?: string;
  tagline?: string;
  logo?: { conceptId: string; style: string; svg: string; spec: LogoSpec };
  colors: BrandColor[];
  fonts: BrandFont[];
  look?: LookPresetId;
}

/** Live status of the current assistant turn (drives the working animation). */
export type WorkStatus =
  | 'idle'
  | 'thinking'
  | 'generating_names'
  | 'generating_logo'
  | 'generating_system';

/** Where the guided flow currently is. */
export type Stage = 'naming' | 'name_saved' | 'logo' | 'logo_saved' | 'system' | 'complete';

export type NextStep = 'logo' | 'system';

/** A rich block attached to an assistant message. */
export type MessageBlock =
  | { type: 'names'; names: NameCandidate[] }
  | { type: 'logos'; logos: LogoConcept[] }
  | { type: 'style' }
  | { type: 'next'; step: NextStep; label: string }
  | { type: 'examples'; prompts: string[] };

export interface ChatMessage {
  id: string;
  role: ChatRole;
  content: string;
  attachments?: Attachment[];
  block?: MessageBlock;
  /** Non-idle while this assistant turn is still generating — shows the working animation. */
  pending?: WorkStatus;
  createdAt: number;
  /** True while the assistant text is still streaming in. */
  streaming?: boolean;
}
