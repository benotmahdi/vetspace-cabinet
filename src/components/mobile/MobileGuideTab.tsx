import { useState } from 'react';
import { Accessibility, Car, Phone, ShieldCheck } from 'lucide-react';
import {
  CLINIC_INFO,
  PREPARATION_TABS,
  SPECIES_CARE_GUIDES,
  UI_COPY,
  t,
  type PreparationTab,
} from '../../data/clinicContent';
import type { Language } from '../../utils/language';

interface MobileGuideTabProps {
  lang: Language;
}

export function MobileGuideTab({ lang }: MobileGuideTabProps) {
  const [prepId, setPrepId] = useState<PreparationTab['id']>('before-visit');
  const [speciesTab, setSpeciesTab] = useState<'dog' | 'cat'>('dog');

  const activePrep = PREPARATION_TABS.find((tab) => tab.id === prepId) ?? PREPARATION_TABS[0];
  const milestones = SPECIES_CARE_GUIDES[speciesTab];

  const standards = [
    {
      icon: Accessibility,
      title: {
        en: 'Wheelchair-Accessible Entrance',
        fr: 'Entrée Accessible de Plain-Pied',
        ar: 'مدخل مهيأ بدون درج',
      },
      detail: {
        en: 'Verified step-free clinic entry on Boulevard Aïn Naâdja for mobility aids, carriers, and injured pets.',
        fr: 'Entrée de plain-pied vérifiée sur le Boulevard Aïn Naâdja pour l’accès PMR, caisses et animaux blessés.',
        ar: 'مدخل أرضي مهيأ على شارع عين النعجة يسهل الدخول لأصحاب الكراسي المتحركة وأقفاص النقل والحيوانات المصابة.',
      },
    },
    {
      icon: Car,
      title: {
        en: 'Accessible Client Car Park',
        fr: 'Parking Accessible aux Clients',
        ar: 'موقف سيارات مهيأ للزبائن',
      },
      detail: {
        en: 'Dedicated wheelchair-accessible parking nearby to keep vehicle-to-exam transfers short and calm.',
        fr: 'Stationnement accessible à proximité immédiate pour réduire le trajet entre votre véhicule et la salle.',
        ar: 'موقف سيارات قريب ومهيأ لتقليل المسافة والتوتر عند نقل حيوانكم الأليف إلى قاعة الفحص.',
      },
    },
    {
      icon: ShieldCheck,
      title: {
        en: 'Transparent Clinical Hygiene',
        fr: 'Hygiène & Asepsie Rigoureuses',
        ar: 'نظافة وتعقيم طبي صارم',
      },
      detail: {
        en: 'Disinfected consultation tables between every patient, dedicated surgical asepsis, and clear prescriptions.',
        fr: 'Tables désinfectées entre chaque patient, asepsie chirurgicale stricte et ordonnances claires.',
        ar: 'تعقيم كامل لطاولات الفحص بين كل مريض، غرف جراحة معقمة، ووصفات طبية واضحة.',
      },
    },
  ];

  return (
    <div className="space-y-5 px-4 pt-4 pb-6">
      {/* Preparation Guide Section */}
      <section className="rounded-3xl border border-[#DCE5E3] bg-white p-4 dark:border-[#243834] dark:bg-[#121E1C]">
        <p className="text-xs font-medium text-[#0F5C4D] dark:text-[#4CD4B8]">
          {t(UI_COPY.orthoSection.prepKicker, lang)}
        </p>
        <h1 className="mt-1 font-display text-2xl font-semibold leading-tight text-[#11221F] [text-wrap:balance] dark:text-[#F0F6F4]">
          {t(UI_COPY.orthoSection.prepHeading, lang)}
        </h1>

        <div
          role="tablist"
          aria-label={
            lang === 'ar'
              ? 'أدلة التحضير'
              : lang === 'fr'
                ? 'Guides de préparation'
                : 'Preparation guides'
          }
          className="no-scrollbar mt-4 flex items-center gap-1.5 overflow-x-auto rounded-2xl border border-[#DCE5E3] bg-[#F8FAFB] p-1 dark:border-[#243834] dark:bg-[#0D1715]"
        >
          {PREPARATION_TABS.map((tab) => {
            const selected = tab.id === activePrep.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setPrepId(tab.id)}
                className={`min-h-[42px] shrink-0 rounded-xl px-3.5 py-2 text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  selected
                    ? 'bg-[#11221F] text-white dark:bg-[#1E8A75] dark:text-[#071411]'
                    : 'text-[#465B57] dark:text-[#A3B8B3]'
                }`}
              >
                {t(tab.label, lang)}
              </button>
            );
          })}
        </div>

        <div className="mt-4">
          <h2 className="font-display text-lg font-semibold text-[#11221F] dark:text-[#F0F6F4]">
            {t(activePrep.heading, lang)}
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-[#465B57] dark:text-[#A3B8B3]">
            {t(activePrep.intro, lang)}
          </p>

          <ul className="mt-4 space-y-3">
            {activePrep.points[lang].map((point, idx) => (
              <li
                key={point}
                className="flex items-start gap-3 border-b border-[#EEF3F2] pb-3 last:border-b-0 last:pb-0 dark:border-[#1E302C]"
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

          {activePrep.id === 'emergency-signs' && (
            <a
              href={CLINIC_INFO.phoneHref}
              className="mt-4 flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl bg-[#0F5C4D] px-4 py-3 text-sm font-semibold text-white dark:bg-[#1E8A75] dark:text-[#071411]"
            >
              <Phone className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span dir="ltr" className="font-mono tabular-nums">
                {CLINIC_INFO.phoneDisplay}
              </span>
            </a>
          )}
        </div>
      </section>

      {/* Dogs & Cats Preventive Milestones */}
      <section className="rounded-3xl border border-[#DCE5E3] bg-white p-4 dark:border-[#243834] dark:bg-[#121E1C]">
        <div className="flex items-center justify-between gap-3 border-b border-[#EEF3F2] pb-4 dark:border-[#1E302C]">
          <div>
            <p className="text-xs font-medium text-[#0F5C4D] dark:text-[#4CD4B8]">
              {t(UI_COPY.clinicSection.guideKicker, lang)}
            </p>
            <h2 className="mt-0.5 font-display text-xl font-semibold text-[#11221F] dark:text-[#F0F6F4]">
              {t(UI_COPY.clinicSection.guideTitle, lang)}
            </h2>
          </div>

          <div
            role="tablist"
            aria-label={
              lang === 'ar'
                ? 'اختر نوع الحيوان'
                : lang === 'fr'
                  ? 'Choisir une espèce'
                  : 'Select pet species'
            }
            className="inline-flex shrink-0 items-center rounded-xl border border-[#DCE5E3] bg-[#F8FAFB] p-1 dark:border-[#243834] dark:bg-[#0D1715]"
          >
            <button
              type="button"
              role="tab"
              aria-selected={speciesTab === 'dog'}
              onClick={() => setSpeciesTab('dog')}
              className={`min-h-[40px] rounded-lg px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap cursor-pointer ${
                speciesTab === 'dog'
                  ? 'bg-[#0F5C4D] text-white dark:bg-[#1E8A75] dark:text-[#071411]'
                  : 'text-[#465B57] dark:text-[#A3B8B3]'
              }`}
            >
              {t(UI_COPY.clinicSection.dogTab, lang)}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={speciesTab === 'cat'}
              onClick={() => setSpeciesTab('cat')}
              className={`min-h-[40px] rounded-lg px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap cursor-pointer ${
                speciesTab === 'cat'
                  ? 'bg-[#0F5C4D] text-white dark:bg-[#1E8A75] dark:text-[#071411]'
                  : 'text-[#465B57] dark:text-[#A3B8B3]'
              }`}
            >
              {t(UI_COPY.clinicSection.catTab, lang)}
            </button>
          </div>
        </div>

        <div className="mt-4 divide-y divide-[#EEF3F2] dark:divide-[#1E302C]">
          {milestones.map((stage) => (
            <div key={stage.title.en} className="py-3.5 first:pt-0 last:pb-0">
              <p className="font-mono text-xs font-medium tabular-nums text-[#0F5C4D] dark:text-[#4CD4B8]">
                {t(stage.age, lang)}
              </p>
              <h3 className="mt-1 font-display text-base font-semibold text-[#11221F] dark:text-[#F0F6F4]">
                {t(stage.title, lang)}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-[#465B57] dark:text-[#A3B8B3]">
                {t(stage.detail, lang)}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Clinic Accessibility & Hygiene Standards */}
      <section className="rounded-3xl border border-[#DCE5E3] bg-white p-4 dark:border-[#243834] dark:bg-[#121E1C]">
        <p className="text-xs font-medium text-[#0F5C4D] dark:text-[#4CD4B8]">
          {t(UI_COPY.clinicSection.kicker, lang)}
        </p>
        <h2 className="mt-1 font-display text-xl font-semibold text-[#11221F] dark:text-[#F0F6F4]">
          {t(UI_COPY.clinicSection.heading, lang)}
        </h2>

        <div className="mt-4 space-y-4">
          {standards.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title.en} className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EEF3F2] text-[#0F5C4D] dark:bg-[#172824] dark:text-[#4CD4B8]">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-[#11221F] dark:text-[#F0F6F4]">
                    {t(item.title, lang)}
                  </h3>
                  <p className="mt-0.5 text-xs leading-relaxed text-[#465B57] dark:text-[#A3B8B3]">
                    {t(item.detail, lang)}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
