import { useState } from 'react';
import { Accessibility, Car, ShieldCheck } from 'lucide-react';
import { SPECIES_CARE_GUIDES, UI_COPY, t } from '../data/clinicContent';
import type { Language } from '../utils/language';

interface ClinicSectionProps {
  lang: Language;
}

export function ClinicSection({ lang }: ClinicSectionProps) {
  const [speciesTab, setSpeciesTab] = useState<'dog' | 'cat'>('dog');
  const milestones = SPECIES_CARE_GUIDES[speciesTab];

  const clinicStandards = [
    {
      icon: Accessibility,
      title: {
        en: 'Wheelchair-Accessible Entrance',
        fr: 'Entrée Accessible de Plain-Pied',
        ar: 'مدخل مهيأ بدون درج',
      },
      detail: {
        en: 'Verified step-free clinic entry on Boulevard Aïn Naâdja, simplifying access for mobility aids, pet carriers, and injured large-breed dogs.',
        fr: 'Entrée de plain-pied vérifiée sur le Boulevard Aïn Naâdja, facilitant l’accès PMR, les caisses de transport et les chiens blessés.',
        ar: 'مدخل أرضي مهيأ على شارع عين النعجة يسهل الدخول لأصحاب الكراسي المتحركة وأقفاص النقل والكلاب المصابة.',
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
        en: 'Dedicated wheelchair-accessible parking nearby so stressful transfers from vehicle to examination table stay short and calm.',
        fr: 'Stationnement accessible à proximité immédiate pour réduire le trajet entre votre véhicule et la salle d’examen.',
        ar: 'موقف سيارات قريب ومهيأ لتقليل المسافة والتوتر عند نقل حيوانكم الأليف من السيارة إلى قاعة الفحص.',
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
        en: 'Disinfected consultation tables between every patient, dedicated surgical asepsis, and clear written post-consultation instructions.',
        fr: 'Tables désinfectées entre chaque patient, asepsie chirurgicale stricte et ordonnances claires expliquées en détail.',
        ar: 'تعقيم كامل لطاولات الفحص بين كل مريض، غرف جراحة معقمة، ووصفات طبية واضحة ومشروحة بالتفصيل.',
      },
    },
  ];

  return (
    <section
      id="clinic"
      className="scroll-mt-20 border-b border-[#DCE5E3] bg-white py-20 transition-colors duration-200 lg:py-24 dark:border-[#223531] dark:bg-[#0F1A18]"
    >
      <div className="mx-auto max-w-[1280px] px-6 lg:px-10">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-start">
          {/* Left column: Clinic environment & verified accessibility */}
          <div className="lg:col-span-6">
            <p className="text-xs font-medium tracking-wide text-[#0F5C4D] dark:text-[#4CD4B8]">
              {t(UI_COPY.clinicSection.kicker, lang)}
            </p>
            <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-[#11221F] sm:text-4xl [text-wrap:balance] dark:text-[#F0F6F4]">
              {t(UI_COPY.clinicSection.heading, lang)}
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#465B57] dark:text-[#A3B8B3]">
              {t(UI_COPY.clinicSection.description, lang)}
            </p>

            <div className="mt-8 space-y-6 border-t border-[#DCE5E3] pt-8 dark:border-[#223531]">
              {clinicStandards.map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.title.en} className="flex items-start gap-4">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#EEF3F2] text-[#0F5C4D] dark:bg-[#172824] dark:text-[#4CD4B8]">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <div>
                      <h3 className="font-sans text-base font-semibold text-[#11221F] dark:text-[#F0F6F4]">
                        {t(item.title, lang)}
                      </h3>
                      <p className="mt-1 text-sm leading-relaxed text-[#465B57] dark:text-[#A3B8B3]">
                        {t(item.detail, lang)}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right column: Interactive Preventive Care Milestones (Dogs / Cats) */}
          <div className="rounded-2xl border border-[#DCE5E3] bg-[#F8FAFB] p-6 sm:p-8 lg:col-span-6 dark:border-[#243834] dark:bg-[#121E1C]">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#DCE5E3] pb-5 dark:border-[#223531]">
              <div>
                <p className="text-xs font-medium text-[#0F5C4D] dark:text-[#4CD4B8]">
                  {t(UI_COPY.clinicSection.guideKicker, lang)}
                </p>
                <h3 className="mt-1 font-display text-2xl font-semibold text-[#11221F] dark:text-[#F0F6F4]">
                  {t(UI_COPY.clinicSection.guideTitle, lang)}
                </h3>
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
                className="inline-flex items-center rounded-lg border border-[#DCE5E3] bg-white p-1 dark:border-[#243834] dark:bg-[#0D1715]"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={speciesTab === 'dog'}
                  onClick={() => setSpeciesTab('dog')}
                  className={`min-h-[38px] rounded-md px-4 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors duration-150 cursor-pointer ${
                    speciesTab === 'dog'
                      ? 'bg-[#0F5C4D] text-white dark:bg-[#1E8A75] dark:text-[#071411]'
                      : 'text-[#465B57] hover:text-[#11221F] dark:text-[#A3B8B3] dark:hover:text-[#EEF5F3]'
                  }`}
                >
                  {t(UI_COPY.clinicSection.dogTab, lang)}
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={speciesTab === 'cat'}
                  onClick={() => setSpeciesTab('cat')}
                  className={`min-h-[38px] rounded-md px-4 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors duration-150 cursor-pointer ${
                    speciesTab === 'cat'
                      ? 'bg-[#0F5C4D] text-white dark:bg-[#1E8A75] dark:text-[#071411]'
                      : 'text-[#465B57] hover:text-[#11221F] dark:text-[#A3B8B3] dark:hover:text-[#EEF5F3]'
                  }`}
                >
                  {t(UI_COPY.clinicSection.catTab, lang)}
                </button>
              </div>
            </div>

            <div className="mt-6 space-y-6">
              {milestones.map((stage) => (
                <div
                  key={stage.title.en}
                  className="border-b border-[#DCE5E3] pb-5 last:border-b-0 last:pb-0 dark:border-[#223531]"
                >
                  <p className="font-mono text-xs font-medium tabular-nums text-[#0F5C4D] dark:text-[#4CD4B8]">
                    {t(stage.age, lang)}
                  </p>
                  <h4 className="mt-1.5 font-display text-lg font-semibold text-[#11221F] dark:text-[#F0F6F4]">
                    {t(stage.title, lang)}
                  </h4>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#465B57] dark:text-[#A3B8B3]">
                    {t(stage.detail, lang)}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
