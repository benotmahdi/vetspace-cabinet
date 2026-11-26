import { useEffect, useState } from 'react';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { ServicesSection } from './components/ServicesSection';
import { OrthopedicsSection } from './components/OrthopedicsSection';
import { ClinicSection } from './components/ClinicSection';
import { VisitAndBookingSection } from './components/VisitAndBookingSection';
import { Footer } from './components/Footer';
import { PhoneAppShell } from './components/mobile/PhoneAppShell';
import { CLINIC_INFO, t } from './data/clinicContent';
import {
  LANGUAGE_STORAGE_KEY,
  getBrowserInitialLanguage,
  getLanguageDirection,
  type Language,
} from './utils/language';
import { MOBILE_BREAKPOINT_PX, isPhoneViewport } from './utils/mobileView';
import {
  THEME_STORAGE_KEY,
  getBrowserInitialTheme,
  toggleTheme,
  type Theme,
} from './utils/theme';

export default function App() {
  const [lang, setLang] = useState<Language>(() => getBrowserInitialLanguage());
  const [theme, setTheme] = useState<Theme>(() => getBrowserInitialTheme());
  const [isPhone, setIsPhone] = useState<boolean>(() =>
    typeof window !== 'undefined' ? isPhoneViewport(window.innerWidth) : false
  );

  useEffect(() => {
    const mediaQuery = window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT_PX - 1}px)`);
    const syncViewport = () => {
      setIsPhone(isPhoneViewport(window.innerWidth));
    };
    syncViewport();
    mediaQuery.addEventListener('change', syncViewport);
    window.addEventListener('resize', syncViewport);
    return () => {
      mediaQuery.removeEventListener('change', syncViewport);
      window.removeEventListener('resize', syncViewport);
    };
  }, []);

  useEffect(() => {
    const dir = getLanguageDirection(lang);
    document.documentElement.lang = lang;
    document.documentElement.dir = dir;
    document.title = t(CLINIC_INFO.fullName, lang);
  }, [lang]);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  const handleLanguageChange = (nextLang: Language) => {
    setLang(nextLang);
    try {
      window.localStorage.setItem(LANGUAGE_STORAGE_KEY, nextLang);
    } catch {
      // Ignore storage restrictions
    }
  };

  const handleToggleTheme = () => {
    setTheme((prev) => {
      const next = toggleTheme(prev);
      try {
        window.localStorage.setItem(THEME_STORAGE_KEY, next);
      } catch {
        // Ignore storage restrictions
      }
      return next;
    });
  };

  if (isPhone) {
    return (
      <PhoneAppShell
        lang={lang}
        theme={theme}
        onLanguageChange={handleLanguageChange}
        onToggleTheme={handleToggleTheme}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFB] text-[#11221F] transition-colors duration-200 dark:bg-[#0B1412] dark:text-[#EEF5F3]">
      <Header lang={lang} />
      <main>
        <HeroSection
          lang={lang}
          onLanguageChange={handleLanguageChange}
          theme={theme}
          onToggleTheme={handleToggleTheme}
        />
        <ServicesSection lang={lang} />
        <OrthopedicsSection lang={lang} />
        <ClinicSection lang={lang} />
        <VisitAndBookingSection lang={lang} theme={theme} />
      </main>
      <Footer
        lang={lang}
        onLanguageChange={handleLanguageChange}
        theme={theme}
        onToggleTheme={handleToggleTheme}
      />
    </div>
  );
}
