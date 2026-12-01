import React, { useEffect, useState } from 'react';
import { Linkedin, Github } from 'lucide-react';
import { t, type DepartmentKey } from '../data/siteData';
import { useLanguage } from '../context/LanguageContext';
import { useSiteData } from '../context/SiteDataContext';
import { ScrollReveal } from './ScrollReveal';

export const TeamSection: React.FC = () => {
  const { lang } = useLanguage();
  const { data } = useSiteData();
  const [activeDept, setActiveDept] = useState<DepartmentKey>('all');
  const [failedPhotos, setFailedPhotos] = useState<Record<string, boolean>>({});

  const departments = data.teamSection.departments;
  const members = data.teamSection.members;

  useEffect(() => {
    if (activeDept !== 'all' && !departments.some((d) => d.key === activeDept)) {
      setActiveDept('all');
    }
  }, [activeDept, departments]);

  const getDepartmentLabel = (deptKey: string): string => {
    const found = departments.find((d) => d.key === deptKey);
    return found ? t(found.label, lang) : deptKey;
  };

  const filteredMembers =
    activeDept === 'all' ? members : members.filter((m) => m.department === activeDept);

  return (
    <section
      id="ekip"
      className="border-t border-[#d9d0bf]/15 bg-[#000000] py-16 sm:py-24 lg:py-32"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <ScrollReveal>
          <div className="flex flex-col justify-between gap-6 sm:gap-8 lg:flex-row lg:items-end">
            <div className="min-w-0 max-w-2xl">
              <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#d9d0bf]/50">
                {lang === 'tr' ? 'Kadro' : 'The Crew'}
              </p>
              <h2 className="mt-4 break-words font-display text-[28px] font-medium leading-[1.12] tracking-[-0.03em] text-[#ece6db] sm:text-4xl lg:text-[44px]">
                {t(data.teamSection.title, lang)}
              </h2>
            </div>

            <div
              role="tablist"
              aria-label="Ekip Alt Birim Filtresi"
              className="no-scrollbar tab-scroll-mask flex max-w-full flex-nowrap gap-6 overflow-x-auto whitespace-nowrap border-b border-[#d9d0bf]/15 pr-6 sm:pr-0"
            >
              {departments.map((dept) => {
                const isSelected = activeDept === dept.key;
                const count =
                  dept.key === 'all'
                    ? members.length
                    : members.filter((m) => m.department === dept.key).length;

                return (
                  <button
                    key={dept.key}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setActiveDept(dept.key)}
                    className={`relative inline-flex min-h-[44px] shrink-0 items-center pb-2 text-xs font-medium uppercase tracking-[0.16em] transition-colors duration-200 cursor-pointer touch-manipulation ${
                      isSelected
                        ? 'text-[#ece6db]'
                        : 'text-[#d9d0bf]/45 hover:text-[#d9d0bf]'
                    }`}
                  >
                    <span>{t(dept.label, lang)}</span>
                    <span className="ml-1.5 font-mono tabular-nums text-[10px] text-[#d9d0bf]/45">
                      {count}
                    </span>
                    {isSelected && (
                      <span className="absolute inset-x-0 bottom-[-1px] h-[2px] bg-[#d9d0bf]" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </ScrollReveal>

        {/* Compact 2-Column Mobile -> 4-Column Desktop Frameless Editorial Portrait Gallery */}
        <div
          key={activeDept}
          className="tab-fade-in mt-10 grid grid-cols-2 gap-x-4 gap-y-10 sm:mt-16 sm:gap-x-8 sm:gap-y-14 lg:grid-cols-4"
        >
          {filteredMembers.map((member, idx) => {
            const hasPhoto = Boolean(member.photoUrl?.trim()) && !failedPhotos[member.id];

            return (
              <ScrollReveal key={member.id} delayMs={(idx % 4) * 55}>
                <article className="group min-w-0">
                  <div className="relative aspect-[3/4] w-full overflow-hidden border border-[#d9d0bf]/15 bg-[#060606]">
                    {hasPhoto && member.photoUrl ? (
                      <>
                        <img
                          src={member.photoUrl}
                          alt={member.name}
                          loading="lazy"
                          decoding="async"
                          onError={() =>
                            setFailedPhotos((prev) => ({ ...prev, [member.id]: true }))
                          }
                          className="media-editorial h-full w-full object-cover"
                        />
                        <div
                          aria-hidden="true"
                          className="media-vignette pointer-events-none absolute inset-0"
                        />
                      </>
                    ) : (
                      <div className="relative flex h-full w-full flex-col justify-between p-3.5 sm:p-5">
                        <span className="truncate text-[9.5px] uppercase tracking-[0.16em] text-[#d9d0bf]/45 sm:text-[11px] sm:tracking-[0.2em]">
                          {getDepartmentLabel(member.department)}
                        </span>

                        <div className="flex flex-1 items-center justify-center">
                          <span className="font-display text-3xl font-light tracking-[0.06em] text-[#ece6db]/85 sm:text-5xl">
                            {member.initials}
                          </span>
                        </div>

                        <div className="h-px w-6 bg-[#d9d0bf]/25 sm:w-8" />
                      </div>
                    )}
                  </div>

                  <div className="mt-3 border-b border-[#d9d0bf]/15 pb-3 sm:mt-4 sm:pb-4">
                    <div className="min-w-0">
                      <h3 className="truncate font-display text-sm font-medium text-[#ece6db] sm:text-base">
                        {member.name}
                      </h3>
                      <p className="mt-0.5 line-clamp-2 text-[11px] leading-snug text-[#d9d0bf]/70 sm:text-xs">
                        {t(member.role, lang)}
                      </p>
                    </div>

                    <div className="mt-2 flex items-center gap-1 -ml-2">
                      {member.linkedin?.trim() && (
                        <a
                          href={member.linkedin}
                          target="_blank"
                          rel="noreferrer"
                          aria-label={`${member.name} LinkedIn`}
                          className="inline-flex h-10 w-10 items-center justify-center text-[#d9d0bf]/50 transition-colors duration-200 hover:text-[#ece6db] touch-manipulation"
                        >
                          <Linkedin className="h-3.5 w-3.5" />
                        </a>
                      )}
                      {member.github?.trim() && (
                        <a
                          href={member.github}
                          target="_blank"
                          rel="noreferrer"
                          aria-label={`${member.name} GitHub`}
                          className="inline-flex h-10 w-10 items-center justify-center text-[#d9d0bf]/50 transition-colors duration-200 hover:text-[#ece6db] touch-manipulation"
                        >
                          <Github className="h-3.5 w-3.5" />
                        </a>
                      )}
                    </div>
                  </div>
                </article>
              </ScrollReveal>
            );
          })}
        </div>
      </div>
    </section>
  );
};
