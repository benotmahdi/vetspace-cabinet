import { useEffect } from 'react';
import { Phone, X } from 'lucide-react';
import {
  CLINIC_INFO,
  UI_COPY,
  t,
  type VeterinaryService,
} from '../../data/clinicContent';
import type { Language } from '../../utils/language';

interface ServiceDetailSheetProps {
  service: VeterinaryService | null;
  lang: Language;
  onClose: () => void;
}

export function ServiceDetailSheet({
  service,
  lang,
  onClose,
}: ServiceDetailSheetProps) {
  useEffect(() => {
    if (!service) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [service, onClose]);

  if (!service) return null;

  const { sheet } = UI_COPY.mobileUi;

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="service-sheet-title"
      data-testid="mobile-service-sheet"
    >
      {/* Backdrop */}
      <button
        type="button"
        aria-label={t(sheet.closeLabel, lang)}
        onClick={onClose}
        className="absolute inset-0 bg-black/50 backdrop-blur-[2px] cursor-pointer"
      />

      {/* Slide-up bottom sheet */}
      <div className="relative z-10 flex max-h-[84%] flex-col rounded-t-3xl border-t border-[#DCE5E3] bg-white shadow-xl dark:border-[#243834] dark:bg-[#121E1C]">
        {/* Drag handle affordance */}
        <div className="flex justify-center pt-3 pb-1">
          <div className="h-1.5 w-10 rounded-full bg-[#CBD7D4] dark:bg-[#2C443F]" />
        </div>

        {/* Sheet header */}
        <div className="flex items-start justify-between gap-3 border-b border-[#EEF3F2] px-5 pt-2 pb-4 dark:border-[#1E302C]">
          <div className="min-w-0">
            <p className="text-xs font-medium text-[#0F5C4D] dark:text-[#4CD4B8]">
              <span dir="ltr" className="font-mono tabular-nums">
                {service.number}.
              </span>{' '}
              · {t(service.subtitle, lang)}
            </p>
            <h3
              id="service-sheet-title"
              className="mt-1 font-display text-xl font-semibold leading-snug text-[#11221F] dark:text-[#F0F6F4]"
            >
              {t(service.title, lang)}
            </h3>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t(sheet.closeLabel, lang)}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#DCE5E3] bg-[#F8FAFB] text-[#11221F] transition-colors active:scale-95 cursor-pointer dark:border-[#243834] dark:bg-[#0D1715] dark:text-[#EEF5F3]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
          <p className="text-sm leading-relaxed text-[#465B57] dark:text-[#A3B8B3]">
            {t(service.summary, lang)}
          </p>

          <div>
            <p className="text-xs font-semibold text-[#11221F] dark:text-[#EEF5F3]">
              {t(sheet.includedTitle, lang)}
            </p>
            <ul className="mt-3 space-y-2.5">
              {service.procedures[lang].map((proc, index) => (
                <li
                  key={proc}
                  className="flex items-start gap-3 border-b border-[#EEF3F2] pb-2.5 last:border-b-0 last:pb-0 dark:border-[#1E302C]"
                >
                  <span
                    dir="ltr"
                    className="font-mono text-xs font-medium tabular-nums text-[#0F5C4D] pt-0.5 dark:text-[#4CD4B8]"
                  >
                    0{index + 1}
                  </span>
                  <span className="text-sm leading-snug text-[#11221F] dark:text-[#DCE9E6]">
                    {proc}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-col gap-1 rounded-xl border border-[#DCE5E3] bg-[#F8FAFB] px-4 py-3 text-xs dark:border-[#243834] dark:bg-[#0D1715]">
            <span className="text-[#465B57] dark:text-[#A3B8B3]">
              {t(sheet.durationLabel, lang)}
            </span>
            <span className="font-medium text-[#11221F] dark:text-[#EEF5F3]">
              {t(service.typicalDuration, lang)}
            </span>
          </div>
        </div>

        {/* Pinned bottom CTA */}
        <div className="border-t border-[#DCE5E3] bg-white px-5 py-4 pb-safe dark:border-[#243834] dark:bg-[#121E1C]">
          <a
            href={CLINIC_INFO.phoneHref}
            data-testid="mobile-sheet-call-cta"
            className="flex min-h-[54px] w-full flex-col items-center justify-center gap-0.5 rounded-2xl bg-[#0F5C4D] px-4 py-2.5 text-white transition-transform duration-150 active:scale-[0.98] dark:bg-[#1E8A75] dark:text-[#071411]"
          >
            <span className="inline-flex items-center gap-2 text-sm font-semibold whitespace-nowrap">
              <Phone className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{t(sheet.callToBook, lang)}</span>
            </span>
            <span dir="ltr" className="font-mono text-xs font-medium tabular-nums whitespace-nowrap opacity-90">
              {CLINIC_INFO.phoneDisplay}
            </span>
          </a>
        </div>
      </div>
    </div>
  );
}
