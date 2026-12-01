import React, { useRef, useState } from 'react';
import { Plus, Trash2, Upload } from 'lucide-react';
import type { AircraftProject, AircraftSpec, SiteData } from '../../data/siteData';
import { uploadMediaFile } from '../../lib/mediaUpload';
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

export const ProjectsEditor: React.FC<Props> = ({ draft, onChange }) => {
  const [lang, setLang] = useState<AdminLang>('tr');
  const otherLang: AdminLang = lang === 'tr' ? 'en' : 'tr';
  const [selectedId, setSelectedId] = useState<string>(draft.aircraft[0]?.id ?? '');
  const [uploadingGallery, setUploadingGallery] = useState(false);
  const galleryFileRef = useRef<HTMLInputElement>(null);

  const aircraftList = draft.aircraft;
  const active = aircraftList.find((a) => a.id === selectedId) ?? aircraftList[0];

  const missingCounts = countMissingInSlice(
    aircraftList.map((a) => ({
      category: a.category,
      status: a.status,
      missionDescription: a.missionDescription,
      highlights: a.highlights,
      specs: a.specs.map((s) => s.label),
    }))
  );

  const handleCopyMissing = (targetLang: AdminLang) => {
    onChange({
      ...draft,
      aircraft: fillMissingInSlice(draft.aircraft, targetLang),
    });
  };

  const setAircraftList = (next: AircraftProject[]) => {
    onChange({ ...draft, aircraft: next });
  };

  const updateActive = (patch: Partial<AircraftProject>) => {
    if (!active) return;
    setAircraftList(aircraftList.map((a) => (a.id === active.id ? { ...a, ...patch } : a)));
  };

  const addAircraft = () => {
    const newId = `vtol-${Date.now()}`;
    const created: AircraftProject = {
      id: newId,
      code: 'V-04',
      name: 'YELBÖRÜ V-04',
      nickname: 'YENİ PLATFORM',
      category: { tr: 'Hibrit VTOL İHA', en: 'Hybrid VTOL UAV' },
      schematicType: 'quadplane',
      renderImage: '',
      galleryImages: [],
      status: { tr: 'Ar-Ge', en: 'R&D' },
      statusVariant: 'rd',
      year: String(new Date().getFullYear()),
      tagline: { tr: 'Yeni nesil otonom platform', en: 'Next-gen autonomous platform' },
      missionDescription: {
        tr: 'Platformun görev profili ve tasarım amacını buraya yazın.',
        en: 'Describe the mission profile and engineering purpose here.',
      },
      highlights: [
        { tr: 'Özgün karbon fiber kompozit gövde', en: 'Custom carbon fiber composite airframe' },
      ],
      specs: [
        { key: 'wingspan', label: { tr: 'Kanat Açıklığı', en: 'Wingspan' }, value: '2.50', unit: 'm' },
        { key: 'mtow', label: { tr: 'MTOW', en: 'MTOW' }, value: '12.0', unit: 'kg' },
        { key: 'endurance', label: { tr: 'Uçuş Süresi', en: 'Endurance' }, value: '90', unit: 'dk' },
        { key: 'cruise', label: { tr: 'Seyir Hızı', en: 'Cruise Speed' }, value: '85', unit: 'km/s' },
        { key: 'range', label: { tr: 'Menzil', en: 'Range' }, value: '40', unit: 'km' },
        { key: 'propulsion', label: { tr: 'İtki Sistemi', en: 'Propulsion' }, value: '4× VTOL + 1× Pusher' },
      ],
      telemetrySummary: {
        cruiseAlt: '150 m AGL',
        datalink: '900 MHz Telemetry',
        autonomy: 'PX4 + ROS2',
      },
    };
    setAircraftList([...aircraftList, created]);
    setSelectedId(newId);
  };

  const deleteActive = () => {
    if (!active || aircraftList.length <= 1) return;
    const remaining = aircraftList.filter((a) => a.id !== active.id);
    setAircraftList(remaining);
    setSelectedId(remaining[0]?.id ?? '');
  };

  const handleUploadGalleryImage = async (files: FileList | null) => {
    if (!files || !active) return;
    setUploadingGallery(true);
    try {
      const uploaded: string[] = [];
      for (const file of Array.from(files)) {
        const res = await uploadMediaFile(file, 'aircraft');
        uploaded.push(res.url);
      }
      updateActive({ galleryImages: [...(active.galleryImages ?? []), ...uploaded] });
    } finally {
      setUploadingGallery(false);
    }
  };

  const updateSpec = (idx: number, patch: Partial<AircraftSpec>) => {
    if (!active) return;
    const nextSpecs = active.specs.map((s, i) => (i === idx ? { ...s, ...patch } : s));
    updateActive({ specs: nextSpecs });
  };

  return (
    <div className="space-y-8">
      <SectionHeader
        eyebrow="06 // VTOL & DRONE PROJELERİ"
        title="Hava Aracı Filosu & Teknik Şartname"
        description="Yeni platform ekleyin, teknik değerleri (Kanat Açıklığı, MTOW, Uçuş Süresi, Seyir Hızı, Menzil, İtki Sistemi) ve stüdyo/galeri görsellerini yönetin."
        lang={lang}
        onLangChange={setLang}
        missingCounts={missingCounts}
        onCopyMissing={handleCopyMissing}
        action={
          <AdminButton variant="primary" onClick={addAircraft}>
            <Plus className="h-3.5 w-3.5" />
            <span>Yeni Araç Ekle</span>
          </AdminButton>
        }
      />

      {/* Vehicle Selector Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#d9d0bf]/15 pb-4">
        <div className="flex flex-wrap gap-2">
          {aircraftList.map((vehicle) => {
            const isSelected = active?.id === vehicle.id;
            return (
              <button
                key={vehicle.id}
                type="button"
                onClick={() => setSelectedId(vehicle.id)}
                className={`min-h-[40px] border px-4 text-xs uppercase tracking-[0.16em] transition-colors cursor-pointer ${
                  isSelected
                    ? 'border-[#d9d0bf] bg-[#d9d0bf] font-semibold text-[#000000]'
                    : 'border-[#d9d0bf]/20 text-[#d9d0bf]/65 hover:text-[#ece6db]'
                }`}
              >
                {vehicle.code} · {vehicle.nickname}
              </button>
            );
          })}
        </div>

        {active && aircraftList.length > 1 && (
          <AdminButton variant="danger" onClick={deleteActive}>
            <Trash2 className="h-3.5 w-3.5" />
            <span>Bu Aracı Sil</span>
          </AdminButton>
        )}
      </div>

      {active && (
        <div className="space-y-8">
          <div className="grid gap-5 border border-[#d9d0bf]/15 p-5 sm:grid-cols-2 lg:grid-cols-4">
            <AdminInput
              label="Kod"
              value={active.code}
              onChange={(e) => updateActive({ code: e.target.value })}
            />
            <AdminInput
              label="Platform Adı"
              value={active.name}
              onChange={(e) => updateActive({ name: e.target.value })}
            />
            <AdminInput
              label="Kod Adı (Nickname)"
              value={active.nickname}
              onChange={(e) => updateActive({ nickname: e.target.value })}
            />
            <AdminInput
              label="Yıl"
              value={active.year}
              onChange={(e) => updateActive({ year: e.target.value })}
            />

            <AdminSelect
              label="CAD Şema Tipi"
              value={active.schematicType}
              onChange={(e) =>
                updateActive({
                  schematicType: e.target.value as AircraftProject['schematicType'],
                })
              }
            >
              <option value="quadplane" className="bg-[#000000]">
                QuadPlane VTOL
              </option>
              <option value="tiltrotor" className="bg-[#000000]">
                Tilt-Rotor VTOL
              </option>
              <option value="hexacopter" className="bg-[#000000]">
                Tactical Hexacopter
              </option>
            </AdminSelect>

            <AdminInput
              label={`Kategori (${lang.toUpperCase()})`}
              value={active.category[lang]}
              otherLangValue={active.category[otherLang]}
              otherLangCode={otherLang}
              onCopyOtherLang={() =>
                updateActive({
                  category: { ...active.category, [lang]: active.category[otherLang] },
                })
              }
              onChange={(e) =>
                updateActive({ category: { ...active.category, [lang]: e.target.value } })
              }
            />

            <AdminInput
              label={`Durum (${lang.toUpperCase()})`}
              value={active.status[lang]}
              otherLangValue={active.status[otherLang]}
              otherLangCode={otherLang}
              onCopyOtherLang={() =>
                updateActive({
                  status: { ...active.status, [lang]: active.status[otherLang] },
                })
              }
              onChange={(e) =>
                updateActive({ status: { ...active.status, [lang]: e.target.value } })
              }
            />

            <AdminInput
              label="Otonomi Yazılımı"
              value={active.telemetrySummary.autonomy}
              onChange={(e) =>
                updateActive({
                  telemetrySummary: { ...active.telemetrySummary, autonomy: e.target.value },
                })
              }
            />
          </div>

          <div className="grid gap-6 border border-[#d9d0bf]/15 p-5 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <MediaUploadField
                label="Ana Stüdyo Render / Fotoğraf (16:9)"
                value={active.renderImage ?? ''}
                onChange={(url) => updateActive({ renderImage: url })}
                folder="aircraft"
                accept="image/*"
                aspect="16/9"
                placeholder="./images/aircraft/v03-bozkurt.png"
              />
            </div>

            <div className="space-y-3 lg:col-span-6">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10.5px] font-medium uppercase tracking-[0.18em] text-[#d9d0bf]/60">
                  Ek Galeri Fotoğrafları ({active.galleryImages?.length ?? 0})
                </span>
                <input
                  ref={galleryFileRef}
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  onChange={(e) => {
                    void handleUploadGalleryImage(e.target.files);
                    e.target.value = '';
                  }}
                />
                <AdminButton
                  onClick={() => galleryFileRef.current?.click()}
                  disabled={uploadingGallery}
                >
                  <Upload className="h-3.5 w-3.5" />
                  <span>{uploadingGallery ? 'Yükleniyor...' : 'Fotoğraf Ekle'}</span>
                </AdminButton>
              </div>

              {(active.galleryImages ?? []).length === 0 ? (
                <div className="flex aspect-[16/9] items-center justify-center border border-dashed border-[#d9d0bf]/20 text-xs text-[#d9d0bf]/45">
                  Ek açı fotoğrafı yüklenmedi.
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {(active.galleryImages ?? []).map((imgUrl, idx) => (
                    <div
                      key={`${imgUrl}-${idx}`}
                      className="group relative aspect-[16/10] overflow-hidden border border-[#d9d0bf]/20 bg-[#050505]"
                    >
                      <img
                        src={imgUrl}
                        alt={`Ek görünüm ${idx + 1}`}
                        className="media-editorial h-full w-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          updateActive({
                            galleryImages: (active.galleryImages ?? []).filter((_, i) => i !== idx),
                          })
                        }
                        aria-label="Fotoğrafı Kaldır"
                        className="absolute right-1.5 top-1.5 inline-flex h-8 w-8 items-center justify-center bg-[#000000]/85 text-[#d9d0bf] hover:bg-[#d9d0bf] hover:text-[#000000] cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="space-y-5 border border-[#d9d0bf]/15 p-5">
            <AdminTextarea
              label={`Görev Profili (${lang.toUpperCase()})`}
              rows={3}
              value={active.missionDescription[lang]}
              otherLangValue={active.missionDescription[otherLang]}
              otherLangCode={otherLang}
              onCopyOtherLang={() =>
                updateActive({
                  missionDescription: {
                    ...active.missionDescription,
                    [lang]: active.missionDescription[otherLang],
                  },
                })
              }
              onChange={(e) =>
                updateActive({
                  missionDescription: { ...active.missionDescription, [lang]: e.target.value },
                })
              }
            />

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[10.5px] font-medium uppercase tracking-[0.18em] text-[#d9d0bf]/60">
                  Öne Çıkan Özellikler ({lang.toUpperCase()})
                </span>
                <AdminButton
                  onClick={() =>
                    updateActive({
                      highlights: [
                        ...active.highlights,
                        { tr: 'Yeni mühendislik özelliği', en: 'New engineering highlight' },
                      ],
                    })
                  }
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Madde Ekle</span>
                </AdminButton>
              </div>

              <div className="space-y-2.5">
                {active.highlights.map((hl, idx) => (
                  <div key={idx} className="flex items-end gap-2">
                    <div className="flex-1">
                      <AdminInput
                        label={`Madde ${idx + 1} (${lang.toUpperCase()})`}
                        value={hl[lang]}
                        otherLangValue={hl[otherLang]}
                        otherLangCode={otherLang}
                        onCopyOtherLang={() =>
                          updateActive({
                            highlights: active.highlights.map((item, i) =>
                              i === idx ? { ...item, [lang]: item[otherLang] } : item
                            ),
                          })
                        }
                        onChange={(e) =>
                          updateActive({
                            highlights: active.highlights.map((item, i) =>
                              i === idx ? { ...item, [lang]: e.target.value } : item
                            ),
                          })
                        }
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        updateActive({
                          highlights: active.highlights.filter((_, i) => i !== idx),
                        })
                      }
                      aria-label="Maddeyi Sil"
                      className="inline-flex h-[44px] w-[44px] shrink-0 items-center justify-center border border-[#d9d0bf]/20 text-[#d9d0bf]/60 hover:text-[#ece6db] cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-4 border border-[#d9d0bf]/15 p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#d9d0bf]/50">
                  TEKNİK ŞARTNAME
                </p>
                <h3 className="mt-1 font-display text-base font-medium text-[#ece6db]">
                  Performans &amp; Donanım Değerleri
                </h3>
              </div>
              <AdminButton
                onClick={() =>
                  updateActive({
                    specs: [
                      ...active.specs,
                      {
                        key: `spec-${Date.now()}`,
                        label: { tr: 'Yeni Özellik', en: 'New Spec' },
                        value: '0',
                        unit: '',
                      },
                    ],
                  })
                }
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Satır Ekle</span>
              </AdminButton>
            </div>

            <div className="space-y-3">
              {active.specs.map((spec, idx) => (
                <div
                  key={`${spec.key}-${idx}`}
                  className="grid gap-3 border border-[#d9d0bf]/12 bg-[#050505] p-3 sm:grid-cols-12 sm:items-end"
                >
                  <div className="sm:col-span-5">
                    <AdminInput
                      label={`Özellik Adı (${lang.toUpperCase()})`}
                      value={spec.label[lang]}
                      otherLangValue={spec.label[otherLang]}
                      otherLangCode={otherLang}
                      onCopyOtherLang={() =>
                        updateSpec(idx, {
                          label: { ...spec.label, [lang]: spec.label[otherLang] },
                        })
                      }
                      onChange={(e) =>
                        updateSpec(idx, { label: { ...spec.label, [lang]: e.target.value } })
                      }
                    />
                  </div>
                  <div className="sm:col-span-4">
                    <AdminInput
                      label="Değer"
                      value={spec.value}
                      onChange={(e) => updateSpec(idx, { value: e.target.value })}
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <AdminInput
                      label="Birim"
                      placeholder="m / kg / dk"
                      value={spec.unit ?? ''}
                      onChange={(e) => updateSpec(idx, { unit: e.target.value })}
                    />
                  </div>
                  <div className="flex justify-end sm:col-span-1">
                    <button
                      type="button"
                      onClick={() =>
                        updateActive({ specs: active.specs.filter((_, i) => i !== idx) })
                      }
                      aria-label="Özelliği Sil"
                      className="inline-flex h-[44px] w-[44px] items-center justify-center border border-[#d9d0bf]/20 text-[#d9d0bf]/60 hover:text-[#ece6db] cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="grid gap-4 border-t border-[#d9d0bf]/12 pt-4 sm:grid-cols-2">
              <AdminInput
                label="Seyir İrtifası"
                value={active.telemetrySummary.cruiseAlt}
                onChange={(e) =>
                  updateActive({
                    telemetrySummary: { ...active.telemetrySummary, cruiseAlt: e.target.value },
                  })
                }
              />
              <AdminInput
                label="Haberleşme (Datalink)"
                value={active.telemetrySummary.datalink}
                onChange={(e) =>
                  updateActive({
                    telemetrySummary: { ...active.telemetrySummary, datalink: e.target.value },
                  })
                }
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
