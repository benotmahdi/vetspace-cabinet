import { useState } from 'react';
import { Check, Clock, Copy, ExternalLink, MapPin, Phone } from 'lucide-react';
import { CLINIC_INFO, UI_COPY, t } from '../data/clinicContent';
import { WEEKLY_SCHEDULE, getClinicStatus } from '../utils/clinicHours';
import type { Language } from '../utils/language';
import type { Theme } from '../utils/theme';
import { AinNaadjaMapVisual } from './ClinicVisuals';

interface VisitAndBookingSectionProps {
  lang: Language;
  theme: Theme;
}

function copyTextSafe(value: string) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(value).catch(() => {
      // Ignore restricted clipboard environments
    });
    return;
  }
  const textarea = document.createElement('textarea');
  textarea.value = value;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'absolute';
  textarea.style.left = '-9999px';
  document.body.appendChild(textarea);
  textarea.select();
  try {
    document.execCommand('copy');
  } catch {
    // Ignore unsupported execCommand
  }
  document.body.removeChild(textarea);
}

export function VisitAndBookingSection({ lang, theme }: VisitAndBookingSectionProps) {
  const clinicStatus = getClinicStatus();
  const [copiedAddress, setCopiedAddress] = useState(false);
  const [copiedPhone, setCopiedPhone] = useState(false);

  const handleCopyAddress = () => {
    setCopiedAddress(true);
    copyTextSafe(CLINIC_INFO.fullAddress);
    window.setTimeout(() => setCopiedAddress(false), 2500);
  };

  const handleCopyPhone = () => {
    setCopiedPhone(true);
    copyTextSafe(CLINIC_INFO.phoneDisplay);
    window.setTimeout(() => setCopiedPhone(false), 2500);
  };

  const { callPanel } = UI_COPY.visitSection;

  return (
    <section
      id="visit"
      className="scroll-mt-20 bg-[#F8FAFB] py-20 transition-colors duration-200 lg:py-24 dark:bg-[#0B1412]"
    >
      <div className="mx-auto max-w-[1280px] px-6 lg:px-10">
        <div className="max-w-2xl">
          <p className="text-xs font-medium tracking-wide text-[#0F5C4D] dark:text-[#4CD4B8]">
            {t(UI_COPY.visitSection.kicker, lang)}
          </p>
          <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-[#11221F] sm:text-4xl [text-wrap:balance] dark:text-[#F0F6F4]">
            {t(UI_COPY.visitSection.heading, lang)}
          </h2>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
          {/* Left column: Location map, address actions, and untouched weekly opening hours */}
          <div className="space-y-8 lg:col-span-5">
            <div className="rounded-2xl border border-[#DCE5E3] bg-white p-6 dark:border-[#243834] dark:bg-[#121E1C]">
              <AinNaadjaMapVisual lang={lang} theme={theme} />

              <div className="mt-5 space-y-3">
                <div className="flex items-start gap-3">
                  <MapPin
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#0F5C4D] dark:text-[#4CD4B8]"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="text-sm font-semibold text-[#11221F] dark:text-[#F0F6F4]">
                      {t(CLINIC_INFO.addressLine1, lang)}
                    </p>
                    <p className="text-sm text-[#465B57] dark:text-[#A3B8B3]">
                      {t(CLINIC_INFO.addressLine2, lang)}
                    </p>
                    <p
                      dir="ltr"
                      className="mt-1 font-mono text-xs text-[#465B57] dark:text-[#8FA5A0]"
                    >
                      Plus Code · {CLINIC_INFO.plusCode}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 pt-1">
                  <Phone
                    className="h-4 w-4 shrink-0 text-[#0F5C4D] dark:text-[#4CD4B8]"
                    aria-hidden="true"
                  />
                  <a
                    href={CLINIC_INFO.phoneHref}
                    dir="ltr"
                    className="font-mono text-sm font-medium tabular-nums text-[#11221F] hover:text-[#0F5C4D] hover:underline dark:text-[#EEF5F3] dark:hover:text-[#4CD4B8]"
                  >
                    {CLINIC_INFO.phoneDisplay}
                  </a>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-[#DCE5E3] pt-5 dark:border-[#223531]">
                <a
                  href={CLINIC_INFO.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#11221F] px-4 py-2 text-xs font-semibold text-white whitespace-nowrap transition-colors hover:bg-[#0F5C4D] dark:bg-[#1E8A75] dark:text-[#071411] dark:hover:bg-[#29A38B]"
                >
                  <span>{t(UI_COPY.visitSection.openMaps, lang)}</span>
                  <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                </a>

                <button
                  type="button"
                  onClick={handleCopyAddress}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-[#DCE5E3] bg-[#F8FAFB] px-4 py-2 text-xs font-semibold text-[#11221F] whitespace-nowrap transition-colors hover:bg-[#EEF3F2] cursor-pointer dark:border-[#243834] dark:bg-[#0D1715] dark:text-[#EEF5F3] dark:hover:bg-[#1B2C28]"
                >
                  {copiedAddress ? (
                    <>
                      <Check
                        className="h-3.5 w-3.5 text-[#0F5C4D] dark:text-[#4CD4B8]"
                        aria-hidden="true"
                      />
                      <span>{t(UI_COPY.visitSection.copiedAddress, lang)}</span>
                    </>
                  ) : (
                    <>
                      <Copy
                        className="h-3.5 w-3.5 text-[#465B57] dark:text-[#A3B8B3]"
                        aria-hidden="true"
                      />
                      <span>{t(UI_COPY.visitSection.copyAddress, lang)}</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Opening Hours Table (untouched schedule) */}
            <div className="rounded-2xl border border-[#DCE5E3] bg-white p-6 dark:border-[#243834] dark:bg-[#121E1C]">
              <div className="flex items-center justify-between gap-4 border-b border-[#DCE5E3] pb-4 dark:border-[#223531]">
                <div className="flex items-center gap-2.5">
                  <Clock
                    className="h-4 w-4 text-[#0F5C4D] dark:text-[#4CD4B8]"
                    aria-hidden="true"
                  />
                  <h3 className="font-display text-lg font-semibold text-[#11221F] dark:text-[#F0F6F4]">
                    {t(UI_COPY.visitSection.hoursTitle, lang)}
                  </h3>
                </div>
                <span className="text-xs font-medium text-[#0F5C4D] dark:text-[#4CD4B8]">
                  {t(clinicStatus.statusLabel, lang)}
                </span>
              </div>

              <dl className="mt-4 divide-y divide-[#EEF3F2] dark:divide-[#1D2E2A]">
                {WEEKLY_SCHEDULE.map((day) => {
                  const isToday = day.dayIndex === clinicStatus.todayDayIndex;
                  return (
                    <div
                      key={day.dayIndex}
                      className={`flex items-center justify-between py-2.5 text-sm ${
                        isToday
                          ? 'font-semibold text-[#11221F] dark:text-[#F0F6F4]'
                          : 'text-[#465B57] dark:text-[#A3B8B3]'
                      }`}
                    >
                      <dt className="flex items-center gap-2">
                        <span>{t(day.label, lang)}</span>
                        {isToday && (
                          <span className="text-xs font-medium text-[#0F5C4D] dark:text-[#4CD4B8]">
                            · {t(UI_COPY.visitSection.todayTag, lang)}
                          </span>
                        )}
                      </dt>
                      <dd
                        dir="ltr"
                        className={`font-mono text-xs tabular-nums ${
                          day.isClosed
                            ? 'text-[#9A3425] dark:text-[#F28B7A]'
                            : 'text-[#11221F] dark:text-[#EEF5F3]'
                        }`}
                      >
                        {t(day.displayHours, lang)}
                      </dd>
                    </div>
                  );
                })}
              </dl>

              <p className="mt-4 border-t border-[#DCE5E3] pt-4 text-xs leading-relaxed text-[#465B57] dark:border-[#223531] dark:text-[#96ACA7]">
                {t(UI_COPY.visitSection.hoursNote, lang)}
              </p>
            </div>
          </div>

          {/* Right column: Direct Phone-Call Appointment Panel (replaces form/confirmation engine) */}
          <div
            data-testid="direct-call-panel"
            className="rounded-2xl border border-[#DCE5E3] bg-white p-6 sm:p-8 lg:col-span-7 lg:p-10 dark:border-[#243834] dark:bg-[#121E1C]"
          >
            <p className="text-xs font-medium tracking-wide text-[#0F5C4D] dark:text-[#4CD4B8]">
              {t(callPanel.kicker, lang)}
            </p>
            <h3 className="mt-2 font-display text-2xl font-semibold tracking-tight text-[#11221F] sm:text-3xl [text-wrap:balance] dark:text-[#F0F6F4]">
              {t(callPanel.title, lang)}
            </h3>
            <p className="mt-3 max-w-xl text-base leading-relaxed text-[#465B57] dark:text-[#A3B8B3]">
              {t(callPanel.subtitle, lang)}
            </p>

            {/* Primary phone display block */}
            <div className="mt-8 rounded-xl border border-[#DCE5E3] bg-[#F8FAFB] p-6 sm:p-7 dark:border-[#243834] dark:bg-[#0D1715]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-medium text-[#465B57] dark:text-[#A3B8B3]">
                  {t(callPanel.directLineLabel, lang)}
                </span>
                <span className="text-xs font-semibold text-[#0F5C4D] dark:text-[#4CD4B8]">
                  {t(clinicStatus.statusLabel, lang)} · {t(clinicStatus.detailLabel, lang)}
                </span>
              </div>

              <a
                href={CLINIC_INFO.phoneHref}
                dir="ltr"
                className="mt-3 inline-block font-mono text-3xl font-semibold tracking-tight tabular-nums text-[#11221F] transition-colors hover:text-[#0F5C4D] sm:text-4xl dark:text-[#F0F6F4] dark:hover:text-[#4CD4B8]"
              >
                {CLINIC_INFO.phoneDisplay}
              </a>

              <p className="mt-1.5 flex flex-wrap items-center gap-1.5 text-xs text-[#465B57] dark:text-[#8FA5A0]">
                <span dir="ltr" className="font-mono tabular-nums">
                  {CLINIC_INFO.phoneLocal}
                </span>
                <span aria-hidden="true">·</span>
                <span>{t(CLINIC_INFO.addressLine1, lang)}</span>
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <a
                  href={CLINIC_INFO.phoneHref}
                  data-testid="visit-call-cta"
                  className="inline-flex min-h-[48px] items-center justify-center gap-2.5 rounded-lg bg-[#0F5C4D] px-6 py-3 text-sm font-semibold text-white whitespace-nowrap transition-colors duration-150 hover:bg-[#0B463B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F5C4D] dark:bg-[#1E8A75] dark:text-[#071411] dark:hover:bg-[#29A38B]"
                >
                  <Phone className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{t(callPanel.callNowCta, lang)}</span>
                </a>

                <button
                  type="button"
                  onClick={handleCopyPhone}
                  className="inline-flex min-h-[48px] items-center gap-2 rounded-lg border border-[#DCE5E3] bg-white px-5 py-3 text-sm font-semibold text-[#11221F] whitespace-nowrap transition-colors duration-150 hover:bg-[#EEF3F2] cursor-pointer dark:border-[#243834] dark:bg-[#121E1C] dark:text-[#EEF5F3] dark:hover:bg-[#1B2C28]"
                >
                  {copiedPhone ? (
                    <>
                      <Check
                        className="h-4 w-4 text-[#0F5C4D] dark:text-[#4CD4B8]"
                        aria-hidden="true"
                      />
                      <span>{t(callPanel.copiedPhone, lang)}</span>
                    </>
                  ) : (
                    <>
                      <Copy
                        className="h-4 w-4 text-[#465B57] dark:text-[#A3B8B3]"
                        aria-hidden="true"
                      />
                      <span>{t(callPanel.copyPhone, lang)}</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Practical checklist for callers */}
            <div className="mt-8 border-t border-[#DCE5E3] pt-7 dark:border-[#223531]">
              <h4 className="font-display text-lg font-semibold text-[#11221F] dark:text-[#F0F6F4]">
                {t(callPanel.helpfulTitle, lang)}
              </h4>
              <ul className="mt-4 space-y-3.5">
                {callPanel.helpfulItems[lang].map((item, idx) => (
                  <li key={item} className="flex items-start gap-3.5">
                    <span
                      dir="ltr"
                      className="font-mono text-xs font-medium tabular-nums text-[#0F5C4D] pt-0.5 dark:text-[#4CD4B8]"
                    >
                      0{idx + 1}
                    </span>
                    <span className="text-sm leading-relaxed text-[#465B57] dark:text-[#A3B8B3]">
                      {item}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
