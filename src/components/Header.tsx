import { useState } from 'react';
import { Menu, Phone, X } from 'lucide-react';
import { CLINIC_INFO, UI_COPY, t } from '../data/clinicContent';
import type { Language } from '../utils/language';

interface HeaderProps {
  lang: Language;
}

export function Header({ lang }: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems = [
    { href: '#services', label: t(UI_COPY.nav.services, lang) },
    { href: '#orthopedics', label: t(UI_COPY.nav.orthopedics, lang) },
    { href: '#clinic', label: t(UI_COPY.nav.clinic, lang) },
    { href: '#visit', label: t(UI_COPY.nav.visit, lang) },
  ];

  const menuAriaLabel = mobileMenuOpen
    ? lang === 'ar'
      ? 'إغلاق القائمة'
      : lang === 'fr'
        ? 'Fermer le menu'
        : 'Close navigation menu'
    : lang === 'ar'
      ? 'فتح القائمة'
      : lang === 'fr'
        ? 'Ouvrir le menu'
        : 'Open navigation menu';

  return (
    <header className="sticky top-0 z-40 h-16 border-b border-[#DCE5E3] bg-[#F8FAFB]/95 backdrop-blur-md transition-colors duration-200 dark:border-[#223531] dark:bg-[#0B1412]/95">
      <div className="mx-auto flex h-full max-w-[1280px] items-center justify-between gap-8 px-6 lg:px-10">
        {/* Zone 1: Single text wordmark */}
        <a
          href="#top"
          dir="ltr"
          className="font-display text-2xl font-semibold tracking-tight text-[#11221F] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0F5C4D] dark:text-[#EEF5F3] dark:focus-visible:outline-[#3BB89F]"
        >
          {CLINIC_INFO.brandShort}
        </a>

        {/* Zone 2: 4 clean single-line navigation links */}
        <nav
          aria-label={
            lang === 'ar'
              ? 'التنقل الرئيسي'
              : lang === 'fr'
                ? 'Navigation principale'
                : 'Primary navigation'
          }
          className="hidden md:flex items-center gap-8 text-sm font-medium text-[#465B57] dark:text-[#A3B8B3]"
        >
          {navItems.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="relative py-1 whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-[#11221F] after:absolute after:bottom-0 after:start-0 after:h-[1.5px] after:w-0 after:bg-[#0F5C4D] after:transition-[width] after:duration-150 hover:after:w-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0F5C4D] dark:hover:text-[#EEF5F3] dark:after:bg-[#3BB89F]"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Single primary call action (+ mobile menu button on narrow viewports) */}
        <div className="flex items-center gap-3 shrink-0">
          <a
            href={CLINIC_INFO.phoneHref}
            className="hidden sm:inline-flex items-center justify-center gap-2 rounded-lg bg-[#0F5C4D] px-5 py-2.5 text-sm font-semibold text-white whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#0B463B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F5C4D] dark:bg-[#1E8A75] dark:text-[#071411] dark:hover:bg-[#29A38B]"
          >
            <Phone className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{t(UI_COPY.nav.cta, lang)}</span>
          </a>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={menuAriaLabel}
            className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-[#DCE5E3] bg-white text-[#11221F] md:hidden transition-colors hover:bg-[#EEF3F2] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F5C4D] cursor-pointer dark:border-[#243834] dark:bg-[#121E1C] dark:text-[#EEF5F3] dark:hover:bg-[#1B2C28]"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileMenuOpen && (
        <div
          id="mobile-nav-drawer"
          className="border-b border-[#DCE5E3] bg-white px-6 py-5 shadow-sm md:hidden dark:border-[#223531] dark:bg-[#121E1C]"
        >
          <nav
            aria-label={
              lang === 'ar'
                ? 'قائمة الهاتف'
                : lang === 'fr'
                  ? 'Navigation mobile'
                  : 'Mobile navigation'
            }
            className="flex flex-col gap-1"
          >
            {navItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className="flex min-h-[44px] items-center rounded-md px-3 text-base font-medium text-[#11221F] transition-colors hover:bg-[#EEF3F2] dark:text-[#EEF5F3] dark:hover:bg-[#1B2C28]"
              >
                {item.label}
              </a>
            ))}
            <a
              href={CLINIC_INFO.phoneHref}
              onClick={() => setMobileMenuOpen(false)}
              className="mt-3 flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[#0F5C4D] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0B463B] dark:bg-[#1E8A75] dark:text-[#071411] dark:hover:bg-[#29A38B]"
            >
              <Phone className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{t(UI_COPY.nav.cta, lang)}</span>
              <span dir="ltr" className="font-mono text-xs tabular-nums">
                · {CLINIC_INFO.phoneDisplay}
              </span>
            </a>
          </nav>
        </div>
      )}
    </header>
  );
}
