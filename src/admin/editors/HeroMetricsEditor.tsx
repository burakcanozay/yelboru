import React, { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import type { SiteData, MetricItem } from '../../data/siteData';
import {
  AdminButton,
  AdminInput,
  AdminTextarea,
  SectionHeader,
  type AdminLang,
} from '../AdminFields';
import { MediaUploadField } from '../MediaUploadField';
import {
  countMissingInSlice,
  fillMissingInSlice,
} from '../utils/translationAudit';

interface Props {
  draft: SiteData;
  onChange: (next: SiteData) => void;
}

export const HeroMetricsEditor: React.FC<Props> = ({ draft, onChange }) => {
  const [lang, setLang] = useState<AdminLang>('tr');
  const otherLang: AdminLang = lang === 'tr' ? 'en' : 'tr';

  const missingCounts = countMissingInSlice({
    brandTagline: draft.brand.tagline,
    navCta: draft.navCta,
    hero: {
      headlineLine1: draft.hero.headlineLine1,
      headlineLine2: draft.hero.headlineLine2,
      description: draft.hero.description,
      primaryCta: draft.hero.primaryCta,
      secondaryCta: draft.hero.secondaryCta,
      scrollLabel: draft.hero.scrollLabel,
    },
    metrics: draft.metrics.map((m) => m.label),
    footer: draft.footer,
  });

  const handleCopyMissing = (targetLang: AdminLang) => {
    onChange({
      ...draft,
      brand: fillMissingInSlice(draft.brand, targetLang),
      navCta: fillMissingInSlice(draft.navCta, targetLang),
      hero: fillMissingInSlice(draft.hero, targetLang),
      metrics: fillMissingInSlice(draft.metrics, targetLang),
      footer: fillMissingInSlice(draft.footer, targetLang),
    });
  };

  const updateHeroLocalized = (
    field:
      | 'headlineLine1'
      | 'headlineLine2'
      | 'description'
      | 'primaryCta'
      | 'secondaryCta'
      | 'locationTag'
      | 'scrollLabel',
    value: string
  ) => {
    onChange({
      ...draft,
      hero: {
        ...draft.hero,
        [field]: { ...draft.hero[field], [lang]: value },
      },
    });
  };

  const updateMetric = (index: number, patch: Partial<MetricItem>) => {
    const nextMetrics = draft.metrics.map((m, i) => (i === index ? { ...m, ...patch } : m));
    onChange({ ...draft, metrics: nextMetrics });
  };

  const addMetric = () => {
    const nextItem: MetricItem = {
      id: `metric-${Date.now()}`,
      value: 10,
      suffix: '+',
      prefix: '',
      code: 'STAT-NEW',
      label: { tr: 'Yeni Metrik', en: 'New Metric' },
      sublabel: { tr: 'Açıklama', en: 'Description' },
    };
    onChange({ ...draft, metrics: [...draft.metrics, nextItem] });
  };

  const removeMetric = (index: number) => {
    onChange({ ...draft, metrics: draft.metrics.filter((_, i) => i !== index) });
  };

  return (
    <div className="space-y-10">
      <SectionHeader
        eyebrow="01 // GENEL & HERO"
        title="Ana Ekran, Metrikler & Site Genel Ayarları"
        description="Hero başlığı, açıklama, konum etiketi, stüdyo arka plan fotoğrafı/MP4 videosu, ana sayısal göstergeler ve Footer / Navbar CTA metinlerini düzenleyin."
        lang={lang}
        onLangChange={setLang}
        missingCounts={missingCounts}
        onCopyMissing={handleCopyMissing}
      />

      {/* Brand Tagline & Hero Copy */}
      <div className="grid gap-6 border border-[#d9d0bf]/15 p-5 sm:p-6">
        <AdminInput
          label={`Üst Etiket (${lang.toUpperCase()})`}
          value={draft.brand.tagline[lang]}
          otherLangValue={draft.brand.tagline[otherLang]}
          otherLangCode={otherLang}
          onCopyOtherLang={() =>
            onChange({
              ...draft,
              brand: {
                ...draft.brand,
                tagline: { ...draft.brand.tagline, [lang]: draft.brand.tagline[otherLang] },
              },
            })
          }
          onChange={(e) =>
            onChange({
              ...draft,
              brand: {
                ...draft.brand,
                tagline: { ...draft.brand.tagline, [lang]: e.target.value },
              },
            })
          }
        />

        <div className="grid gap-5 sm:grid-cols-2">
          <AdminInput
            label={`Ana Başlık Satır 1 (${lang.toUpperCase()})`}
            value={draft.hero.headlineLine1[lang]}
            otherLangValue={draft.hero.headlineLine1[otherLang]}
            otherLangCode={otherLang}
            onCopyOtherLang={() =>
              updateHeroLocalized('headlineLine1', draft.hero.headlineLine1[otherLang])
            }
            onChange={(e) => updateHeroLocalized('headlineLine1', e.target.value)}
          />
          <AdminInput
            label={`Ana Başlık Satır 2 (${lang.toUpperCase()})`}
            value={draft.hero.headlineLine2[lang]}
            otherLangValue={draft.hero.headlineLine2[otherLang]}
            otherLangCode={otherLang}
            onCopyOtherLang={() =>
              updateHeroLocalized('headlineLine2', draft.hero.headlineLine2[otherLang])
            }
            onChange={(e) => updateHeroLocalized('headlineLine2', e.target.value)}
          />
        </div>

        <AdminTextarea
          label={`Hero Açıklaması (${lang.toUpperCase()})`}
          rows={3}
          value={draft.hero.description[lang]}
          otherLangValue={draft.hero.description[otherLang]}
          otherLangCode={otherLang}
          onCopyOtherLang={() =>
            updateHeroLocalized('description', draft.hero.description[otherLang])
          }
          onChange={(e) => updateHeroLocalized('description', e.target.value)}
        />

        <div className="grid gap-5 sm:grid-cols-3">
          <AdminInput
            label={`Birincil Buton (${lang.toUpperCase()})`}
            value={draft.hero.primaryCta[lang]}
            otherLangValue={draft.hero.primaryCta[otherLang]}
            otherLangCode={otherLang}
            onCopyOtherLang={() =>
              updateHeroLocalized('primaryCta', draft.hero.primaryCta[otherLang])
            }
            onChange={(e) => updateHeroLocalized('primaryCta', e.target.value)}
          />
          <AdminInput
            label={`İkincil Buton (${lang.toUpperCase()})`}
            value={draft.hero.secondaryCta[lang]}
            otherLangValue={draft.hero.secondaryCta[otherLang]}
            otherLangCode={otherLang}
            onCopyOtherLang={() =>
              updateHeroLocalized('secondaryCta', draft.hero.secondaryCta[otherLang])
            }
            onChange={(e) => updateHeroLocalized('secondaryCta', e.target.value)}
          />
          <AdminInput
            label={`Aşağı Kaydır Etiketi (${lang.toUpperCase()})`}
            value={draft.hero.scrollLabel[lang]}
            otherLangValue={draft.hero.scrollLabel[otherLang]}
            otherLangCode={otherLang}
            onCopyOtherLang={() =>
              updateHeroLocalized('scrollLabel', draft.hero.scrollLabel[otherLang])
            }
            onChange={(e) => updateHeroLocalized('scrollLabel', e.target.value)}
          />
        </div>
      </div>

      {/* Hero Media Uploaders */}
      <div className="grid gap-6 border border-[#d9d0bf]/15 p-5 sm:p-6 lg:grid-cols-2">
        <MediaUploadField
          label="Hero Arka Plan Fotoğrafı (16:9)"
          hint="PNG · JPG · WebP"
          value={draft.hero.backgroundImage ?? ''}
          onChange={(url) =>
            onChange({ ...draft, hero: { ...draft.hero, backgroundImage: url } })
          }
          folder="hero"
          accept="image/*"
          aspect="16/9"
          placeholder="./images/hero/v03-hero.png"
        />

        <MediaUploadField
          label="Hero Arka Plan Videosu (Opsiyonel MP4)"
          hint="Doluysa fotoğraf yerine oynar"
          value={draft.hero.backgroundVideo ?? ''}
          onChange={(url) =>
            onChange({ ...draft, hero: { ...draft.hero, backgroundVideo: url } })
          }
          folder="hero"
          accept="video/mp4,video/webm"
          aspect="16/9"
          placeholder="https://.../hero-loop.mp4"
        />
      </div>

      {/* Metrics Band Editor */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#d9d0bf]/50">
              METRİK BANDI
            </p>
            <h3 className="mt-1 font-display text-lg font-medium text-[#ece6db]">
              Öne Çıkan Sayısal Göstergeler ({draft.metrics.length})
            </h3>
          </div>
          <AdminButton onClick={addMetric}>
            <Plus className="h-3.5 w-3.5" />
            <span>Metrik Ekle</span>
          </AdminButton>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {draft.metrics.map((metric, idx) => (
            <div key={metric.id} className="space-y-4 border border-[#d9d0bf]/15 bg-[#050505]/50 p-4">
              <div className="flex items-center justify-between border-b border-[#d9d0bf]/12 pb-2.5">
                <span className="font-mono text-[11px] text-[#d9d0bf]/55">
                  #{idx + 1} · {metric.prefix ?? ''}
                  {metric.value}
                  {metric.suffix}
                </span>
                <button
                  type="button"
                  onClick={() => removeMetric(idx)}
                  aria-label="Metriği Sil"
                  className="inline-flex h-8 w-8 items-center justify-center text-[#d9d0bf]/50 hover:text-[#ece6db] cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <AdminInput
                  label="Ön Ek"
                  placeholder="0"
                  value={metric.prefix ?? ''}
                  onChange={(e) => updateMetric(idx, { prefix: e.target.value })}
                />
                <AdminInput
                  label="Sayı"
                  type="number"
                  value={metric.value}
                  onChange={(e) => updateMetric(idx, { value: Number(e.target.value) || 0 })}
                />
                <AdminInput
                  label="Son Ek"
                  placeholder="+"
                  value={metric.suffix}
                  onChange={(e) => updateMetric(idx, { suffix: e.target.value })}
                />
              </div>

              <AdminInput
                label={`Etiket (${lang.toUpperCase()})`}
                value={metric.label[lang]}
                otherLangValue={metric.label[otherLang]}
                otherLangCode={otherLang}
                onCopyOtherLang={() =>
                  updateMetric(idx, {
                    label: { ...metric.label, [lang]: metric.label[otherLang] },
                  })
                }
                onChange={(e) =>
                  updateMetric(idx, {
                    label: { ...metric.label, [lang]: e.target.value },
                  })
                }
              />
            </div>
          ))}
        </div>
      </div>

      {/* Footer & Brand Global Settings */}
      <div className="space-y-5 border border-[#d9d0bf]/15 bg-[#050505]/40 p-5 sm:p-6">
        <div className="border-b border-[#d9d0bf]/12 pb-3">
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#d9d0bf]/50">
            FOOTER &amp; MARKA AYARLARI
          </p>
          <h3 className="mt-1 font-display text-lg font-medium text-[#ece6db]">
            Üst Menü CTA &amp; Alt Bilgi Metinleri
          </h3>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <AdminInput
            label={`Üst Menü Butonu / Nav CTA (${lang.toUpperCase()})`}
            hint="Navbar sağ üst buton"
            value={draft.navCta[lang]}
            otherLangValue={draft.navCta[otherLang]}
            otherLangCode={otherLang}
            onCopyOtherLang={() =>
              onChange({
                ...draft,
                navCta: { ...draft.navCta, [lang]: draft.navCta[otherLang] },
              })
            }
            onChange={(e) =>
              onChange({
                ...draft,
                navCta: { ...draft.navCta, [lang]: e.target.value },
              })
            }
          />

          <AdminInput
            label={`Footer Slogan (${lang.toUpperCase()})`}
            value={draft.footer.tagline[lang]}
            otherLangValue={draft.footer.tagline[otherLang]}
            otherLangCode={otherLang}
            onCopyOtherLang={() =>
              onChange({
                ...draft,
                footer: {
                  ...draft.footer,
                  tagline: { ...draft.footer.tagline, [lang]: draft.footer.tagline[otherLang] },
                },
              })
            }
            onChange={(e) =>
              onChange({
                ...draft,
                footer: {
                  ...draft.footer,
                  tagline: { ...draft.footer.tagline, [lang]: e.target.value },
                },
              })
            }
          />
        </div>

        <AdminInput
          label={`Footer Telif Metni (${lang.toUpperCase()})`}
          value={draft.footer.copyright[lang]}
          otherLangValue={draft.footer.copyright[otherLang]}
          otherLangCode={otherLang}
          onCopyOtherLang={() =>
            onChange({
              ...draft,
              footer: {
                ...draft.footer,
                copyright: {
                  ...draft.footer.copyright,
                  [lang]: draft.footer.copyright[otherLang],
                },
              },
            })
          }
          onChange={(e) =>
            onChange({
              ...draft,
              footer: {
                ...draft.footer,
                copyright: { ...draft.footer.copyright, [lang]: e.target.value },
              },
            })
          }
        />
      </div>
    </div>
  );
};
