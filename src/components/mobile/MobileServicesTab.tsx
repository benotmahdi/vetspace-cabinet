import { useState } from 'react';
import { ChevronRight, Phone } from 'lucide-react';
import {
  CLINIC_INFO,
  OSTEOSYNTHESIS_STEPS,
  SERVICES,
  UI_COPY,
  t,
  type ServiceCategory,
  type VeterinaryService,
} from '../../data/clinicContent';
import type { Language } from '../../utils/language';
import { OrthopedicVisual } from '../ClinicVisuals';

interface MobileServicesTabProps {
  lang: Language;
  onSelectService: (service: VeterinaryService) => void;
}

const CATEGORY_ORDER: ServiceCategory[] = ['all', 'surgery', 'medicine', 'diagnostics'];

export function MobileServicesTab({ lang, onSelectService }: MobileServicesTabProps) {
  const [activeCategory, setActiveCategory] = useState<ServiceCategory>('all');

  const visibleServices =
    activeCategory === 'all'
      ? SERVICES
      : SERVICES.filter((service) => service.category === activeCategory);

  return (
    <div className="space-y-5 px-4 pt-4 pb-6">
      {/* Header */}
      <div>
        <p className="text-xs font-medium text-[#0F5C4D] dark:text-[#4CD4B8]">
          {t(UI_COPY.servicesSection.kicker, lang)}
        </p>
        <h1 className="mt-1 font-display text-2xl font-semibold leading-tight text-[#11221F] [text-wrap:balance] dark:text-[#F0F6F4]">
          {t(UI_COPY.servicesSection.heading, lang)}
        </h1>
      </div>

      {/* Horizontal Touch Category Rail */}
      <div
        role="tablist"
        aria-label={
          lang === 'ar'
            ? 'تصفية الخدمات البيطرية'
            : lang === 'fr'
              ? 'Filtrer les soins'
              : 'Filter veterinary services'
        }
        className="no-scrollbar -mx-4 flex items-center gap-2 overflow-x-auto px-4 py-0.5"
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
              className={`min-h-[44px] shrink-0 rounded-xl px-4 py-2 text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                isSelected
                  ? 'bg-[#0F5C4D] text-white dark:bg-[#1E8A75] dark:text-[#071411]'
                  : 'border border-[#DCE5E3] bg-white text-[#465B57] dark:border-[#243834] dark:bg-[#121E1C] dark:text-[#A3B8B3]'
              }`}
            >
              {t(UI_COPY.servicesSection.filters[category], lang)}
            </button>
          );
        })}
      </div>

      {/* Interactive Service Tap List */}
      <div
        data-testid="mobile-services-list"
        className="divide-y divide-[#EEF3F2] rounded-3xl border border-[#DCE5E3] bg-white px-4 dark:divide-[#1E302C] dark:border-[#243834] dark:bg-[#121E1C]"
      >
        {visibleServices.map((service) => (
          <div key={service.id} className="flex items-center gap-2 py-3.5">
            <button
              type="button"
              onClick={() => onSelectService(service)}
              className="flex min-h-[56px] min-w-0 flex-1 items-start gap-3 text-start transition-opacity active:opacity-75 cursor-pointer"
            >
              <span
                dir="ltr"
                className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#EEF3F2] font-mono text-xs font-semibold tabular-nums text-[#0F5C4D] dark:bg-[#172824] dark:text-[#4CD4B8]"
              >
                {service.number}
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold leading-snug text-[#11221F] dark:text-[#F0F6F4]">
                  {t(service.title, lang)}
                </p>
                <p className="mt-0.5 text-xs text-[#465B57] dark:text-[#A3B8B3]">
                  {t(service.subtitle, lang)} · {t(service.typicalDuration, lang)}
                </p>
              </div>
              <ChevronRight
                className="mt-2 h-4 w-4 shrink-0 text-[#708580] rtl:rotate-180"
                aria-hidden="true"
              />
            </button>

            <a
              href={CLINIC_INFO.phoneHref}
              aria-label={`${t(UI_COPY.servicesSection.callAction, lang)}: ${t(service.title, lang)}`}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#EEF3F2] text-[#0F5C4D] transition-transform active:scale-95 dark:bg-[#172824] dark:text-[#4CD4B8]"
            >
              <Phone className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        ))}
      </div>

      {/* Surgical Spotlight: Ostéosynthèse */}
      <section className="rounded-3xl border border-[#DCE5E3] bg-white p-4 dark:border-[#243834] dark:bg-[#121E1C]">
        <p className="text-xs font-medium text-[#0F5C4D] dark:text-[#4CD4B8]">
          {t(UI_COPY.orthoSection.kicker, lang)}
        </p>
        <h2 className="mt-1 font-display text-xl font-semibold leading-snug text-[#11221F] dark:text-[#F0F6F4]">
          {t(UI_COPY.orthoSection.heading, lang)}
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-[#465B57] dark:text-[#A3B8B3]">
          {t(UI_COPY.orthoSection.description, lang)}
        </p>

        <div className="mt-4">
          <OrthopedicVisual lang={lang} />
        </div>

        <div className="mt-4 divide-y divide-[#EEF3F2] dark:divide-[#1E302C]">
          {OSTEOSYNTHESIS_STEPS.map((item) => (
            <div key={item.step} className="py-3 first:pt-1 last:pb-1">
              <div className="flex items-baseline gap-2">
                <span
                  dir="ltr"
                  className="font-mono text-xs font-semibold tabular-nums text-[#0F5C4D] dark:text-[#4CD4B8]"
                >
                  {item.step}.
                </span>
                <h3 className="text-sm font-semibold text-[#11221F] dark:text-[#F0F6F4]">
                  {t(item.title, lang)}
                </h3>
              </div>
              <p className="mt-1 text-xs leading-relaxed text-[#465B57] dark:text-[#A3B8B3]">
                {t(item.detail, lang)}
              </p>
            </div>
          ))}
        </div>

        <a
          href={CLINIC_INFO.phoneHref}
          className="mt-4 flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl bg-[#0F5C4D] px-4 py-3 text-sm font-semibold text-white transition-transform duration-150 active:scale-[0.98] dark:bg-[#1E8A75] dark:text-[#071411]"
        >
          <Phone className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{t(UI_COPY.orthoSection.cta, lang)}</span>
        </a>
      </section>
    </div>
  );
}
