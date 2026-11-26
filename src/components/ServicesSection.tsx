import { useState } from 'react';
import { Phone } from 'lucide-react';
import {
  CLINIC_INFO,
  SERVICES,
  UI_COPY,
  t,
  type ServiceCategory,
  type VeterinaryService,
} from '../data/clinicContent';
import type { Language } from '../utils/language';

interface ServicesSectionProps {
  lang: Language;
}

const CATEGORY_ORDER: ServiceCategory[] = ['all', 'surgery', 'medicine', 'diagnostics'];

export function ServicesSection({ lang }: ServicesSectionProps) {
  const [activeCategory, setActiveCategory] = useState<ServiceCategory>('all');

  const visibleServices =
    activeCategory === 'all'
      ? SERVICES
      : SERVICES.filter((service) => service.category === activeCategory);

  const getSpanClass = (_service: VeterinaryService, index: number): string => {
    if (activeCategory === 'all') {
      if (index === 0 || index === 1) return 'lg:col-span-6';
      return 'lg:col-span-3';
    }
    return 'lg:col-span-6';
  };

  return (
    <section
      id="services"
      className="scroll-mt-20 border-b border-[#DCE5E3] bg-white py-20 transition-colors duration-200 lg:py-24 dark:border-[#223531] dark:bg-[#0F1A18]"
    >
      <div className="mx-auto max-w-[1280px] px-6 lg:px-10">
        {/* Section header + segmented category filter */}
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-medium tracking-wide text-[#0F5C4D] dark:text-[#4CD4B8]">
              {t(UI_COPY.servicesSection.kicker, lang)}
            </p>
            <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-[#11221F] sm:text-4xl [text-wrap:balance] dark:text-[#F0F6F4]">
              {t(UI_COPY.servicesSection.heading, lang)}
            </h2>
          </div>

          <div
            role="tablist"
            aria-label={
              lang === 'ar'
                ? 'تصفية الخدمات البيطرية'
                : lang === 'fr'
                  ? 'Filtrer les soins'
                  : 'Filter veterinary services'
            }
            className="flex flex-wrap items-center gap-1 rounded-xl border border-[#DCE5E3] bg-[#F8FAFB] p-1 dark:border-[#243834] dark:bg-[#121E1C]"
          >
            {CATEGORY_ORDER.map((category) => {
              const isSelected = activeCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveCategory(category)}
                  className={`min-h-[40px] rounded-lg px-3.5 py-2 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F5C4D] ${
                    isSelected
                      ? 'bg-[#0F5C4D] text-white dark:bg-[#1E8A75] dark:text-[#071411]'
                      : 'text-[#465B57] hover:bg-[#EEF3F2] hover:text-[#11221F] dark:text-[#A3B8B3] dark:hover:bg-[#1B2C28] dark:hover:text-[#EEF5F3]'
                  }`}
                >
                  {t(UI_COPY.servicesSection.filters[category], lang)}
                </button>
              );
            })}
          </div>
        </div>

        {/* Asymmetric bento grid of veterinary services */}
        <div
          data-testid="services-grid"
          className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-12"
        >
          {visibleServices.map((service, index) => {
            const isMarquee = activeCategory === 'all' && index < 2;
            return (
              <article
                key={service.id}
                className={`flex flex-col justify-between rounded-2xl border border-[#DCE5E3] p-6 sm:p-7 transition-colors duration-150 hover:border-[#0F5C4D]/45 dark:border-[#243834] dark:hover:border-[#4CD4B8]/45 ${
                  isMarquee
                    ? 'bg-[#F8FAFB] dark:bg-[#13221F]'
                    : 'bg-white dark:bg-[#121E1C]'
                } ${getSpanClass(service, index)}`}
              >
                <div>
                  <div className="flex items-center justify-between gap-3 text-xs text-[#465B57] dark:text-[#A3B8B3]">
                    <span
                      dir="ltr"
                      className="font-mono font-medium tabular-nums text-[#0F5C4D] dark:text-[#4CD4B8]"
                    >
                      {service.number}.
                    </span>
                    <span className="truncate">{t(service.subtitle, lang)}</span>
                  </div>

                  <h3 className="mt-3 font-display text-xl font-semibold leading-snug text-[#11221F] sm:text-2xl dark:text-[#F0F6F4]">
                    {t(service.title, lang)}
                  </h3>

                  <p className="mt-3 text-sm leading-relaxed text-[#465B57] dark:text-[#A3B8B3]">
                    {t(service.summary, lang)}
                  </p>

                  <ul className="mt-5 space-y-2 border-t border-[#DCE5E3] pt-4 text-sm text-[#11221F] dark:border-[#223531] dark:text-[#DCE9E6]">
                    {service.procedures[lang].map((proc) => (
                      <li key={proc} className="flex items-start gap-2.5">
                        <span
                          aria-hidden="true"
                          className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[#0F5C4D] dark:bg-[#4CD4B8]"
                        />
                        <span className="leading-snug">{proc}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6 flex items-center justify-between gap-3 border-t border-[#DCE5E3] pt-4 dark:border-[#223531]">
                  <span className="text-xs text-[#465B57] dark:text-[#96ACA7]">
                    {t(service.typicalDuration, lang)}
                  </span>

                  <a
                    href={CLINIC_INFO.phoneHref}
                    aria-label={`${t(UI_COPY.servicesSection.callAction, lang)}: ${t(service.title, lang)}`}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold text-[#0F5C4D] whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#0F5C4D]/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F5C4D] dark:text-[#4CD4B8] dark:hover:bg-[#4CD4B8]/12"
                  >
                    <Phone className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{t(UI_COPY.servicesSection.callAction, lang)}</span>
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
