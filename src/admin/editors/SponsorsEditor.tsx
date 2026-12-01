import React, { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import type { SiteData, SponsorItem } from '../../data/siteData';
import {
  AdminButton,
  AdminInput,
  AdminSelect,
  AdminTextarea,
  SectionHeader,
  type AdminLang,
} from '../AdminFields';
import { MediaUploadField } from '../MediaUploadField';
import { countMissingInSlice, fillMissingInSlice } from '../utils/translationAudit';

interface Props {
  draft: SiteData;
  onChange: (next: SiteData) => void;
}

export const SponsorsEditor: React.FC<Props> = ({ draft, onChange }) => {
  const [lang, setLang] = useState<AdminLang>('tr');
  const otherLang: AdminLang = lang === 'tr' ? 'en' : 'tr';
  const [tierFilter, setTierFilter] = useState<'all' | 'main' | 'gold' | 'supporter'>('all');

  const sponsors = draft.sponsorsSection.sponsors;

  const missingCounts = countMissingInSlice({
    sponsors: sponsors.map((s) => s.sector),
    deckCta: {
      badge: draft.sponsorsSection.deckCta.badge,
      title: draft.sponsorsSection.deckCta.title,
      description: draft.sponsorsSection.deckCta.description,
    },
  });

  const handleCopyMissing = (targetLang: AdminLang) => {
    onChange({
      ...draft,
      sponsorsSection: fillMissingInSlice(draft.sponsorsSection, targetLang),
    });
  };

  const setSponsors = (next: SponsorItem[]) => {
    onChange({
      ...draft,
      sponsorsSection: { ...draft.sponsorsSection, sponsors: next },
    });
  };

  const addSponsor = () => {
    const tier: SponsorItem['tier'] = tierFilter === 'all' ? 'gold' : tierFilter;
    const created: SponsorItem = {
      id: `sp-${Date.now()}`,
      name: 'YENİ SPONSOR',
      shortMark: 'SPN',
      tier,
      sector: { tr: 'Havacılık & Teknoloji', en: 'Aerospace & Technology' },
      url: 'https://',
      logoUrl: '',
    };
    setSponsors([created, ...sponsors]);
  };

  const updateSponsor = (id: string, patch: Partial<SponsorItem>) => {
    setSponsors(sponsors.map((s) => (s.id === id ? { ...s, ...patch } : s)));
  };

  const visibleSponsors =
    tierFilter === 'all' ? sponsors : sponsors.filter((s) => s.tier === tierFilter);

  return (
    <div className="space-y-10">
      <SectionHeader
        eyebrow="08 // SPONSORLAR & İŞ ORTAKLARI"
        title="Sponsor Katmanları, Logolar & PDF Dosyası"
        description="Ana, Altın veya Destekçi sponsor ekleyin, şeffaf PNG/SVG logo yükleyin ve indirilebilir Sponsorluk PDF dosyasını bağlayın."
        lang={lang}
        onLangChange={setLang}
        missingCounts={missingCounts}
        onCopyMissing={handleCopyMissing}
        action={
          <AdminButton variant="primary" onClick={addSponsor}>
            <Plus className="h-3.5 w-3.5" />
            <span>Sponsor Ekle</span>
          </AdminButton>
        }
      />

      {/* Sponsorship Deck PDF Upload & Copy */}
      <div className="space-y-5 border border-[#d9d0bf]/20 bg-[#050505]/60 p-5 sm:p-6">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#d9d0bf]/55">
            SPONSORLUK DOSYASI (PDF)
          </p>
          <h3 className="mt-1 font-display text-lg font-medium text-[#ece6db]">
            İndirilebilir Sponsorluk Sunumu
          </h3>
        </div>

        <MediaUploadField
          label="Sponsorluk PDF Dosyası"
          hint="Yüklendiğinde sitedeki 'Dosyayı İndir' butonu bu PDF'i indirir"
          value={draft.sponsorsSection.deckCta.deckPdfUrl ?? ''}
          onChange={(url) =>
            onChange({
              ...draft,
              sponsorsSection: {
                ...draft.sponsorsSection,
                deckCta: { ...draft.sponsorsSection.deckCta, deckPdfUrl: url },
              },
            })
          }
          folder="docs"
          accept="application/pdf"
          aspect="file"
          placeholder="https://.../YELBORU_Sponsorluk.pdf"
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <AdminInput
            label={`Üst Etiket (${lang.toUpperCase()})`}
            value={draft.sponsorsSection.deckCta.badge[lang]}
            otherLangValue={draft.sponsorsSection.deckCta.badge[otherLang]}
            otherLangCode={otherLang}
            onCopyOtherLang={() =>
              onChange({
                ...draft,
                sponsorsSection: {
                  ...draft.sponsorsSection,
                  deckCta: {
                    ...draft.sponsorsSection.deckCta,
                    badge: {
                      ...draft.sponsorsSection.deckCta.badge,
                      [lang]: draft.sponsorsSection.deckCta.badge[otherLang],
                    },
                  },
                },
              })
            }
            onChange={(e) =>
              onChange({
                ...draft,
                sponsorsSection: {
                  ...draft.sponsorsSection,
                  deckCta: {
                    ...draft.sponsorsSection.deckCta,
                    badge: { ...draft.sponsorsSection.deckCta.badge, [lang]: e.target.value },
                  },
                },
              })
            }
          />
          <AdminInput
            label={`CTA Başlık (${lang.toUpperCase()})`}
            value={draft.sponsorsSection.deckCta.title[lang]}
            otherLangValue={draft.sponsorsSection.deckCta.title[otherLang]}
            otherLangCode={otherLang}
            onCopyOtherLang={() =>
              onChange({
                ...draft,
                sponsorsSection: {
                  ...draft.sponsorsSection,
                  deckCta: {
                    ...draft.sponsorsSection.deckCta,
                    title: {
                      ...draft.sponsorsSection.deckCta.title,
                      [lang]: draft.sponsorsSection.deckCta.title[otherLang],
                    },
                  },
                },
              })
            }
            onChange={(e) =>
              onChange({
                ...draft,
                sponsorsSection: {
                  ...draft.sponsorsSection,
                  deckCta: {
                    ...draft.sponsorsSection.deckCta,
                    title: { ...draft.sponsorsSection.deckCta.title, [lang]: e.target.value },
                  },
                },
              })
            }
          />
        </div>

        <AdminTextarea
          label={`CTA Açıklama (${lang.toUpperCase()})`}
          rows={2}
          value={draft.sponsorsSection.deckCta.description[lang]}
          otherLangValue={draft.sponsorsSection.deckCta.description[otherLang]}
          otherLangCode={otherLang}
          onCopyOtherLang={() =>
            onChange({
              ...draft,
              sponsorsSection: {
                ...draft.sponsorsSection,
                deckCta: {
                  ...draft.sponsorsSection.deckCta,
                  description: {
                    ...draft.sponsorsSection.deckCta.description,
                    [lang]: draft.sponsorsSection.deckCta.description[otherLang],
                  },
                },
              },
            })
          }
          onChange={(e) =>
            onChange({
              ...draft,
              sponsorsSection: {
                ...draft.sponsorsSection,
                deckCta: {
                  ...draft.sponsorsSection.deckCta,
                  description: {
                    ...draft.sponsorsSection.deckCta.description,
                    [lang]: e.target.value,
                  },
                },
              },
            })
          }
        />
      </div>

      {/* Tier Filter */}
      <div className="flex flex-wrap gap-2 border-b border-[#d9d0bf]/15 pb-3">
        {(
          [
            { key: 'all', label: `Tümü (${sponsors.length})` },
            { key: 'main', label: `Ana Sponsor (${sponsors.filter((s) => s.tier === 'main').length})` },
            { key: 'gold', label: `Altın (${sponsors.filter((s) => s.tier === 'gold').length})` },
            {
              key: 'supporter',
              label: `Destekçi (${sponsors.filter((s) => s.tier === 'supporter').length})`,
            },
          ] as const
        ).map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setTierFilter(tab.key)}
            className={`min-h-[38px] border px-3 text-[11px] uppercase tracking-[0.15em] transition-colors cursor-pointer ${
              tierFilter === tab.key
                ? 'border-[#d9d0bf] bg-[#d9d0bf] font-semibold text-[#000000]'
                : 'border-[#d9d0bf]/20 text-[#d9d0bf]/60 hover:text-[#ece6db]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Sponsors Grid */}
      <div className="grid gap-5 md:grid-cols-2">
        {visibleSponsors.map((sp) => (
          <div key={sp.id} className="space-y-4 border border-[#d9d0bf]/15 bg-[#050505]/50 p-5">
            <div className="flex items-center justify-between border-b border-[#d9d0bf]/12 pb-2.5">
              <span className="font-display text-sm font-medium text-[#ece6db]">{sp.name}</span>
              <button
                type="button"
                onClick={() => setSponsors(sponsors.filter((item) => item.id !== sp.id))}
                aria-label="Sponsoru Sil"
                className="inline-flex h-8 w-8 items-center justify-center text-[#d9d0bf]/60 hover:text-[#ece6db] cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>

            <MediaUploadField
              label="Sponsor Logosu (Şeffaf PNG / SVG)"
              hint="Sitede otomatik monokrom #d9d0bf görünür"
              value={sp.logoUrl ?? ''}
              onChange={(url) => updateSponsor(sp.id, { logoUrl: url })}
              folder="sponsors"
              accept="image/svg+xml,image/png,image/webp,image/jpeg"
              aspect="logo"
            />

            <div className="grid gap-3 sm:grid-cols-2">
              <AdminInput
                label="Marka Adı"
                value={sp.name}
                onChange={(e) => updateSponsor(sp.id, { name: e.target.value })}
              />
              <AdminSelect
                label="Katman"
                value={sp.tier}
                onChange={(e) =>
                  updateSponsor(sp.id, { tier: e.target.value as SponsorItem['tier'] })
                }
              >
                <option value="main" className="bg-[#000000]">
                  Ana Sponsor
                </option>
                <option value="gold" className="bg-[#000000]">
                  Altın Sponsor
                </option>
                <option value="supporter" className="bg-[#000000]">
                  Destekçi
                </option>
              </AdminSelect>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <AdminInput
                label={`Sektör (${lang.toUpperCase()})`}
                value={sp.sector[lang]}
                otherLangValue={sp.sector[otherLang]}
                otherLangCode={otherLang}
                onCopyOtherLang={() =>
                  updateSponsor(sp.id, {
                    sector: { ...sp.sector, [lang]: sp.sector[otherLang] },
                  })
                }
                onChange={(e) =>
                  updateSponsor(sp.id, { sector: { ...sp.sector, [lang]: e.target.value } })
                }
              />
              <AdminInput
                label="Web Sitesi URL"
                placeholder="https://..."
                value={sp.url}
                onChange={(e) => updateSponsor(sp.id, { url: e.target.value })}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
