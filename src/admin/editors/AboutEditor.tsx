import React, { useState } from 'react';
import { Plus, Trash2, ArrowUp, ArrowDown } from 'lucide-react';
import type { MilestoneItem, SiteData } from '../../data/siteData';
import {
  AdminButton,
  AdminInput,
  AdminTextarea,
  SectionHeader,
  type AdminLang,
} from '../AdminFields';
import { countMissingInSlice, fillMissingInSlice } from '../utils/translationAudit';

interface Props {
  draft: SiteData;
  onChange: (next: SiteData) => void;
}

export const AboutEditor: React.FC<Props> = ({ draft, onChange }) => {
  const [lang, setLang] = useState<AdminLang>('tr');
  const otherLang: AdminLang = lang === 'tr' ? 'en' : 'tr';

  const milestones = draft.about.milestones;

  const missingCounts = countMissingInSlice({
    title: draft.about.title,
    lead: draft.about.lead,
    story: draft.about.story,
    milestones: milestones.map((m) => ({ title: m.title, detail: m.detail })),
  });

  const handleCopyMissing = (targetLang: AdminLang) => {
    onChange({
      ...draft,
      about: fillMissingInSlice(draft.about, targetLang),
    });
  };

  const setMilestones = (next: MilestoneItem[]) => {
    onChange({ ...draft, about: { ...draft.about, milestones: next } });
  };

  const addMilestone = () => {
    setMilestones([
      ...milestones,
      {
        year: String(new Date().getFullYear()),
        title: { tr: 'Yeni Kilometre Taşı', en: 'New Milestone' },
        detail: { tr: 'Kısa teknik özet...', en: 'Short technical summary...' },
      },
    ]);
  };

  const moveMilestone = (idx: number, delta: -1 | 1) => {
    const target = idx + delta;
    if (target < 0 || target >= milestones.length) return;
    const copy = [...milestones];
    const [removed] = copy.splice(idx, 1);
    copy.splice(target, 0, removed);
    setMilestones(copy);
  };

  return (
    <div className="space-y-10">
      <SectionHeader
        eyebrow="03 // HAKKIMIZDA & KRONOLOJİ"
        title="Hikaye & Mühendislik Kronolojisi"
        description="Takım manifestosu, ana tanıtım metni ve 2021–2026 kronoloji kayıtlarını güncelleyin."
        lang={lang}
        onLangChange={setLang}
        missingCounts={missingCounts}
        onCopyMissing={handleCopyMissing}
      />

      <div className="space-y-5 border border-[#d9d0bf]/15 p-5 sm:p-6">
        <AdminInput
          label={`Bölüm Başlığı (${lang.toUpperCase()})`}
          value={draft.about.title[lang]}
          otherLangValue={draft.about.title[otherLang]}
          otherLangCode={otherLang}
          onCopyOtherLang={() =>
            onChange({
              ...draft,
              about: {
                ...draft.about,
                title: { ...draft.about.title, [lang]: draft.about.title[otherLang] },
              },
            })
          }
          onChange={(e) =>
            onChange({
              ...draft,
              about: { ...draft.about, title: { ...draft.about.title, [lang]: e.target.value } },
            })
          }
        />

        <AdminTextarea
          label={`Giriş Paragrafı (${lang.toUpperCase()})`}
          rows={3}
          value={draft.about.lead[lang]}
          otherLangValue={draft.about.lead[otherLang]}
          otherLangCode={otherLang}
          onCopyOtherLang={() =>
            onChange({
              ...draft,
              about: {
                ...draft.about,
                lead: { ...draft.about.lead, [lang]: draft.about.lead[otherLang] },
              },
            })
          }
          onChange={(e) =>
            onChange({
              ...draft,
              about: { ...draft.about, lead: { ...draft.about.lead, [lang]: e.target.value } },
            })
          }
        />

        <AdminTextarea
          label={`Detay Hikaye (${lang.toUpperCase()})`}
          rows={4}
          value={draft.about.story[lang]}
          otherLangValue={draft.about.story[otherLang]}
          otherLangCode={otherLang}
          onCopyOtherLang={() =>
            onChange({
              ...draft,
              about: {
                ...draft.about,
                story: { ...draft.about.story, [lang]: draft.about.story[otherLang] },
              },
            })
          }
          onChange={(e) =>
            onChange({
              ...draft,
              about: { ...draft.about, story: { ...draft.about.story, [lang]: e.target.value } },
            })
          }
        />
      </div>

      {/* Milestones */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#d9d0bf]/50">
              KRONOLOJİ
            </p>
            <h3 className="mt-1 font-display text-lg font-medium text-[#ece6db]">
              Kilometre Taşları ({milestones.length})
            </h3>
          </div>
          <AdminButton onClick={addMilestone}>
            <Plus className="h-3.5 w-3.5" />
            <span>Dönem Ekle</span>
          </AdminButton>
        </div>

        <div className="space-y-3">
          {milestones.map((item, idx) => (
            <div key={`${item.year}-${idx}`} className="border border-[#d9d0bf]/15 bg-[#050505]/50 p-4">
              <div className="mb-3 flex items-center justify-between border-b border-[#d9d0bf]/12 pb-2.5">
                <span className="font-mono text-xs text-[#d9d0bf]">{item.year || 'YIL'}</span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => moveMilestone(idx, -1)}
                    disabled={idx === 0}
                    className="inline-flex h-8 w-8 items-center justify-center border border-[#d9d0bf]/20 text-[#d9d0bf]/70 hover:text-[#ece6db] disabled:opacity-30 cursor-pointer"
                    aria-label="Yukarı Taşı"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveMilestone(idx, 1)}
                    disabled={idx === milestones.length - 1}
                    className="inline-flex h-8 w-8 items-center justify-center border border-[#d9d0bf]/20 text-[#d9d0bf]/70 hover:text-[#ece6db] disabled:opacity-30 cursor-pointer"
                    aria-label="Aşağı Taşı"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setMilestones(milestones.filter((_, i) => i !== idx))}
                    className="inline-flex h-8 w-8 items-center justify-center border border-[#d9d0bf]/20 text-[#d9d0bf]/60 hover:text-[#ece6db] cursor-pointer"
                    aria-label="Dönemi Sil"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-12">
                <div className="sm:col-span-3">
                  <AdminInput
                    label="Yıl"
                    value={item.year}
                    onChange={(e) =>
                      setMilestones(
                        milestones.map((m, i) => (i === idx ? { ...m, year: e.target.value } : m))
                      )
                    }
                  />
                </div>
                <div className="sm:col-span-9">
                  <AdminInput
                    label={`Başlık (${lang.toUpperCase()})`}
                    value={item.title[lang]}
                    otherLangValue={item.title[otherLang]}
                    otherLangCode={otherLang}
                    onCopyOtherLang={() =>
                      setMilestones(
                        milestones.map((m, i) =>
                          i === idx ? { ...m, title: { ...m.title, [lang]: m.title[otherLang] } } : m
                        )
                      )
                    }
                    onChange={(e) =>
                      setMilestones(
                        milestones.map((m, i) =>
                          i === idx ? { ...m, title: { ...m.title, [lang]: e.target.value } } : m
                        )
                      )
                    }
                  />
                </div>
                <div className="sm:col-span-12">
                  <AdminTextarea
                    label={`Detay (${lang.toUpperCase()})`}
                    rows={2}
                    value={item.detail[lang]}
                    otherLangValue={item.detail[otherLang]}
                    otherLangCode={otherLang}
                    onCopyOtherLang={() =>
                      setMilestones(
                        milestones.map((m, i) =>
                          i === idx
                            ? { ...m, detail: { ...m.detail, [lang]: m.detail[otherLang] } }
                            : m
                        )
                      )
                    }
                    onChange={(e) =>
                      setMilestones(
                        milestones.map((m, i) =>
                          i === idx
                            ? { ...m, detail: { ...m.detail, [lang]: e.target.value } }
                            : m
                        )
                      )
                    }
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
