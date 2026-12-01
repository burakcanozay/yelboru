import React, { useState } from 'react';
import { Plus, Trash2, RefreshCw, Mail, MailOpen } from 'lucide-react';
import type { ContactMessage, SiteData } from '../../data/siteData';
import {
  AdminButton,
  AdminInput,
  SectionHeader,
  type AdminLang,
} from '../AdminFields';
import { countMissingInSlice, fillMissingInSlice } from '../utils/translationAudit';

interface Props {
  draft: SiteData;
  onChange: (next: SiteData) => void;
  messages: ContactMessage[];
  loadingMessages: boolean;
  onRefreshMessages: () => void;
  onToggleRead: (id: string, read: boolean) => void;
  onDeleteMessage: (id: string) => void;
}

const subjectLabels: Record<ContactMessage['subject'], string> = {
  sponsorship: 'Sponsorluk',
  membership: 'Ekibe Katılım',
  general: 'Genel / Teknik',
};

export const ContactMessagesEditor: React.FC<Props> = ({
  draft,
  onChange,
  messages,
  loadingMessages,
  onRefreshMessages,
  onToggleRead,
  onDeleteMessage,
}) => {
  const [lang, setLang] = useState<AdminLang>('tr');
  const otherLang: AdminLang = lang === 'tr' ? 'en' : 'tr';
  const [msgFilter, setMsgFilter] = useState<'all' | 'unread' | 'read'>('all');

  const missingCounts = countMissingInSlice({
    shortLocation: draft.contactSection.info.shortLocation,
  });

  const handleCopyMissing = (targetLang: AdminLang) => {
    onChange({
      ...draft,
      contactSection: {
        ...draft.contactSection,
        info: {
          ...draft.contactSection.info,
          shortLocation: fillMissingInSlice(draft.contactSection.info.shortLocation, targetLang),
        },
      },
    });
  };

  const unreadCount = messages.filter((m) => !m.read).length;
  const visibleMessages =
    msgFilter === 'all'
      ? messages
      : msgFilter === 'unread'
        ? messages.filter((m) => !m.read)
        : messages.filter((m) => m.read);

  const socials = draft.contactSection.socials;

  const updateSocial = (idx: number, patch: Partial<(typeof socials)[number]>) => {
    onChange({
      ...draft,
      contactSection: {
        ...draft.contactSection,
        socials: socials.map((s, i) => (i === idx ? { ...s, ...patch } : s)),
      },
    });
  };

  const addSocial = () => {
    onChange({
      ...draft,
      contactSection: {
        ...draft.contactSection,
        socials: [...socials, { name: 'X / Twitter', handle: '@yelboru', url: 'https://' }],
      },
    });
  };

  return (
    <div className="space-y-10">
      <SectionHeader
        eyebrow="09 // İLETİŞİM & GELEN MESAJLAR"
        title="İletişim Bilgileri & Gelen Kutusu"
        description="Site iletişim e-postası, konum ve sosyal medya bağlantılarını düzenleyin; iletişim formundan gelen başvuruları takip edin."
        lang={lang}
        onLangChange={setLang}
        missingCounts={missingCounts}
        onCopyMissing={handleCopyMissing}
      />

      {/* Contact Info & Socials */}
      <div className="space-y-6 border border-[#d9d0bf]/15 p-5 sm:p-6">
        <div className="grid gap-4 sm:grid-cols-3">
          <AdminInput
            label="Genel E-Posta"
            value={draft.contactSection.info.email}
            onChange={(e) =>
              onChange({
                ...draft,
                contactSection: {
                  ...draft.contactSection,
                  info: { ...draft.contactSection.info, email: e.target.value },
                },
              })
            }
          />
          <AdminInput
            label="Sponsorluk E-Posta"
            value={draft.contactSection.info.sponsorEmail}
            onChange={(e) =>
              onChange({
                ...draft,
                contactSection: {
                  ...draft.contactSection,
                  info: { ...draft.contactSection.info, sponsorEmail: e.target.value },
                },
              })
            }
          />
          <AdminInput
            label={`Kısa Konum (${lang.toUpperCase()})`}
            value={draft.contactSection.info.shortLocation[lang]}
            otherLangValue={draft.contactSection.info.shortLocation[otherLang]}
            otherLangCode={otherLang}
            onCopyOtherLang={() =>
              onChange({
                ...draft,
                contactSection: {
                  ...draft.contactSection,
                  info: {
                    ...draft.contactSection.info,
                    shortLocation: {
                      ...draft.contactSection.info.shortLocation,
                      [lang]: draft.contactSection.info.shortLocation[otherLang],
                    },
                  },
                },
              })
            }
            onChange={(e) =>
              onChange({
                ...draft,
                contactSection: {
                  ...draft.contactSection,
                  info: {
                    ...draft.contactSection.info,
                    shortLocation: {
                      ...draft.contactSection.info.shortLocation,
                      [lang]: e.target.value,
                    },
                  },
                },
              })
            }
          />
        </div>

        <div className="space-y-3 border-t border-[#d9d0bf]/12 pt-5">
          <div className="flex items-center justify-between">
            <span className="text-[10.5px] font-medium uppercase tracking-[0.18em] text-[#d9d0bf]/60">
              Sosyal Medya Bağlantıları
            </span>
            <AdminButton onClick={addSocial}>
              <Plus className="h-3.5 w-3.5" />
              <span>Bağlantı Ekle</span>
            </AdminButton>
          </div>

          <div className="space-y-2.5">
            {socials.map((soc, idx) => (
              <div key={idx} className="grid gap-3 sm:grid-cols-12 sm:items-end">
                <div className="sm:col-span-4">
                  <AdminInput
                    label="Platform"
                    value={soc.name}
                    onChange={(e) => updateSocial(idx, { name: e.target.value })}
                  />
                </div>
                <div className="sm:col-span-7">
                  <AdminInput
                    label="URL"
                    value={soc.url}
                    onChange={(e) => updateSocial(idx, { url: e.target.value })}
                  />
                </div>
                <div className="flex justify-end sm:col-span-1">
                  <button
                    type="button"
                    onClick={() =>
                      onChange({
                        ...draft,
                        contactSection: {
                          ...draft.contactSection,
                          socials: socials.filter((_, i) => i !== idx),
                        },
                      })
                    }
                    aria-label="Bağlantıyı Sil"
                    className="inline-flex h-[44px] w-[44px] items-center justify-center border border-[#d9d0bf]/20 text-[#d9d0bf]/60 hover:text-[#ece6db] cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Inbox */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#d9d0bf]/15 pb-4">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#d9d0bf]/50">
              GELEN KUTUSU
            </p>
            <h3 className="mt-1 font-display text-xl font-medium text-[#ece6db]">
              İletişim Formu Mesajları ({messages.length} · {unreadCount} okunmadı)
            </h3>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { key: 'all', label: 'Tümü' },
                { key: 'unread', label: `Okunmadı (${unreadCount})` },
                { key: 'read', label: 'Okundu' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setMsgFilter(tab.key)}
                className={`min-h-[38px] border px-3 text-[11px] uppercase tracking-[0.14em] cursor-pointer ${
                  msgFilter === tab.key
                    ? 'border-[#d9d0bf] bg-[#d9d0bf] font-semibold text-[#000000]'
                    : 'border-[#d9d0bf]/20 text-[#d9d0bf]/60 hover:text-[#ece6db]'
                }`}
              >
                {tab.label}
              </button>
            ))}

            <AdminButton onClick={onRefreshMessages} disabled={loadingMessages}>
              <RefreshCw className={`h-3.5 w-3.5 ${loadingMessages ? 'animate-spin' : ''}`} />
              <span>Yenile</span>
            </AdminButton>
          </div>
        </div>

        {visibleMessages.length === 0 ? (
          <div className="border border-dashed border-[#d9d0bf]/20 p-10 text-center text-xs uppercase tracking-[0.16em] text-[#d9d0bf]/45">
            Bu filtrede mesaj bulunmuyor.
          </div>
        ) : (
          <div className="divide-y divide-[#d9d0bf]/15 border border-[#d9d0bf]/15">
            {visibleMessages.map((msg) => (
              <article
                key={msg.id}
                className={`p-5 transition-colors ${
                  msg.read ? 'bg-[#000000]' : 'bg-[#d9d0bf]/[0.04]'
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span
                        className={`inline-block border px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.14em] ${
                          msg.read
                            ? 'border-[#d9d0bf]/20 text-[#d9d0bf]/50'
                            : 'border-[#d9d0bf] bg-[#d9d0bf] font-semibold text-[#000000]'
                        }`}
                      >
                        {msg.read ? 'OKUNDU' : 'YENİ'}
                      </span>
                      <span className="font-mono text-[11px] uppercase text-[#d9d0bf]/65">
                        {subjectLabels[msg.subject] ?? msg.subject}
                      </span>
                      <span className="font-mono tabular-nums text-[11px] text-[#d9d0bf]/45">
                        {new Date(msg.created_at).toLocaleString('tr-TR')}
                      </span>
                    </div>

                    <h4 className="mt-2 font-display text-base font-medium text-[#ece6db]">
                      {msg.name}{' '}
                      <a
                        href={`mailto:${msg.email}`}
                        className="ml-1 font-mono text-xs font-normal text-[#d9d0bf]/70 underline underline-offset-4 hover:text-[#ece6db]"
                      >
                        {msg.email}
                      </a>
                    </h4>
                  </div>

                  <div className="flex items-center gap-2">
                    <AdminButton onClick={() => onToggleRead(msg.id, !msg.read)}>
                      {msg.read ? (
                        <>
                          <Mail className="h-3.5 w-3.5" />
                          <span>Okunmadı İşaretle</span>
                        </>
                      ) : (
                        <>
                          <MailOpen className="h-3.5 w-3.5" />
                          <span>Okundu İşaretle</span>
                        </>
                      )}
                    </AdminButton>

                    <button
                      type="button"
                      onClick={() => onDeleteMessage(msg.id)}
                      aria-label="Mesajı Sil"
                      className="inline-flex h-[42px] w-[42px] items-center justify-center border border-[#d9d0bf]/20 text-[#d9d0bf]/60 hover:border-[#ece6db] hover:text-[#ece6db] cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-[#d9d0bf]/80">
                  {msg.message}
                </p>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
