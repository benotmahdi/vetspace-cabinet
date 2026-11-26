import { Moon, Sun } from 'lucide-react';
import { CLINIC_INFO, UI_COPY, t } from '../data/clinicContent';
import type { Language } from '../utils/language';
import type { Theme } from '../utils/theme';

interface FooterProps {
  lang: Language;
  onLanguageChange: (lang: Language) => void;
  theme: Theme;
  onToggleTheme: () => void;
}

export function Footer({ lang, onLanguageChange, theme, onToggleTheme }: FooterProps) {
  const isDark = theme === 'dark';

  return (
    <footer className="border-t border-[#DCE5E3] bg-white transition-colors duration-200 dark:border-[#223531] dark:bg-[#0F1A18]">
      <div className="mx-auto max-w-[1280px] px-6 py-12 lg:px-10">
        <div className="flex flex-col gap-8 md:flex-row md:items-center md:justify-between">
          <div>
            <a
              href="#top"
              dir="ltr"
              className="font-display text-2xl font-semibold tracking-tight text-[#11221F] dark:text-[#F0F6F4]"
            >
              {CLINIC_INFO.brandShort}
            </a>
            <p className="mt-2 text-sm text-[#465B57] dark:text-[#A3B8B3]">
              {t(UI_COPY.footer.rights, lang)}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-sm text-[#465B57] dark:text-[#A3B8B3]">
            <a
              href="#services"
              className="transition-colors hover:text-[#11221F] dark:hover:text-[#F0F6F4]"
            >
              {t(UI_COPY.nav.services, lang)}
            </a>
            <a
              href="#orthopedics"
              className="transition-colors hover:text-[#11221F] dark:hover:text-[#F0F6F4]"
            >
              {t(UI_COPY.nav.orthopedics, lang)}
            </a>
            <a
              href="#clinic"
              className="transition-colors hover:text-[#11221F] dark:hover:text-[#F0F6F4]"
            >
              {t(UI_COPY.nav.clinic, lang)}
            </a>
            <a
              href={CLINIC_INFO.phoneHref}
              dir="ltr"
              className="font-mono text-xs font-medium tabular-nums text-[#11221F] hover:text-[#0F5C4D] dark:text-[#EEF5F3] dark:hover:text-[#4CD4B8]"
            >
              {CLINIC_INFO.phoneDisplay}
            </a>
            <a
              href={CLINIC_INFO.googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-[#0F5C4D] dark:hover:text-[#4CD4B8]"
            >
              Google Maps
            </a>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-[#EEF3F2] pt-6 text-xs text-[#5C716D] dark:border-[#1E302C] dark:text-[#8FA5A0]">
          <p>
            © {new Date().getFullYear()} {t(CLINIC_INFO.fullName, lang)}
          </p>

          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => onLanguageChange('en')}
                className={`cursor-pointer transition-colors ${
                  lang === 'en'
                    ? 'font-semibold text-[#11221F] dark:text-[#F0F6F4]'
                    : 'hover:text-[#11221F] dark:hover:text-[#F0F6F4]'
                }`}
              >
                English
              </button>
              <span aria-hidden="true">/</span>
              <button
                type="button"
                onClick={() => onLanguageChange('fr')}
                className={`cursor-pointer transition-colors ${
                  lang === 'fr'
                    ? 'font-semibold text-[#11221F] dark:text-[#F0F6F4]'
                    : 'hover:text-[#11221F] dark:hover:text-[#F0F6F4]'
                }`}
              >
                Français
              </button>
              <span aria-hidden="true">/</span>
              <button
                type="button"
                onClick={() => onLanguageChange('ar')}
                className={`cursor-pointer transition-colors ${
                  lang === 'ar'
                    ? 'font-semibold text-[#11221F] dark:text-[#F0F6F4]'
                    : 'hover:text-[#11221F] dark:hover:text-[#F0F6F4]'
                }`}
              >
                العربية
              </button>
            </div>

            <span aria-hidden="true" className="text-[#DCE5E3] dark:text-[#243834]">
              |
            </span>

            <button
              type="button"
              onClick={onToggleTheme}
              className="inline-flex items-center gap-1.5 font-medium text-[#11221F] transition-colors hover:text-[#0F5C4D] cursor-pointer dark:text-[#EEF5F3] dark:hover:text-[#4CD4B8]"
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
      </div>
    </footer>
  );
}
