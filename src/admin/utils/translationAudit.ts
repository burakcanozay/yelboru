import type { SiteData } from '../../data/siteData';

export type AdminModuleKey =
  | 'hero'
  | 'updates'
  | 'about'
  | 'technology'
  | 'team'
  | 'projects'
  | 'gallery'
  | 'sponsors'
  | 'contact';

export interface TranslationCounts {
  tr: number;
  en: number;
  total: number;
}

export type TranslationAuditMap = Record<AdminModuleKey, TranslationCounts>;

function isLocalizedPair(val: unknown): val is { tr: string; en: string } {
  if (!val || typeof val !== 'object' || Array.isArray(val)) return false;
  const keys = Object.keys(val);
  if (keys.length !== 2 || !keys.includes('tr') || !keys.includes('en')) return false;
  const obj = val as Record<string, unknown>;
  return typeof obj.tr === 'string' && typeof obj.en === 'string';
}

function scanLocalized(node: unknown, counts: { tr: number; en: number }): void {
  if (!node || typeof node !== 'object') return;

  if (isLocalizedPair(node)) {
    const hasTr = node.tr.trim().length > 0;
    const hasEn = node.en.trim().length > 0;
    if (hasTr && !hasEn) counts.en += 1;
    if (hasEn && !hasTr) counts.tr += 1;
    return;
  }

  if (Array.isArray(node)) {
    for (const item of node) {
      scanLocalized(item, counts);
    }
    return;
  }

  for (const value of Object.values(node)) {
    scanLocalized(value, counts);
  }
}

export function countMissingInSlice(slice: unknown): TranslationCounts {
  const counts = { tr: 0, en: 0 };
  scanLocalized(slice, counts);
  return { tr: counts.tr, en: counts.en, total: counts.tr + counts.en };
}

/**
 * Recursively fills empty `targetLang` fields in any `{ tr, en }` object
 * by copying the non-empty counterpart language, returning a cloned copy.
 */
export function fillMissingInSlice<T>(slice: T, targetLang: 'tr' | 'en'): T {
  const sourceLang: 'tr' | 'en' = targetLang === 'tr' ? 'en' : 'tr';

  const walk = (node: unknown): unknown => {
    if (!node || typeof node !== 'object') return node;

    if (isLocalizedPair(node)) {
      const targetVal = node[targetLang].trim();
      const sourceVal = node[sourceLang].trim();
      if (!targetVal && sourceVal) {
        return { ...node, [targetLang]: node[sourceLang] };
      }
      return { ...node };
    }

    if (Array.isArray(node)) {
      return node.map((item) => walk(item));
    }

    const out: Record<string, unknown> = {};
    for (const [key, val] of Object.entries(node)) {
      out[key] = walk(val);
    }
    return out;
  };

  return walk(slice) as T;
}

/**
 * Audits every Admin module's LocalizedText pairs and returns missing TR / EN counts.
 */
export function auditSiteTranslations(data: SiteData): TranslationAuditMap {
  return {
    hero: countMissingInSlice({
      brandTagline: data.brand.tagline,
      navCta: data.navCta,
      hero: {
        headlineLine1: data.hero.headlineLine1,
        headlineLine2: data.hero.headlineLine2,
        description: data.hero.description,
        primaryCta: data.hero.primaryCta,
        secondaryCta: data.hero.secondaryCta,
        scrollLabel: data.hero.scrollLabel,
      },
      metrics: data.metrics.map((m) => m.label),
      footer: data.footer,
    }),
    updates: countMissingInSlice({
      eyebrow: data.updatesSection.eyebrow,
      title: data.updatesSection.title,
      items: data.updatesSection.items.map((i) => ({
        category: i.category,
        title: i.title,
        summary: i.summary,
      })),
    }),
    about: countMissingInSlice({
      title: data.about.title,
      lead: data.about.lead,
      story: data.about.story,
      milestones: data.about.milestones.map((m) => ({
        title: m.title,
        detail: m.detail,
      })),
    }),
    technology: countMissingInSlice({
      title: data.technologySection.title,
      domains: data.technologySection.domains.map((d) => ({
        title: d.title,
        description: d.description,
        metrics: d.metrics.map((m) => m.label),
      })),
    }),
    team: countMissingInSlice({
      title: data.teamSection.title,
      departments: data.teamSection.departments.map((d) => d.label),
      members: data.teamSection.members.map((m) => ({
        role: m.role,
        specialty: m.specialty,
      })),
    }),
    projects: countMissingInSlice(
      data.aircraft.map((a) => ({
        category: a.category,
        status: a.status,
        missionDescription: a.missionDescription,
        highlights: a.highlights,
        specs: a.specs.map((s) => s.label),
      }))
    ),
    gallery: countMissingInSlice(
      data.gallerySection.items.map((g) => ({
        title: g.title,
        description: g.description,
      }))
    ),
    sponsors: countMissingInSlice({
      sponsors: data.sponsorsSection.sponsors.map((s) => s.sector),
      deckCta: {
        badge: data.sponsorsSection.deckCta.badge,
        title: data.sponsorsSection.deckCta.title,
        description: data.sponsorsSection.deckCta.description,
      },
    }),
    contact: countMissingInSlice({
      shortLocation: data.contactSection.info.shortLocation,
    }),
  };
}

/**
 * Formats a compact monochrome sidebar warning label such as "2 EN EKSİK" or "1 TR · 2 EN EKSİK".
 */
export function formatMissingBadge(counts: TranslationCounts): string | null {
  if (counts.total === 0) return null;
  if (counts.en > 0 && counts.tr > 0) return `${counts.tr} TR · ${counts.en} EN EKSİK`;
  if (counts.en > 0) return `${counts.en} EN EKSİK`;
  return `${counts.tr} TR EKSİK`;
}
