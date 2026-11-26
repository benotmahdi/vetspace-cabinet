import { useState } from 'react';
import { Phone } from 'lucide-react';
import {
  CLINIC_INFO,
  OSTEOSYNTHESIS_STEPS,
  PREPARATION_TABS,
  UI_COPY,
  t,
  type PreparationTab,
} from '../data/clinicContent';
import type { Language } from '../utils/language';
import { OrthopedicVisual } from './ClinicVisuals';

interface OrthopedicsSectionProps {
  lang: Language;
}

export function OrthopedicsSection({ lang }: OrthopedicsSectionProps) {
  const [activeTabId, setActiveTabId] = useState<PreparationTab['id']>('before-visit');
  const activeTab = PREPARATION_TABS.find((tab) => tab.id === activeTabId) ?? PREPARATION_TABS[0];

  return (
    <section
      id="orthopedics"
      className="scroll-mt-20 border-b border-[#DCE5E3] bg-[#F8FAFB] py-20 transition-colors duration-200 lg:py-24 dark:border-[#223531] dark:bg-[#0B1412]"
    >
      <div className="mx-auto max-w-[1280px] px-6 lg:px-10">
        {/* Top surgical spotlight grid */}
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center lg:gap-12">
          <div className="lg:col-span-5">
            <p className="text-xs font-medium tracking-wide text-[#0F5C4D] dark:text-[#4CD4B8]">
              {t(UI_COPY.orthoSection.kicker, lang)}
            </p>
            <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-[#11221F] sm:text-4xl [text-wrap:balance] dark:text-[#F0F6F4]">
              {t(UI_COPY.orthoSection.heading, lang)}
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#465B57] dark:text-[#A3B8B3]">
              {t(UI_COPY.orthoSection.description, lang)}
            </p>

            <div className="mt-7">
              <a
                href={CLINIC_INFO.phoneHref}
                className="inline-flex min-h-[46px] items-center gap-2.5 rounded-lg bg-[#0F5C4D] px-5 py-2.5 text-sm font-semibold text-white whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#0B463B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F5C4D] dark:bg-[#1E8A75] dark:text-[#071411] dark:hover:bg-[#29A38B]"
              >
                <Phone className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{t(UI_COPY.orthoSection.cta, lang)}</span>
              </a>
            </div>
          </div>

          <div className="lg:col-span-7">
            <OrthopedicVisual lang={lang} />
          </div>
        </div>

        {/* 3-step clinical osteosynthesis protocol */}
        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
          {OSTEOSYNTHESIS_STEPS.map((item) => (
            <div
              key={item.step}
              className="rounded-2xl border border-[#DCE5E3] bg-white p-6 dark:border-[#243834] dark:bg-[#121E1C]"
            >
              <span
                dir="ltr"
                className="font-mono text-sm font-medium tabular-nums text-[#0F5C4D] dark:text-[#4CD4B8]"
              >
                {item.step}.
              </span>
              <h3 className="mt-2 font-display text-xl font-semibold text-[#11221F] dark:text-[#F0F6F4]">
                {t(item.title, lang)}
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-[#465B57] dark:text-[#A3B8B3]">
                {t(item.detail, lang)}
              </p>
            </div>
          ))}
        </div>

        {/* Practical Client Preparation & Urgent Guidance Tabs */}
        <div className="mt-16 rounded-2xl border border-[#DCE5E3] bg-white p-6 sm:p-8 lg:p-10 dark:border-[#243834] dark:bg-[#121E1C]">
          <div className="flex flex-col gap-6 border-b border-[#DCE5E3] pb-6 lg:flex-row lg:items-center lg:justify-between dark:border-[#223531]">
            <div>
              <p className="text-xs font-medium tracking-wide text-[#0F5C4D] dark:text-[#4CD4B8]">
                {t(UI_COPY.orthoSection.prepKicker, lang)}
              </p>
              <h3 className="mt-1 font-display text-2xl font-semibold text-[#11221F] dark:text-[#F0F6F4]">
                {t(UI_COPY.orthoSection.prepHeading, lang)}
              </h3>
            </div>

            <div
              role="tablist"
              aria-label={
                lang === 'ar'
                  ? 'أدلة التحضير'
                  : lang === 'fr'
                    ? 'Guides de préparation'
                    : 'Preparation guides'
              }
              className="flex flex-wrap items-center gap-1 rounded-xl border border-[#DCE5E3] bg-[#F8FAFB] p-1 dark:border-[#243834] dark:bg-[#0D1715]"
            >
              {PREPARATION_TABS.map((tab) => {
                const selected = tab.id === activeTab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    aria-controls={`prep-panel-${tab.id}`}
                    id={`prep-tab-${tab.id}`}
                    onClick={() => setActiveTabId(tab.id)}
                    className={`min-h-[40px] rounded-lg px-3.5 py-2 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F5C4D] ${
                      selected
                        ? 'bg-[#11221F] text-white dark:bg-[#1E8A75] dark:text-[#071411]'
                        : 'text-[#465B57] hover:bg-[#EEF3F2] hover:text-[#11221F] dark:text-[#A3B8B3] dark:hover:bg-[#1B2C28] dark:hover:text-[#EEF5F3]'
                    }`}
                  >
                    {t(tab.label, lang)}
                  </button>
                );
              })}
            </div>
          </div>

          <div
            role="tabpanel"
            id={`prep-panel-${activeTab.id}`}
            aria-labelledby={`prep-tab-${activeTab.id}`}
            className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12"
          >
            <div className="lg:col-span-5">
              <h4 className="font-display text-xl font-semibold text-[#11221F] dark:text-[#F0F6F4]">
                {t(activeTab.heading, lang)}
              </h4>
              <p className="mt-3 text-sm leading-relaxed text-[#465B57] dark:text-[#A3B8B3]">
                {t(activeTab.intro, lang)}
              </p>

              {activeTab.id === 'emergency-signs' && (
                <a
                  href={CLINIC_INFO.phoneHref}
                  className="mt-5 inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#0F5C4D] px-4 py-2.5 text-sm font-semibold text-white whitespace-nowrap transition-colors hover:bg-[#0B463B] dark:bg-[#1E8A75] dark:text-[#071411] dark:hover:bg-[#29A38B]"
                >
                  <Phone className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span dir="ltr" className="font-mono tabular-nums">
                    {CLINIC_INFO.phoneDisplay}
                  </span>
                </a>
              )}
            </div>

            <ul className="space-y-3.5 lg:col-span-7">
              {activeTab.points[lang].map((point, idx) => (
                <li
                  key={point}
                  className="flex items-start gap-3.5 border-b border-[#EEF3F2] pb-3.5 last:border-b-0 last:pb-0 dark:border-[#1E302C]"
                >
                  <span
                    dir="ltr"
                    className="font-mono text-xs font-medium tabular-nums text-[#0F5C4D] pt-0.5 dark:text-[#4CD4B8]"
                  >
                    0{idx + 1}
                  </span>
                  <span className="text-sm leading-relaxed text-[#11221F] dark:text-[#DCE9E6]">
                    {point}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
