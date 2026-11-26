import {
  ChevronRight,
  Clock,
  ExternalLink,
  MapPin,
  Moon,
  Phone,
  Star,
  Sun,
} from 'lucide-react';
import {
  CLINIC_INFO,
  SERVICES,
  UI_COPY,
  t,
  type VeterinaryService,
} from '../../data/clinicContent';
import { getClinicStatus } from '../../utils/clinicHours';
import type { Language } from '../../utils/language';
import type { MobileTabId } from '../../utils/mobileView';
import type { Theme } from '../../utils/theme';
import { HeroClinicVisual } from '../ClinicVisuals';

interface MobileHomeTabProps {
  lang: Language;
  theme: Theme;
  onLanguageChange: (lang: Language) => void;
  onToggleTheme: () => void;
  onNavigateTab: (tab: MobileTabId) => void;
  onSelectService: (service: VeterinaryService) => void;
}

const LANG_OPTIONS: Array<{ code: Language; label: string }> = [
  { code: 'en', label: 'EN' },
  { code: 'fr', label: 'FR' },
  { code: 'ar', label: 'عربي' },
];

export function MobileHomeTab({
  lang,
  theme,
  onLanguageChange,
  onToggleTheme,
  onNavigateTab,
  onSelectService,
}: MobileHomeTabProps) {
  const clinicStatus = getClinicStatus();
  const isDark = theme === 'dark';
  const featuredServices = SERVICES.slice(0, 3);

  return (
    <div className="space-y-5 px-4 pt-4 pb-6">
      {/* Primary Clinic Hero Card */}
      <section className="rounded-3xl border border-[#DCE5E3] bg-white p-4 dark:border-[#243834] dark:bg-[#121E1C]">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span
            className={`font-semibold ${
              clinicStatus.isOpen
                ? 'text-[#0F5C4D] dark:text-[#4CD4B8]'
                : 'text-[#11221F] dark:text-[#EEF5F3]'
            }`}
          >
            {t(clinicStatus.statusLabel, lang)}
          </span>
          <span className="font-mono text-[11px] font-medium tabular-nums text-[#465B57] dark:text-[#A3B8B3]">
            {t(clinicStatus.detailLabel, lang)}
          </span>
        </div>

        <h1 className="mt-2.5 font-display text-[1.6rem] font-semibold leading-[1.18] tracking-tight text-[#11221F] [text-wrap:balance] dark:text-[#F0F6F4]">
          {t(UI_COPY.hero.headline, lang)}
        </h1>

        <p className="mt-2.5 text-sm leading-relaxed text-[#465B57] dark:text-[#A3B8B3]">
          {t(UI_COPY.hero.subhead, lang)}
        </p>

        {/* Primary Consultation Direct-Call CTA */}
        <a
          href={CLINIC_INFO.phoneHref}
          data-testid="mobile-hero-call-cta"
          className="mt-4 flex min-h-[56px] w-full flex-col items-center justify-center gap-0.5 rounded-2xl bg-[#0F5C4D] px-4 py-2.5 text-white transition-transform duration-150 active:scale-[0.98] dark:bg-[#1E8A75] dark:text-[#071411]"
        >
          <span className="inline-flex items-center gap-2 text-sm font-semibold whitespace-nowrap">
            <Phone className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{t(UI_COPY.hero.primaryCta, lang)}</span>
          </span>
          <span dir="ltr" className="font-mono text-xs font-medium tabular-nums whitespace-nowrap opacity-90">
            {CLINIC_INFO.phoneDisplay}
          </span>
        </a>

        {/* Compact visual framing */}
        <div className="mt-4">
          <HeroClinicVisual lang={lang} theme={theme} compact />
        </div>
      </section>

      {/* Quick Action 2-Column Touch Grid */}
      <section className="grid grid-cols-2 gap-3" aria-label="Quick clinic actions">
        <a
          href={CLINIC_INFO.googleMapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex min-h-[76px] flex-col justify-between rounded-2xl border border-[#DCE5E3] bg-white p-4 transition-transform duration-150 active:scale-[0.98] dark:border-[#243834] dark:bg-[#121E1C]"
        >
          <div className="flex items-center justify-between">
            <MapPin className="h-5 w-5 text-[#0F5C4D] dark:text-[#4CD4B8]" aria-hidden="true" />
            <ExternalLink className="h-3.5 w-3.5 text-[#708580]" aria-hidden="true" />
          </div>
          <div className="mt-3">
            <p className="text-sm font-semibold text-[#11221F] dark:text-[#F0F6F4]">
              {t(UI_COPY.mobileUi.quickActions.directions, lang)}
            </p>
            <p className="text-xs text-[#465B57] dark:text-[#A3B8B3]">
              {t(UI_COPY.mobileUi.quickActions.directionsSub, lang)}
            </p>
          </div>
        </a>

        <button
          type="button"
          onClick={() => onNavigateTab('visit')}
          className="flex min-h-[76px] flex-col justify-between rounded-2xl border border-[#DCE5E3] bg-white p-4 text-start transition-transform duration-150 active:scale-[0.98] cursor-pointer dark:border-[#243834] dark:bg-[#121E1C]"
        >
          <div className="flex items-center justify-between">
            <Clock className="h-5 w-5 text-[#0F5C4D] dark:text-[#4CD4B8]" aria-hidden="true" />
            <ChevronRight
              className="h-4 w-4 text-[#708580] rtl:rotate-180"
              aria-hidden="true"
            />
          </div>
          <div className="mt-3">
            <p className="text-sm font-semibold text-[#11221F] dark:text-[#F0F6F4]">
              {t(UI_COPY.mobileUi.quickActions.hours, lang)}
            </p>
            <p className="text-xs text-[#465B57] dark:text-[#A3B8B3]">
              {t(UI_COPY.mobileUi.quickActions.hoursSub, lang)}
            </p>
          </div>
        </button>
      </section>

      {/* 2x2 Verified Clinic Facts (Info & Hours Untouched) */}
      <section className="grid grid-cols-2 gap-3">
        <div className="rounded-2xl border border-[#DCE5E3] bg-white p-4 dark:border-[#243834] dark:bg-[#121E1C]">
          <div className="flex items-baseline gap-1.5">
            <span dir="ltr" className="inline-flex items-baseline gap-1">
              <span className="font-mono text-2xl font-semibold tabular-nums text-[#11221F] dark:text-[#F0F6F4]">
                {CLINIC_INFO.googleRating}
              </span>
              <span className="font-mono text-xs tabular-nums text-[#465B57] dark:text-[#A3B8B3]">
                / 5
              </span>
            </span>
            <Star
              className="h-3.5 w-3.5 self-center fill-[#B45309] text-[#B45309] dark:fill-[#F2B749] dark:text-[#F2B749]"
              aria-hidden="true"
            />
          </div>
          <p className="mt-1.5 text-xs font-semibold text-[#11221F] dark:text-[#EEF5F3]">
            {t(UI_COPY.strip.ratingLabel, lang)}
          </p>
          <p className="mt-0.5 text-[11px] text-[#465B57] dark:text-[#A3B8B3]">
            {t(UI_COPY.strip.ratingSub, lang)}
          </p>
        </div>

        <div className="rounded-2xl border border-[#DCE5E3] bg-white p-4 dark:border-[#243834] dark:bg-[#121E1C]">
          <p className="font-display text-lg font-semibold leading-tight text-[#11221F] dark:text-[#F0F6F4]">
            {t(UI_COPY.strip.specialtyTitle, lang)}
          </p>
          <p className="mt-1.5 text-xs font-medium text-[#0F5C4D] dark:text-[#4CD4B8]">
            {t(UI_COPY.strip.specialtySub, lang)}
          </p>
          <p className="mt-0.5 text-[11px] text-[#465B57] dark:text-[#A3B8B3]">
            {t(UI_COPY.strip.specialtyNote, lang)}
          </p>
        </div>

        <div className="rounded-2xl border border-[#DCE5E3] bg-white p-4 dark:border-[#243834] dark:bg-[#121E1C]">
          <p className="font-display text-lg font-semibold leading-tight text-[#11221F] dark:text-[#F0F6F4]">
            {t(UI_COPY.strip.accessTitle, lang)}
          </p>
          <p className="mt-1.5 text-xs font-medium text-[#11221F] dark:text-[#EEF5F3]">
            {t(UI_COPY.strip.accessSub, lang)}
          </p>
          <p className="mt-0.5 text-[11px] text-[#465B57] dark:text-[#A3B8B3]">
            {t(CLINIC_INFO.addressLine1, lang)}
          </p>
        </div>

        <div className="rounded-2xl border border-[#DCE5E3] bg-white p-4 dark:border-[#243834] dark:bg-[#121E1C]">
          <p
            className={`font-display text-lg font-semibold leading-tight ${
              clinicStatus.isOpen
                ? 'text-[#0F5C4D] dark:text-[#4CD4B8]'
                : 'text-[#11221F] dark:text-[#F0F6F4]'
            }`}
          >
            {t(clinicStatus.statusLabel, lang)}
          </p>
          <p className="mt-1.5 font-mono text-xs tabular-nums text-[#11221F] dark:text-[#EEF5F3]">
            {t(clinicStatus.detailLabel, lang)}
          </p>
          <p className="mt-0.5 text-[11px] text-[#465B57] dark:text-[#A3B8B3]">
            {t(UI_COPY.strip.hoursNote, lang)}
          </p>
        </div>
      </section>

      {/* Featured Clinical Services Tap Rows */}
      <section className="rounded-3xl border border-[#DCE5E3] bg-white p-4 dark:border-[#243834] dark:bg-[#121E1C]">
        <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#EEF3F2] dark:border-[#1E302C]">
          <h2 className="font-display text-lg font-semibold text-[#11221F] dark:text-[#F0F6F4]">
            {t(UI_COPY.mobileUi.featuredCareTitle, lang)}
          </h2>
          <button
            type="button"
            onClick={() => onNavigateTab('services')}
            className="min-h-[40px] px-2 text-xs font-semibold text-[#0F5C4D] whitespace-nowrap cursor-pointer dark:text-[#4CD4B8]"
          >
            {t(UI_COPY.mobileUi.seeAllServices, lang)}
          </button>
        </div>

        <div className="divide-y divide-[#EEF3F2] dark:divide-[#1E302C]">
          {featuredServices.map((service) => (
            <button
              key={service.id}
              type="button"
              onClick={() => onSelectService(service)}
              className="flex min-h-[64px] w-full items-center justify-between gap-3 py-3 text-start transition-opacity active:opacity-75 cursor-pointer"
            >
              <div className="flex min-w-0 items-start gap-3">
                <span
                  dir="ltr"
                  className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#EEF3F2] font-mono text-xs font-semibold tabular-nums text-[#0F5C4D] dark:bg-[#172824] dark:text-[#4CD4B8]"
                >
                  {service.number}
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-semibold leading-snug text-[#11221F] dark:text-[#F0F6F4]">
                    {t(service.title, lang)}
                  </p>
                  <p className="mt-0.5 truncate text-xs text-[#465B57] dark:text-[#A3B8B3]">
                    {t(service.subtitle, lang)}
                  </p>
                </div>
              </div>
              <ChevronRight
                className="h-4 w-4 shrink-0 text-[#708580] rtl:rotate-180"
                aria-hidden="true"
              />
            </button>
          ))}
        </div>
      </section>

      {/* Thumb-Zone Language & Theme Card */}
      <section className="rounded-2xl border border-[#DCE5E3] bg-white p-4 dark:border-[#243834] dark:bg-[#121E1C]">
        <p className="text-xs font-medium text-[#465B57] dark:text-[#A3B8B3]">
          {t(UI_COPY.mobileUi.displayPrefs.title, lang)}
        </p>
        <div className="mt-3 flex items-center justify-between gap-2">
          <div
            role="group"
            aria-label={t(UI_COPY.hero.languageLabel, lang)}
            className="inline-flex items-center rounded-xl border border-[#DCE5E3] bg-[#F8FAFB] p-1 dark:border-[#243834] dark:bg-[#0D1715]"
          >
            {LANG_OPTIONS.map((option) => {
              const active = lang === option.code;
              return (
                <button
                  key={option.code}
                  type="button"
                  onClick={() => onLanguageChange(option.code)}
                  aria-pressed={active}
                  className={`min-h-[38px] rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#11221F] text-white dark:bg-[#1E8A75] dark:text-[#071411]'
                      : 'text-[#465B57] dark:text-[#A3B8B3]'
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
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#DCE5E3] bg-[#F8FAFB] px-3.5 py-2 text-xs font-semibold text-[#11221F] whitespace-nowrap cursor-pointer dark:border-[#243834] dark:bg-[#0D1715] dark:text-[#EEF5F3]"
          >
            {isDark ? (
              <>
                <Sun className="h-4 w-4 text-[#F2C14E]" aria-hidden="true" />
                <span>{t(UI_COPY.theme.lightLabel, lang)}</span>
              </>
            ) : (
              <>
                <Moon className="h-4 w-4 text-[#0F5C4D]" aria-hidden="true" />
                <span>{t(UI_COPY.theme.darkLabel, lang)}</span>
              </>
            )}
          </button>
        </div>
      </section>
    </div>
  );
}
