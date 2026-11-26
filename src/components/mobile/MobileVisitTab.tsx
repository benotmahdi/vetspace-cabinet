import { useState } from 'react';
import { Check, Clock, Copy, ExternalLink, MapPin, Phone } from 'lucide-react';
import { CLINIC_INFO, UI_COPY, t } from '../../data/clinicContent';
import { WEEKLY_SCHEDULE, getClinicStatus } from '../../utils/clinicHours';
import type { Language } from '../../utils/language';
import type { Theme } from '../../utils/theme';
import { AinNaadjaMapVisual } from '../ClinicVisuals';

interface MobileVisitTabProps {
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

export function MobileVisitTab({ lang, theme }: MobileVisitTabProps) {
  const clinicStatus = getClinicStatus();
  const [copiedPhone, setCopiedPhone] = useState(false);
  const [copiedAddress, setCopiedAddress] = useState(false);

  const handleCopyPhone = () => {
    setCopiedPhone(true);
    copyTextSafe(CLINIC_INFO.phoneDisplay);
    window.setTimeout(() => setCopiedPhone(false), 2500);
  };

  const handleCopyAddress = () => {
    setCopiedAddress(true);
    copyTextSafe(CLINIC_INFO.fullAddress);
    window.setTimeout(() => setCopiedAddress(false), 2500);
  };

  const { callPanel } = UI_COPY.visitSection;

  return (
    <div className="space-y-5 px-4 pt-4 pb-6">
      {/* Direct Phone-Call Appointment Panel */}
      <section
        data-testid="mobile-direct-call-panel"
        className="rounded-3xl border border-[#DCE5E3] bg-white p-5 dark:border-[#243834] dark:bg-[#121E1C]"
      >
        <p className="text-xs font-medium text-[#0F5C4D] dark:text-[#4CD4B8]">
          {t(callPanel.kicker, lang)}
        </p>
        <h1 className="mt-1 font-display text-2xl font-semibold leading-tight text-[#11221F] [text-wrap:balance] dark:text-[#F0F6F4]">
          {t(callPanel.title, lang)}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-[#465B57] dark:text-[#A3B8B3]">
          {t(callPanel.subtitle, lang)}
        </p>

        <div className="mt-4 rounded-2xl border border-[#DCE5E3] bg-[#F8FAFB] p-4 dark:border-[#243834] dark:bg-[#0D1715]">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-medium text-[#465B57] dark:text-[#A3B8B3]">
              {t(callPanel.directLineLabel, lang)}
            </span>
            <span className="font-semibold text-[#0F5C4D] dark:text-[#4CD4B8]">
              {t(clinicStatus.statusLabel, lang)}
            </span>
          </div>

          <a
            href={CLINIC_INFO.phoneHref}
            dir="ltr"
            className="mt-2 inline-block font-mono text-2xl font-semibold tracking-tight tabular-nums text-[#11221F] dark:text-[#F0F6F4]"
          >
            {CLINIC_INFO.phoneDisplay}
          </a>

          <p className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-[#465B57] dark:text-[#8FA5A0]">
            <span dir="ltr" className="font-mono tabular-nums">
              {CLINIC_INFO.phoneLocal}
            </span>
            <span aria-hidden="true">·</span>
            <span>{t(CLINIC_INFO.addressLine1, lang)}</span>
          </p>

          <div className="mt-4 space-y-2.5">
            <a
              href={CLINIC_INFO.phoneHref}
              data-testid="mobile-visit-call-cta"
              className="flex min-h-[50px] w-full items-center justify-center gap-2 rounded-xl bg-[#0F5C4D] px-4 py-3 text-sm font-semibold text-white transition-transform duration-150 active:scale-[0.98] dark:bg-[#1E8A75] dark:text-[#071411]"
            >
              <Phone className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{t(callPanel.callNowCta, lang)}</span>
            </a>

            <button
              type="button"
              onClick={handleCopyPhone}
              className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-[#DCE5E3] bg-white px-4 py-2.5 text-xs font-semibold text-[#11221F] transition-colors cursor-pointer dark:border-[#243834] dark:bg-[#121E1C] dark:text-[#EEF5F3]"
            >
              {copiedPhone ? (
                <>
                  <Check className="h-4 w-4 text-[#0F5C4D] dark:text-[#4CD4B8]" aria-hidden="true" />
                  <span>{t(callPanel.copiedPhone, lang)}</span>
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4 text-[#465B57] dark:text-[#A3B8B3]" aria-hidden="true" />
                  <span>{t(callPanel.copyPhone, lang)}</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Helpful call checklist */}
        <div className="mt-5 border-t border-[#EEF3F2] pt-4 dark:border-[#1E302C]">
          <h2 className="font-display text-base font-semibold text-[#11221F] dark:text-[#F0F6F4]">
            {t(callPanel.helpfulTitle, lang)}
          </h2>
          <ul className="mt-3 space-y-2.5">
            {callPanel.helpfulItems[lang].map((item, idx) => (
              <li key={item} className="flex items-start gap-3">
                <span
                  dir="ltr"
                  className="font-mono text-xs font-medium tabular-nums text-[#0F5C4D] pt-0.5 dark:text-[#4CD4B8]"
                >
                  0{idx + 1}
                </span>
                <span className="text-xs leading-relaxed text-[#465B57] dark:text-[#A3B8B3]">
                  {item}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Weekly Opening Hours Card (Untouched Schedule) */}
      <section className="rounded-3xl border border-[#DCE5E3] bg-white p-5 dark:border-[#243834] dark:bg-[#121E1C]">
        <div className="flex items-center justify-between gap-3 border-b border-[#EEF3F2] pb-3.5 dark:border-[#1E302C]">
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-[#0F5C4D] dark:text-[#4CD4B8]" aria-hidden="true" />
            <h2 className="font-display text-lg font-semibold text-[#11221F] dark:text-[#F0F6F4]">
              {t(UI_COPY.visitSection.hoursTitle, lang)}
            </h2>
          </div>
          <span className="text-xs font-medium text-[#0F5C4D] dark:text-[#4CD4B8]">
            {t(clinicStatus.detailLabel, lang)}
          </span>
        </div>

        <dl className="mt-3 divide-y divide-[#EEF3F2] dark:divide-[#1D2E2A]">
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
                <dt className="flex items-center gap-1.5">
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

        <p className="mt-3.5 border-t border-[#EEF3F2] pt-3.5 text-xs leading-relaxed text-[#465B57] dark:border-[#1E302C] dark:text-[#96ACA7]">
          {t(UI_COPY.visitSection.hoursNote, lang)}
        </p>
      </section>

      {/* Map & Address Card */}
      <section className="rounded-3xl border border-[#DCE5E3] bg-white p-5 dark:border-[#243834] dark:bg-[#121E1C]">
        <AinNaadjaMapVisual lang={lang} theme={theme} />

        <div className="mt-4 flex items-start gap-3">
          <MapPin
            className="mt-0.5 h-4 w-4 shrink-0 text-[#0F5C4D] dark:text-[#4CD4B8]"
            aria-hidden="true"
          />
          <div>
            <p className="text-sm font-semibold text-[#11221F] dark:text-[#F0F6F4]">
              {t(CLINIC_INFO.addressLine1, lang)}
            </p>
            <p className="text-xs text-[#465B57] dark:text-[#A3B8B3]">
              {t(CLINIC_INFO.addressLine2, lang)}
            </p>
            <p dir="ltr" className="mt-1 font-mono text-[11px] text-[#465B57] dark:text-[#8FA5A0]">
              Plus Code · {CLINIC_INFO.plusCode}
            </p>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          <a
            href={CLINIC_INFO.googleMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-[#11221F] px-4 py-2.5 text-xs font-semibold text-white dark:bg-[#1E8A75] dark:text-[#071411]"
          >
            <span>{t(UI_COPY.visitSection.openMaps, lang)}</span>
            <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          </a>

          <button
            type="button"
            onClick={handleCopyAddress}
            className="flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-[#DCE5E3] bg-[#F8FAFB] px-4 py-2.5 text-xs font-semibold text-[#11221F] cursor-pointer dark:border-[#243834] dark:bg-[#0D1715] dark:text-[#EEF5F3]"
          >
            {copiedAddress ? (
              <>
                <Check className="h-3.5 w-3.5 text-[#0F5C4D] dark:text-[#4CD4B8]" aria-hidden="true" />
                <span>{t(UI_COPY.visitSection.copiedAddress, lang)}</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5 text-[#465B57] dark:text-[#A3B8B3]" aria-hidden="true" />
                <span>{t(UI_COPY.visitSection.copyAddress, lang)}</span>
              </>
            )}
          </button>
        </div>
      </section>
    </div>
  );
}
