import { Moon, Phone, Star, Sun, MapPin } from 'lucide-react';
import { CLINIC_INFO, UI_COPY, t } from '../data/clinicContent';
import { getClinicStatus } from '../utils/clinicHours';
import type { Language } from '../utils/language';
import type { Theme } from '../utils/theme';
import { HeroClinicVisual } from './ClinicVisuals';

interface HeroSectionProps {
  lang: Language;
  onLanguageChange: (lang: Language) => void;
  theme: Theme;
  onToggleTheme: () => void;
}

const LANG_OPTIONS: Array<{ code: Language; label: string }> = [
  { code: 'en', label: 'EN' },
  { code: 'fr', label: 'FR' },
  { code: 'ar', label: 'عربي' },
];

export function HeroSection({
  lang,
  onLanguageChange,
  theme,
  onToggleTheme,
}: HeroSectionProps) {
  const clinicStatus = getClinicStatus();
  const isDark = theme === 'dark';

  return (
    <section
      id="top"
      className="border-b border-[#DCE5E3] bg-[#F8FAFB] transition-colors duration-200 dark:border-[#223531] dark:bg-[#0B1412]"
    >
      <div className="mx-auto max-w-[1280px] px-6 pt-12 pb-14 lg:px-10 lg:pt-16 lg:pb-16">
        {/* Asymmetric 2-column hero split */}
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-stretch lg:gap-12">
          <div className="flex flex-col justify-between lg:col-span-6">
            <div>
              {/* Quiet kicker + EN/FR/AR switcher + Light/Dark toggle */}
              <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-[#DCE5E3] pb-4 dark:border-[#223531]">
                <p className="min-w-0 text-xs font-medium leading-snug tracking-wide text-[#465B57] dark:text-[#A3B8B3]">
                  {t(UI_COPY.hero.kicker, lang)}
                </p>

                <div className="flex items-center gap-2 shrink-0">
                  <div
                    role="group"
                    aria-label={t(UI_COPY.hero.languageLabel, lang)}
                    className="inline-flex shrink-0 items-center rounded-lg border border-[#DCE5E3] bg-white p-0.5 dark:border-[#243834] dark:bg-[#121E1C]"
                  >
                    {LANG_OPTIONS.map((option) => {
                      const active = lang === option.code;
                      return (
                        <button
                          key={option.code}
                          type="button"
                          onClick={() => onLanguageChange(option.code)}
                          aria-pressed={active}
                          className={`rounded-md px-2.5 py-1 text-xs font-semibold whitespace-nowrap transition-colors duration-150 cursor-pointer ${
                            active
                              ? 'bg-[#11221F] text-white dark:bg-[#1E8A75] dark:text-[#071411]'
                              : 'text-[#465B57] hover:text-[#11221F] dark:text-[#A3B8B3] dark:hover:text-[#EEF5F3]'
                          }`}
                        >
                          {option.label}
                        </button>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    onClick={onToggleTheme}
                    aria-label={
                      isDark
                        ? t(UI_COPY.theme.switchToLight, lang)
                        : t(UI_COPY.theme.switchToDark, lang)
                    }
                    aria-pressed={isDark}
                    className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#DCE5E3] bg-white px-2.5 text-xs font-semibold text-[#11221F] whitespace-nowrap transition-colors duration-150 hover:bg-[#EEF3F2] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F5C4D] cursor-pointer dark:border-[#243834] dark:bg-[#121E1C] dark:text-[#EEF5F3] dark:hover:bg-[#1B2C28]"
                  >
                    {isDark ? (
                      <>
                        <Sun className="h-3.5 w-3.5 text-[#F2C14E]" aria-hidden="true" />
                        <span>{t(UI_COPY.theme.lightLabel, lang)}</span>
                      </>
                    ) : (
                      <>
                        <Moon className="h-3.5 w-3.5 text-[#0F5C4D]" aria-hidden="true" />
                        <span>{t(UI_COPY.theme.darkLabel, lang)}</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Display headline */}
              <h1 className="font-display text-[clamp(2.15rem,3.9vw,3.5rem)] font-semibold leading-[1.12] tracking-tight text-[#11221F] [text-wrap:balance] dark:text-[#F0F6F4]">
                {t(UI_COPY.hero.headline, lang)}
              </h1>

              <p className="mt-6 max-w-[54ch] text-base leading-[1.7] text-[#465B57] sm:text-lg dark:text-[#A3B8B3]">
                {t(UI_COPY.hero.subhead, lang)}
              </p>
            </div>

            {/* Primary CTA auto-calls the clinic number directly */}
            <div className="mt-8 flex flex-wrap items-center gap-3.5 pt-2">
              <a
                href={CLINIC_INFO.phoneHref}
                data-testid="hero-call-cta"
                className="inline-flex min-h-[48px] max-w-full flex-wrap items-center justify-center gap-x-2 gap-y-0.5 rounded-lg bg-[#0F5C4D] px-5 py-3 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#0B463B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F5C4D] sm:px-6 dark:bg-[#1E8A75] dark:text-[#071411] dark:hover:bg-[#29A38B]"
              >
                <Phone className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="whitespace-nowrap">{t(UI_COPY.hero.primaryCta, lang)}</span>
                <span aria-hidden="true" className="opacity-70">
                  ·
                </span>
                <span dir="ltr" className="font-mono text-xs font-medium tabular-nums whitespace-nowrap opacity-95">
                  {CLINIC_INFO.phoneDisplay}
                </span>
              </a>

              <a
                href="#visit"
                className="inline-flex min-h-[48px] items-center gap-2 rounded-lg border border-[#DCE5E3] bg-white px-5 py-3 text-sm font-semibold text-[#11221F] whitespace-nowrap shrink-0 transition-colors duration-150 hover:border-[#0F5C4D]/40 hover:bg-[#EEF3F2] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F5C4D] dark:border-[#243834] dark:bg-[#121E1C] dark:text-[#EEF5F3] dark:hover:bg-[#1B2C28]"
              >
                <MapPin className="h-4 w-4 text-[#0F5C4D] dark:text-[#4CD4B8]" aria-hidden="true" />
                <span>{t(UI_COPY.hero.secondaryCta, lang)}</span>
              </a>
            </div>
          </div>

          {/* Right focal visual column */}
          <div className="lg:col-span-6">
            <HeroClinicVisual lang={lang} theme={theme} />
          </div>
        </div>

        {/* Full-width 4-column verified clinic strip (info & hours untouched) */}
        <div className="mt-10 grid grid-cols-1 divide-y divide-[#DCE5E3] rounded-2xl border border-[#DCE5E3] bg-white sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x dark:divide-[#223531] dark:border-[#243834] dark:bg-[#121E1C]">
          <div className="p-5 sm:p-6">
            <div className="flex items-baseline gap-2">
              <span dir="ltr" className="inline-flex items-baseline gap-1.5">
                <span className="font-mono text-2xl font-medium tabular-nums text-[#11221F] dark:text-[#F0F6F4]">
                  {CLINIC_INFO.googleRating}
                </span>
                <span className="font-mono text-sm tabular-nums text-[#465B57] dark:text-[#A3B8B3]">
                  / 5
                </span>
              </span>
              <Star
                className="h-4 w-4 fill-[#B45309] text-[#B45309] self-center dark:fill-[#F2B749] dark:text-[#F2B749]"
                aria-hidden="true"
              />
            </div>
            <p className="mt-1 text-sm font-semibold text-[#11221F] dark:text-[#EEF5F3]">
              {t(UI_COPY.strip.ratingLabel, lang)}
            </p>
            <p className="mt-0.5 text-xs text-[#465B57] dark:text-[#A3B8B3]">
              {t(UI_COPY.strip.ratingSub, lang)}
            </p>
          </div>

          <div className="p-5 sm:p-6 sm:border-s sm:border-[#DCE5E3] lg:border-s-0 dark:sm:border-[#223531]">
            <p className="font-display text-xl font-semibold text-[#11221F] dark:text-[#F0F6F4]">
              {t(UI_COPY.strip.specialtyTitle, lang)}
            </p>
            <p className="mt-1 text-sm font-medium text-[#0F5C4D] dark:text-[#4CD4B8]">
              {t(UI_COPY.strip.specialtySub, lang)}
            </p>
            <p className="mt-0.5 text-xs text-[#465B57] dark:text-[#A3B8B3]">
              {t(UI_COPY.strip.specialtyNote, lang)}
            </p>
          </div>

          <div className="p-5 sm:p-6 sm:border-t sm:border-[#DCE5E3] lg:border-t-0 dark:sm:border-[#223531]">
            <p className="font-display text-xl font-semibold text-[#11221F] dark:text-[#F0F6F4]">
              {t(UI_COPY.strip.accessTitle, lang)}
            </p>
            <p className="mt-1 text-sm font-medium text-[#11221F] dark:text-[#EEF5F3]">
              {t(UI_COPY.strip.accessSub, lang)}
            </p>
            <p className="mt-0.5 text-xs text-[#465B57] dark:text-[#A3B8B3]">
              {t(CLINIC_INFO.addressLine1, lang)} · 16065
            </p>
          </div>

          <div className="p-5 sm:p-6 sm:border-t sm:border-s sm:border-[#DCE5E3] lg:border-t-0 lg:border-s-0 dark:sm:border-[#223531]">
            <p
              className={`font-display text-xl font-semibold ${
                clinicStatus.isOpen
                  ? 'text-[#0F5C4D] dark:text-[#4CD4B8]'
                  : 'text-[#11221F] dark:text-[#F0F6F4]'
              }`}
            >
              {t(clinicStatus.statusLabel, lang)}
            </p>
            <p className="mt-1 font-mono text-sm tabular-nums text-[#11221F] dark:text-[#EEF5F3]">
              {t(clinicStatus.detailLabel, lang)}
            </p>
            <p className="mt-0.5 text-xs text-[#465B57] dark:text-[#A3B8B3]">
              {t(UI_COPY.strip.hoursNote, lang)}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
