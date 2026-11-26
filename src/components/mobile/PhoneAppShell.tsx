import { useState } from 'react';
import {
  BookOpen,
  Home,
  MapPin,
  Moon,
  Phone,
  Stethoscope,
  Sun,
} from 'lucide-react';
import {
  CLINIC_INFO,
  UI_COPY,
  t,
  type VeterinaryService,
} from '../../data/clinicContent';
import type { Language } from '../../utils/language';
import type { MobileTabId } from '../../utils/mobileView';
import type { Theme } from '../../utils/theme';
import { MobileGuideTab } from './MobileGuideTab';
import { MobileHomeTab } from './MobileHomeTab';
import { MobileServicesTab } from './MobileServicesTab';
import { MobileVisitTab } from './MobileVisitTab';
import { ServiceDetailSheet } from './ServiceDetailSheet';

interface PhoneAppShellProps {
  lang: Language;
  theme: Theme;
  onLanguageChange: (lang: Language) => void;
  onToggleTheme: () => void;
}

const NEXT_LANG: Record<Language, Language> = {
  en: 'fr',
  fr: 'ar',
  ar: 'en',
};

const LANG_SHORT_LABEL: Record<Language, string> = {
  en: 'EN',
  fr: 'FR',
  ar: 'عربي',
};

export function PhoneAppShell({
  lang,
  theme,
  onLanguageChange,
  onToggleTheme,
}: PhoneAppShellProps) {
  const [activeTab, setActiveTab] = useState<MobileTabId>('home');
  const [selectedService, setSelectedService] = useState<VeterinaryService | null>(null);
  const isDark = theme === 'dark';

  const handleTabChange = (nextTab: MobileTabId) => {
    setActiveTab(nextTab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const tabItems: Array<{
    id: MobileTabId;
    label: string;
    icon: typeof Home;
  }> = [
    { id: 'home', label: t(UI_COPY.mobileUi.tabs.home, lang), icon: Home },
    { id: 'services', label: t(UI_COPY.mobileUi.tabs.services, lang), icon: Stethoscope },
    { id: 'guide', label: t(UI_COPY.mobileUi.tabs.guide, lang), icon: BookOpen },
    { id: 'visit', label: t(UI_COPY.mobileUi.tabs.visit, lang), icon: MapPin },
  ];

  const activeTitle =
    activeTab === 'home'
      ? t(UI_COPY.mobileUi.homeLocationShort, lang)
      : t(UI_COPY.mobileUi.tabs[activeTab], lang);

  return (
    <div
      data-testid="phone-ui-shell"
      className="relative flex min-h-screen w-full flex-col bg-[#F8FAFB] text-[#11221F] transition-colors duration-200 dark:bg-[#0B1412] dark:text-[#EEF5F3]"
    >
      {/* Compact Mobile Top App Bar (48px) */}
      <header
        data-testid="mobile-top-bar"
        className="sticky top-0 z-30 flex h-12 items-center justify-between gap-2 border-b border-[#DCE5E3] bg-[#F8FAFB]/95 px-3 backdrop-blur-md dark:border-[#223531] dark:bg-[#0B1412]/95"
      >
        <button
          type="button"
          onClick={() => handleTabChange('home')}
          dir="ltr"
          className="flex min-h-[44px] items-center px-1 font-display text-xl font-semibold tracking-tight text-[#11221F] whitespace-nowrap shrink-0 cursor-pointer dark:text-[#F0F6F4]"
        >
          {CLINIC_INFO.brandShort}
        </button>

        <span className="truncate text-xs font-medium text-[#465B57] dark:text-[#A3B8B3]">
          {activeTitle}
        </span>

        <div className="flex items-center gap-0.5 shrink-0">
          <button
            type="button"
            onClick={() => onLanguageChange(NEXT_LANG[lang])}
            aria-label={`${t(UI_COPY.hero.languageLabel, lang)}: ${LANG_SHORT_LABEL[lang]}`}
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg px-2 text-xs font-semibold text-[#11221F] cursor-pointer dark:text-[#EEF5F3]"
          >
            {LANG_SHORT_LABEL[lang]}
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={
              isDark
                ? t(UI_COPY.theme.switchToLight, lang)
                : t(UI_COPY.theme.switchToDark, lang)
            }
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-[#11221F] cursor-pointer dark:text-[#EEF5F3]"
          >
            {isDark ? (
              <Sun className="h-4 w-4 text-[#F2C14E]" aria-hidden="true" />
            ) : (
              <Moon className="h-4 w-4 text-[#0F5C4D]" aria-hidden="true" />
            )}
          </button>

          <a
            href={CLINIC_INFO.phoneHref}
            aria-label={t(UI_COPY.nav.cta, lang)}
            className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl bg-[#0F5C4D] text-white transition-transform active:scale-95 dark:bg-[#1E8A75] dark:text-[#071411]"
          >
            <Phone className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>
      </header>

      {/* Active Tab Scroll Surface */}
      <main className="flex-1 pb-20">
        {activeTab === 'home' && (
          <MobileHomeTab
            lang={lang}
            theme={theme}
            onLanguageChange={onLanguageChange}
            onToggleTheme={onToggleTheme}
            onNavigateTab={handleTabChange}
            onSelectService={setSelectedService}
          />
        )}
        {activeTab === 'services' && (
          <MobileServicesTab lang={lang} onSelectService={setSelectedService} />
        )}
        {activeTab === 'guide' && <MobileGuideTab lang={lang} />}
        {activeTab === 'visit' && <MobileVisitTab lang={lang} theme={theme} />}
      </main>

      {/* Fixed Bottom Tab Bar (64px) */}
      <nav
        data-testid="mobile-bottom-nav"
        aria-label={
          lang === 'ar'
            ? 'شريط التنقل السفلي'
            : lang === 'fr'
              ? 'Navigation mobile'
              : 'Mobile navigation'
        }
        className="fixed bottom-0 left-0 right-0 z-40 border-t border-[#DCE5E3] bg-white/95 backdrop-blur-md pb-safe dark:border-[#223531] dark:bg-[#0F1A18]/95"
      >
        <div className="grid h-16 grid-cols-4 items-center px-1">
          {tabItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleTabChange(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative flex min-h-[48px] flex-col items-center justify-center gap-1 rounded-xl px-1 transition-colors cursor-pointer ${
                  isActive
                    ? 'text-[#0F5C4D] dark:text-[#4CD4B8]'
                    : 'text-[#5A706B] dark:text-[#8CA39E]'
                }`}
              >
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute top-0 h-[2.5px] w-7 rounded-full bg-[#0F5C4D] dark:bg-[#4CD4B8]"
                  />
                )}
                <Icon
                  className="h-[21px] w-[21px]"
                  strokeWidth={isActive ? 2.25 : 1.75}
                  aria-hidden="true"
                />
                <span className="text-[11px] font-medium leading-none tracking-tight whitespace-nowrap">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Service Detail Bottom Sheet */}
      <ServiceDetailSheet
        service={selectedService}
        lang={lang}
        onClose={() => setSelectedService(null)}
      />
    </div>
  );
}
