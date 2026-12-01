import React, { useEffect, useState } from 'react';
import { Send, ArrowUpRight, ArrowUp, Check } from 'lucide-react';
import { t } from '../data/siteData';
import { useLanguage } from '../context/LanguageContext';
import { useSiteData } from '../context/SiteDataContext';
import { YelboruLogo } from './YelboruLogo';
import { ScrollReveal } from './ScrollReveal';

export type ContactSubjectValue = 'sponsorship' | 'membership' | 'general';

interface ContactFooterProps {
  preselectedSubject: ContactSubjectValue;
}

export const ContactFooter: React.FC<ContactFooterProps> = ({ preselectedSubject }) => {
  const { lang } = useLanguage();
  const { data, submitContactMessage } = useSiteData();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState<ContactSubjectValue>(preselectedSubject);
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    setSubject(preselectedSubject);
  }, [preselectedSubject]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim() || submitting) return;
    setSubmitting(true);
    setSubmitError(null);
    try {
      const res = await submitContactMessage({ name, email, subject, message });
      if (res.ok) {
        setSubmitted(true);
      } else {
        setSubmitError(
          res.error ||
            (lang === 'tr'
              ? 'Mesaj gönderilemedi, lütfen tekrar deneyin.'
              : 'Could not send message, please try again.')
        );
      }
    } catch {
      setSubmitError(
        lang === 'tr'
          ? 'Bağlantı hatası oluştu, lütfen tekrar deneyin.'
          : 'Connection error occurred, please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setName('');
    setEmail('');
    setMessage('');
    setSubmitError(null);
    setSubmitted(false);
  };

  return (
    <div className="border-t border-[#d9d0bf]/15 bg-[#000000]">
      <section id="iletisim" className="py-16 sm:py-24 lg:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <ScrollReveal>
            <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
              {/* Left Column: 3 Essentials (Primary Email, Short Location, Socials) */}
              <div className="flex min-w-0 flex-col justify-between lg:col-span-5">
                <div>
                  <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#d9d0bf]/50">
                    {lang === 'tr' ? 'İletişim' : 'Contact'}
                  </p>
                  <h2 className="mt-4 break-words font-display text-[28px] font-medium leading-[1.12] tracking-[-0.03em] text-[#ece6db] sm:text-4xl lg:text-[44px]">
                    {t(data.contactSection.title, lang)}
                  </h2>
                  <p className="mt-5 max-w-[44ch] text-[15px] leading-[1.7] text-[#d9d0bf]/70">
                    {t(data.contactSection.subtitle, lang)}
                  </p>

                  <dl className="mt-8 divide-y divide-[#d9d0bf]/15 border-y border-[#d9d0bf]/15 sm:mt-10">
                    <div className="py-4 sm:py-5">
                      <dt className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#d9d0bf]/45">
                        {lang === 'tr' ? 'E-Posta' : 'Email'}
                      </dt>
                      <dd className="mt-1">
                        <a
                          href={`mailto:${data.contactSection.info.email}`}
                          className="link-hairline inline-flex min-h-[44px] items-center break-all text-sm font-medium text-[#ece6db] transition-opacity duration-200 hover:opacity-85 touch-manipulation sm:break-normal"
                        >
                          {data.contactSection.info.email}
                        </a>
                      </dd>
                    </div>

                    <div className="py-4 sm:py-5">
                      <dt className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#d9d0bf]/45">
                        {lang === 'tr' ? 'Konum' : 'Location'}
                      </dt>
                      <dd className="mt-2 text-sm text-[#d9d0bf]/80">
                        {t(data.contactSection.info.shortLocation, lang)}
                      </dd>
                    </div>
                  </dl>
                </div>

                <div className="mt-8 flex flex-wrap gap-x-6 gap-y-1 sm:mt-10">
                  {data.contactSection.socials.map((soc, idx) => (
                    <a
                      key={`${soc.name}-${idx}`}
                      href={soc.url}
                      target="_blank"
                      rel="noreferrer"
                      className="group link-hairline inline-flex min-h-[44px] items-center gap-1 text-xs font-medium text-[#d9d0bf]/60 transition-colors duration-200 hover:text-[#ece6db] touch-manipulation"
                    >
                      <span>{soc.name}</span>
                      <ArrowUpRight className="h-3 w-3 transition-transform duration-200 group-hover:translate-x-[2px] group-hover:-translate-y-[2px]" />
                    </a>
                  ))}
                </div>
              </div>

              {/* Right Column: iOS-Zoom-Safe (16px mobile) Minimalist Underline Form */}
              <div className="min-w-0 lg:col-span-7 lg:border-l lg:border-[#d9d0bf]/15 lg:pl-16">
                {submitted ? (
                  <div className="flex h-full flex-col justify-center py-10 sm:py-12">
                    <div className="flex h-10 w-10 items-center justify-center border border-[#d9d0bf]/35 text-[#ece6db]">
                      <Check className="h-5 w-5" />
                    </div>
                    <h3 className="mt-6 font-display text-2xl font-medium text-[#ece6db]">
                      {lang === 'tr' ? 'Mesajınız İletildi' : 'Message Received'}
                    </h3>
                    <p className="mt-3 max-w-[58ch] break-words text-[15px] leading-[1.7] text-[#d9d0bf]/70">
                      {lang === 'tr'
                        ? `Teşekkürler ${name}. Talebiniz ilgili birime yönlendirildi; en kısa sürede ${email} üzerinden dönüş yapacağız.`
                        : `Thank you ${name}. Your inquiry has been routed to our team; we will reply shortly via ${email}.`}
                    </p>
                    <button
                      type="button"
                      onClick={resetForm}
                      className="mt-8 inline-flex min-h-[44px] w-fit items-center rounded-none border border-[#d9d0bf]/35 px-5 py-2.5 text-xs font-medium uppercase tracking-[0.16em] text-[#ece6db] transition-colors duration-200 hover:bg-[#d9d0bf] hover:text-[#000000] cursor-pointer touch-manipulation"
                    >
                      {lang === 'tr' ? 'Yeni Mesaj' : 'New Message'}
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-7 sm:space-y-8">
                    <div className="grid gap-7 sm:grid-cols-2 sm:gap-8">
                      <div>
                        <label
                          htmlFor="contact-name"
                          className="block text-[11px] font-medium uppercase tracking-[0.2em] text-[#d9d0bf]/50"
                        >
                          {lang === 'tr' ? 'Ad Soyad *' : 'Full Name *'}
                        </label>
                        <input
                          id="contact-name"
                          type="text"
                          required
                          autoComplete="name"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder={lang === 'tr' ? 'Ahmet Yılmaz' : 'Alex Morgan'}
                          className="mt-2 min-h-[44px] w-full rounded-none border-b border-[#d9d0bf]/25 bg-transparent py-2.5 text-base text-[#ece6db] placeholder-[#d9d0bf]/30 transition-colors focus:border-[#d9d0bf] focus:outline-none sm:text-[15px]"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="contact-email"
                          className="block text-[11px] font-medium uppercase tracking-[0.2em] text-[#d9d0bf]/50"
                        >
                          {lang === 'tr' ? 'E-Posta *' : 'Email *'}
                        </label>
                        <input
                          id="contact-email"
                          type="email"
                          required
                          autoComplete="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          className="mt-2 min-h-[44px] w-full rounded-none border-b border-[#d9d0bf]/25 bg-transparent py-2.5 text-base text-[#ece6db] transition-colors focus:border-[#d9d0bf] focus:outline-none sm:text-[15px]"
                        />
                      </div>
                    </div>

                    <div>
                      <span className="block text-[11px] font-medium uppercase tracking-[0.2em] text-[#d9d0bf]/50">
                        {lang === 'tr' ? 'Konu *' : 'Subject *'}
                      </span>
                      <div className="mt-3 grid grid-cols-1 gap-px border border-[#d9d0bf]/20 bg-[#d9d0bf]/20 sm:grid-cols-3">
                        {data.contactSection.subjects.map((opt) => {
                          const selected = subject === opt.value;
                          return (
                            <button
                              key={opt.value}
                              type="button"
                              onClick={() => setSubject(opt.value as ContactSubjectValue)}
                              className={`min-h-[44px] px-4 py-3 text-xs font-medium transition-colors duration-200 cursor-pointer touch-manipulation ${
                                selected
                                  ? 'bg-[#d9d0bf] text-[#000000] font-semibold'
                                  : 'bg-[#000000] text-[#d9d0bf]/65 hover:text-[#ece6db]'
                              }`}
                            >
                              {t(opt.label, lang)}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="contact-message"
                        className="block text-[11px] font-medium uppercase tracking-[0.2em] text-[#d9d0bf]/50"
                      >
                        {lang === 'tr' ? 'Mesajınız *' : 'Message *'}
                      </label>
                      <textarea
                        id="contact-message"
                        rows={4}
                        required
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder={
                          lang === 'tr'
                            ? 'Sponsorluk detayları, katılmak istediğiniz alt birim veya teknik sorunuz...'
                            : 'Sponsorship details, target sub-team, or technical inquiry...'
                        }
                        className="mt-2 w-full resize-none rounded-none border-b border-[#d9d0bf]/25 bg-transparent py-2.5 text-base text-[#ece6db] placeholder-[#d9d0bf]/30 transition-colors focus:border-[#d9d0bf] focus:outline-none sm:text-[15px]"
                      />
                    </div>

                    {submitError && (
                      <p className="border border-[#d9d0bf]/30 px-4 py-3 text-xs text-[#ece6db]">
                        {submitError}
                      </p>
                    )}

                    <div className="flex justify-end pt-2">
                      <button
                        type="submit"
                        disabled={submitting}
                        className="group inline-flex min-h-[48px] w-full items-center justify-center gap-2.5 rounded-none bg-[#d9d0bf] px-8 py-3.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#000000] transition-colors duration-200 hover:bg-[#ece6db] disabled:opacity-50 cursor-pointer touch-manipulation sm:w-auto sm:py-4"
                      >
                        <span>
                          {submitting
                            ? lang === 'tr'
                              ? 'Gönderiliyor...'
                              : 'Sending...'
                            : lang === 'tr'
                              ? 'Mesajı Gönder'
                              : 'Send Message'}
                        </span>
                        <Send className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-[3px]" />
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* Editorial Footer */}
      <footer className="border-t border-[#d9d0bf]/15 bg-[#000000] pt-12 pb-[calc(2.5rem+env(safe-area-inset-bottom,0px))] sm:pt-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center md:gap-8">
            <YelboruLogo showSubtext />

            <nav className="flex flex-wrap gap-x-6 gap-y-1 text-xs text-[#d9d0bf]/55 sm:gap-x-7">
              {data.navigation.map((item) => (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  className="link-hairline inline-flex min-h-[44px] items-center transition-colors duration-200 hover:text-[#ece6db] touch-manipulation"
                >
                  {t(item.label, lang)}
                </a>
              ))}
            </nav>
          </div>

          <div className="mt-8 flex flex-col items-start justify-between gap-3 border-t border-[#d9d0bf]/12 pt-6 text-xs text-[#d9d0bf]/45 sm:mt-10 sm:flex-row sm:items-center sm:gap-4">
            <span className="break-words">{t(data.footer.copyright, lang)}</span>

            <div className="flex items-center gap-6">
              <span className="hidden sm:inline">{t(data.footer.tagline, lang)}</span>
              <button
                type="button"
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                className="group link-hairline inline-flex min-h-[44px] items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.18em] text-[#d9d0bf]/65 transition-colors duration-200 hover:text-[#ece6db] cursor-pointer touch-manipulation"
              >
                <span>{lang === 'tr' ? 'Yukarı Çık' : 'Back to Top'}</span>
                <ArrowUp className="h-3 w-3 transition-transform duration-200 group-hover:-translate-y-[2px]" />
              </button>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};
