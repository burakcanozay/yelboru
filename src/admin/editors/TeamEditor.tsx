import React, { useState } from 'react';
import { Plus, Trash2, ArrowUp, ArrowDown } from 'lucide-react';
import type { DepartmentItem, SiteData, TeamMember } from '../../data/siteData';
import {
  AdminButton,
  AdminInput,
  AdminSelect,
  SectionHeader,
  type AdminLang,
} from '../AdminFields';
import { MediaUploadField } from '../MediaUploadField';
import { countMissingInSlice, fillMissingInSlice } from '../utils/translationAudit';

interface Props {
  draft: SiteData;
  onChange: (next: SiteData) => void;
}

function makeInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'YB';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function slugifyDept(label: string): string {
  const slug = label
    .toLowerCase()
    .replace(/ğ/g, 'g')
    .replace(/ü/g, 'u')
    .replace(/ş/g, 's')
    .replace(/ı/g, 'i')
    .replace(/ö/g, 'o')
    .replace(/ç/g, 'c')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  return slug || `birim-${Date.now()}`;
}

export const TeamEditor: React.FC<Props> = ({ draft, onChange }) => {
  const [lang, setLang] = useState<AdminLang>('tr');
  const otherLang: AdminLang = lang === 'tr' ? 'en' : 'tr';
  const [deptFilter, setDeptFilter] = useState<string>('all');
  const [newDeptTr, setNewDeptTr] = useState('');
  const [newDeptEn, setNewDeptEn] = useState('');

  const departments = draft.teamSection.departments;
  const members = draft.teamSection.members;
  const assignableDepts = departments.filter((d) => d.key !== 'all');

  const missingCounts = countMissingInSlice({
    title: draft.teamSection.title,
    departments: departments.map((d) => d.label),
    members: members.map((m) => ({ role: m.role, specialty: m.specialty })),
  });

  const handleCopyMissing = (targetLang: AdminLang) => {
    onChange({
      ...draft,
      teamSection: fillMissingInSlice(draft.teamSection, targetLang),
    });
  };

  const setDepartments = (nextDepts: DepartmentItem[]) => {
    onChange({
      ...draft,
      teamSection: { ...draft.teamSection, departments: nextDepts },
    });
  };

  const setMembers = (nextMembers: TeamMember[]) => {
    onChange({
      ...draft,
      teamSection: { ...draft.teamSection, members: nextMembers },
    });
  };

  const addDepartment = () => {
    const tr = newDeptTr.trim();
    const en = newDeptEn.trim() || tr;
    if (!tr) return;
    let key = slugifyDept(tr);
    if (departments.some((d) => d.key === key)) {
      key = `${key}-${Date.now().toString().slice(-3)}`;
    }
    setDepartments([...departments, { key, label: { tr, en } }]);
    setNewDeptTr('');
    setNewDeptEn('');
  };

  const removeDepartment = (key: string) => {
    if (key === 'all') return;
    const fallbackKey = assignableDepts.find((d) => d.key !== key)?.key ?? 'management';
    const nextDepts = departments.filter((d) => d.key !== key);
    const nextMembers = members.map((m) =>
      m.department === key ? { ...m, department: fallbackKey } : m
    );
    onChange({
      ...draft,
      teamSection: { ...draft.teamSection, departments: nextDepts, members: nextMembers },
    });
    if (deptFilter === key) setDeptFilter('all');
  };

  const addMember = () => {
    const defaultDept =
      deptFilter !== 'all' ? deptFilter : assignableDepts[0]?.key ?? 'mechanical';
    const nextMember: TeamMember = {
      id: `m-${Date.now()}`,
      name: 'Yeni Ekip Üyesi',
      initials: 'YE',
      callsign: 'CREW-01',
      department: defaultDept,
      role: { tr: 'Sistem Mühendisi', en: 'Systems Engineer' },
      specialty: { tr: 'Gömülü Sistemler & Test', en: 'Embedded Systems & Testing' },
      linkedin: '',
      github: '',
      photoUrl: '',
    };
    setMembers([nextMember, ...members]);
  };

  const updateMember = (id: string, patch: Partial<TeamMember>) => {
    setMembers(members.map((m) => (m.id === id ? { ...m, ...patch } : m)));
  };

  const moveMember = (id: string, delta: -1 | 1) => {
    const idx = members.findIndex((m) => m.id === id);
    const target = idx + delta;
    if (idx < 0 || target < 0 || target >= members.length) return;
    const copy = [...members];
    const [removed] = copy.splice(idx, 1);
    copy.splice(target, 0, removed);
    setMembers(copy);
  };

  const removeMember = (id: string) => {
    setMembers(members.filter((m) => m.id !== id));
  };

  const visibleMembers =
    deptFilter === 'all' ? members : members.filter((m) => m.department === deptFilter);

  return (
    <div className="space-y-10">
      <SectionHeader
        eyebrow="05 // EKİP & ALT TAKIMLAR"
        title="Mühendislik Kadrosu & Portre Yönetimi"
        description="Yeni ekip üyesi ekleyin, 3:4 portre fotoğrafı yükleyin, alt takım atayın veya yeni alt takımlar tanımlayın."
        lang={lang}
        onLangChange={setLang}
        missingCounts={missingCounts}
        onCopyMissing={handleCopyMissing}
        action={
          <AdminButton variant="primary" onClick={addMember}>
            <Plus className="h-3.5 w-3.5" />
            <span>Yeni Üye Ekle</span>
          </AdminButton>
        }
      />

      {/* Section Title */}
      <div className="border border-[#d9d0bf]/15 p-5">
        <AdminInput
          label={`Ekip Bölümü Başlığı (${lang.toUpperCase()})`}
          value={draft.teamSection.title[lang]}
          otherLangValue={draft.teamSection.title[otherLang]}
          otherLangCode={otherLang}
          onCopyOtherLang={() =>
            onChange({
              ...draft,
              teamSection: {
                ...draft.teamSection,
                title: { ...draft.teamSection.title, [lang]: draft.teamSection.title[otherLang] },
              },
            })
          }
          onChange={(e) =>
            onChange({
              ...draft,
              teamSection: {
                ...draft.teamSection,
                title: { ...draft.teamSection.title, [lang]: e.target.value },
              },
            })
          }
        />
      </div>

      {/* Sub-Teams (Departments) Manager */}
      <div className="space-y-4 border border-[#d9d0bf]/15 p-5">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#d9d0bf]/50">
            ALT TAKIMLAR
          </p>
          <h3 className="mt-1 font-display text-base font-medium text-[#ece6db]">
            Alt Birim Kategorileri ({assignableDepts.length})
          </h3>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          {assignableDepts.map((dept) => {
            const count = members.filter((m) => m.department === dept.key).length;
            return (
              <div
                key={dept.key}
                className="flex items-end gap-2 border border-[#d9d0bf]/15 bg-[#050505] p-3"
              >
                <div className="flex-1">
                  <AdminInput
                    label={`${dept.key} (${lang.toUpperCase()}) · ${count} üye`}
                    value={dept.label[lang]}
                    otherLangValue={dept.label[otherLang]}
                    otherLangCode={otherLang}
                    onCopyOtherLang={() =>
                      setDepartments(
                        departments.map((d) =>
                          d.key === dept.key
                            ? { ...d, label: { ...d.label, [lang]: d.label[otherLang] } }
                            : d
                        )
                      )
                    }
                    onChange={(e) =>
                      setDepartments(
                        departments.map((d) =>
                          d.key === dept.key
                            ? { ...d, label: { ...d.label, [lang]: e.target.value } }
                            : d
                        )
                      )
                    }
                  />
                </div>
                <button
                  type="button"
                  onClick={() => removeDepartment(dept.key)}
                  disabled={assignableDepts.length <= 1}
                  aria-label="Alt Takımı Sil"
                  className="inline-flex h-[44px] w-[44px] shrink-0 items-center justify-center border border-[#d9d0bf]/20 text-[#d9d0bf]/60 hover:border-[#ece6db] hover:text-[#ece6db] disabled:opacity-30 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            );
          })}
        </div>

        {/* Add New Department */}
        <div className="grid gap-3 border-t border-[#d9d0bf]/12 pt-4 sm:grid-cols-12 sm:items-end">
          <div className="sm:col-span-5">
            <AdminInput
              label="Yeni Alt Takım (TR)"
              placeholder="Örn: İtki & Enerji"
              value={newDeptTr}
              onChange={(e) => setNewDeptTr(e.target.value)}
            />
          </div>
          <div className="sm:col-span-5">
            <AdminInput
              label="Yeni Alt Takım (EN)"
              placeholder="e.g. Propulsion & Power"
              value={newDeptEn}
              onChange={(e) => setNewDeptEn(e.target.value)}
            />
          </div>
          <div className="sm:col-span-2">
            <AdminButton onClick={addDepartment} className="w-full min-h-[44px]">
              <Plus className="h-3.5 w-3.5" />
              <span>Ekle</span>
            </AdminButton>
          </div>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center gap-2 border-b border-[#d9d0bf]/15 pb-3">
        {departments.map((d) => {
          const active = deptFilter === d.key;
          const count =
            d.key === 'all' ? members.length : members.filter((m) => m.department === d.key).length;
          return (
            <button
              key={d.key}
              type="button"
              onClick={() => setDeptFilter(d.key)}
              className={`min-h-[38px] border px-3 text-[11px] uppercase tracking-[0.15em] transition-colors cursor-pointer ${
                active
                  ? 'border-[#d9d0bf] bg-[#d9d0bf] font-semibold text-[#000000]'
                  : 'border-[#d9d0bf]/20 text-[#d9d0bf]/60 hover:text-[#ece6db]'
              }`}
            >
              {d.label[lang]} ({count})
            </button>
          );
        })}
      </div>

      {/* Members List */}
      <div className="space-y-5">
        {visibleMembers.map((member) => {
          const globalIndex = members.findIndex((m) => m.id === member.id);
          return (
            <div key={member.id} className="border border-[#d9d0bf]/15 bg-[#050505]/50 p-5">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-[#d9d0bf]/12 pb-3">
                <div className="flex items-center gap-3">
                  <span className="font-mono text-xs text-[#d9d0bf]/45">#{globalIndex + 1}</span>
                  <span className="font-display text-base font-medium text-[#ece6db]">
                    {member.name || 'İsimsiz Üye'}
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => moveMember(member.id, -1)}
                    disabled={globalIndex === 0}
                    aria-label="Yukarı Taşı"
                    className="inline-flex h-9 w-9 items-center justify-center border border-[#d9d0bf]/20 text-[#d9d0bf]/70 hover:text-[#ece6db] disabled:opacity-30 cursor-pointer"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveMember(member.id, 1)}
                    disabled={globalIndex === members.length - 1}
                    aria-label="Aşağı Taşı"
                    className="inline-flex h-9 w-9 items-center justify-center border border-[#d9d0bf]/20 text-[#d9d0bf]/70 hover:text-[#ece6db] disabled:opacity-30 cursor-pointer"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => removeMember(member.id)}
                    aria-label="Üyeyi Sil"
                    className="inline-flex h-9 w-9 items-center justify-center border border-[#d9d0bf]/20 text-[#d9d0bf]/60 hover:border-[#ece6db] hover:text-[#ece6db] cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div className="grid gap-6 lg:grid-cols-12">
                <div className="lg:col-span-4">
                  <MediaUploadField
                    label="Üye Fotoğrafı (3:4 Portre)"
                    hint="Oto. boyutlandırılır"
                    value={member.photoUrl ?? ''}
                    onChange={(url) => updateMember(member.id, { photoUrl: url })}
                    folder="team"
                    accept="image/*"
                    aspect="3/4"
                    placeholder="./images/team/ad-soyad.jpg"
                  />
                </div>

                <div className="space-y-4 lg:col-span-8">
                  <div className="grid gap-4 sm:grid-cols-3">
                    <div className="sm:col-span-2">
                      <AdminInput
                        label="Ad Soyad"
                        value={member.name}
                        onChange={(e) => {
                          const nextName = e.target.value;
                          updateMember(member.id, {
                            name: nextName,
                            initials: makeInitials(nextName),
                          });
                        }}
                      />
                    </div>
                    <AdminInput
                      label="Monogram"
                      maxLength={3}
                      value={member.initials}
                      onChange={(e) =>
                        updateMember(member.id, { initials: e.target.value.toUpperCase() })
                      }
                    />
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <AdminSelect
                      label="Alt Takım"
                      value={member.department}
                      onChange={(e) => updateMember(member.id, { department: e.target.value })}
                    >
                      {assignableDepts.map((d) => (
                        <option key={d.key} value={d.key} className="bg-[#000000]">
                          {d.label[lang]}
                        </option>
                      ))}
                    </AdminSelect>

                    <AdminInput
                      label={`Görev / Rol (${lang.toUpperCase()})`}
                      value={member.role[lang]}
                      otherLangValue={member.role[otherLang]}
                      otherLangCode={otherLang}
                      onCopyOtherLang={() =>
                        updateMember(member.id, {
                          role: { ...member.role, [lang]: member.role[otherLang] },
                        })
                      }
                      onChange={(e) =>
                        updateMember(member.id, {
                          role: { ...member.role, [lang]: e.target.value },
                        })
                      }
                    />
                  </div>

                  <AdminInput
                    label={`Uzmanlık Alanı (${lang.toUpperCase()})`}
                    value={member.specialty[lang]}
                    otherLangValue={member.specialty[otherLang]}
                    otherLangCode={otherLang}
                    onCopyOtherLang={() =>
                      updateMember(member.id, {
                        specialty: { ...member.specialty, [lang]: member.specialty[otherLang] },
                      })
                    }
                    onChange={(e) =>
                      updateMember(member.id, {
                        specialty: { ...member.specialty, [lang]: e.target.value },
                      })
                    }
                  />

                  <div className="grid gap-4 sm:grid-cols-2">
                    <AdminInput
                      label="LinkedIn URL"
                      placeholder="https://linkedin.com/in/..."
                      value={member.linkedin}
                      onChange={(e) => updateMember(member.id, { linkedin: e.target.value })}
                    />
                    <AdminInput
                      label="GitHub URL (Opsiyonel)"
                      placeholder="https://github.com/..."
                      value={member.github ?? ''}
                      onChange={(e) => updateMember(member.id, { github: e.target.value })}
                    />
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
