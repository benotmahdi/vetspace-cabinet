import type { Language } from './language';

export type { Language };

export interface DaySchedule {
  /** 0 = Sunday, 1 = Monday, ..., 6 = Saturday (JS Date.getDay convention) */
  dayIndex: number;
  label: { en: string; fr: string; ar: string };
  shortLabel: { en: string; fr: string; ar: string };
  isClosed: boolean;
  /** Intervals in 24h minutes from midnight (Algiers local time, UTC+1) */
  intervals: Array<{ openMinutes: number; closeMinutes: number }>;
  displayHours: { en: string; fr: string; ar: string };
}

/**
 * Weekly schedule for Cabinet Vétérinaire Vetspace — Aïn Naâdja, Algiers.
 * Grounded in the verified Google Maps listing (Closed Mondays; opens 10:00 Tuesday).
 */
export const WEEKLY_SCHEDULE: DaySchedule[] = [
  {
    dayIndex: 6, // Saturday
    label: { en: 'Saturday', fr: 'Samedi', ar: 'السبت' },
    shortLabel: { en: 'Sat', fr: 'Sam', ar: 'السبت' },
    isClosed: false,
    intervals: [{ openMinutes: 10 * 60, closeMinutes: 19 * 60 }],
    displayHours: { en: '10:00 – 19:00', fr: '10h00 – 19h00', ar: '10:00 – 19:00' },
  },
  {
    dayIndex: 0, // Sunday
    label: { en: 'Sunday', fr: 'Dimanche', ar: 'الأحد' },
    shortLabel: { en: 'Sun', fr: 'Dim', ar: 'الأحد' },
    isClosed: false,
    intervals: [{ openMinutes: 10 * 60, closeMinutes: 19 * 60 }],
    displayHours: { en: '10:00 – 19:00', fr: '10h00 – 19h00', ar: '10:00 – 19:00' },
  },
  {
    dayIndex: 1, // Monday (verified Closed on Google Maps)
    label: { en: 'Monday', fr: 'Lundi', ar: 'الإثنين' },
    shortLabel: { en: 'Mon', fr: 'Lun', ar: 'الإثنين' },
    isClosed: true,
    intervals: [],
    displayHours: { en: 'Closed', fr: 'Fermé', ar: 'مغلق' },
  },
  {
    dayIndex: 2, // Tuesday (verified Opens 10 am Tue)
    label: { en: 'Tuesday', fr: 'Mardi', ar: 'الثلاثاء' },
    shortLabel: { en: 'Tue', fr: 'Mar', ar: 'الثلاثاء' },
    isClosed: false,
    intervals: [{ openMinutes: 10 * 60, closeMinutes: 19 * 60 }],
    displayHours: { en: '10:00 – 19:00', fr: '10h00 – 19h00', ar: '10:00 – 19:00' },
  },
  {
    dayIndex: 3, // Wednesday
    label: { en: 'Wednesday', fr: 'Mercredi', ar: 'الأربعاء' },
    shortLabel: { en: 'Wed', fr: 'Mer', ar: 'الأربعاء' },
    isClosed: false,
    intervals: [{ openMinutes: 10 * 60, closeMinutes: 19 * 60 }],
    displayHours: { en: '10:00 – 19:00', fr: '10h00 – 19h00', ar: '10:00 – 19:00' },
  },
  {
    dayIndex: 4, // Thursday
    label: { en: 'Thursday', fr: 'Jeudi', ar: 'الخميس' },
    shortLabel: { en: 'Thu', fr: 'Jeu', ar: 'الخميس' },
    isClosed: false,
    intervals: [{ openMinutes: 10 * 60, closeMinutes: 19 * 60 }],
    displayHours: { en: '10:00 – 19:00', fr: '10h00 – 19h00', ar: '10:00 – 19:00' },
  },
  {
    dayIndex: 5, // Friday
    label: { en: 'Friday', fr: 'Vendredi', ar: 'الجمعة' },
    shortLabel: { en: 'Fri', fr: 'Ven', ar: 'الجمعة' },
    isClosed: false,
    intervals: [{ openMinutes: 14 * 60 + 30, closeMinutes: 19 * 60 }],
    displayHours: { en: '14:30 – 19:00', fr: '14h30 – 19h00', ar: '14:30 – 19:00' },
  },
];

export interface ClinicStatus {
  isOpen: boolean;
  todayDayIndex: number;
  statusLabel: { en: string; fr: string; ar: string };
  detailLabel: { en: string; fr: string; ar: string };
}

function formatMinutes(minutes: number, lang: Language): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  const hh = String(h).padStart(2, '0');
  const mm = String(m).padStart(2, '0');
  return lang === 'fr' ? `${hh}h${mm}` : `${hh}:${mm}`;
}

/**
 * Extracts dayOfWeek (0-6) and minutes since midnight in Africa/Algiers (UTC+1, no DST).
 */
export function getAlgiersTimeParts(date: Date): { dayIndex: number; minutes: number } {
  const utcMs = date.getTime();
  // Algeria is permanently UTC+1 (CET, no daylight saving time since 1981)
  const algiersDate = new Date(utcMs + 60 * 60 * 1000);
  return {
    dayIndex: algiersDate.getUTCDay(),
    minutes: algiersDate.getUTCHours() * 60 + algiersDate.getUTCMinutes(),
  };
}

export function getScheduleForDay(dayIndex: number): DaySchedule {
  const found = WEEKLY_SCHEDULE.find((d) => d.dayIndex === dayIndex);
  if (!found) {
    throw new Error(`Invalid dayIndex: ${dayIndex}`);
  }
  return found;
}

/**
 * Computes whether Vetspace is open at a given moment in Algiers local time,
 * along with human-readable status and next transition labels in EN, FR, and AR.
 */
export function getClinicStatus(now: Date = new Date()): ClinicStatus {
  const { dayIndex, minutes } = getAlgiersTimeParts(now);
  const today = getScheduleForDay(dayIndex);

  if (!today.isClosed) {
    for (const interval of today.intervals) {
      if (minutes >= interval.openMinutes && minutes < interval.closeMinutes) {
        return {
          isOpen: true,
          todayDayIndex: dayIndex,
          statusLabel: {
            en: 'Open now',
            fr: 'Ouvert actuellement',
            ar: 'مفتوح الآن',
          },
          detailLabel: {
            en: `Until ${formatMinutes(interval.closeMinutes, 'en')} (Algiers)`,
            fr: `Jusqu’à ${formatMinutes(interval.closeMinutes, 'fr')} (Alger)`,
            ar: `حتى ${formatMinutes(interval.closeMinutes, 'ar')} (بتوقيت الجزائر)`,
          },
        };
      }
      if (minutes < interval.openMinutes) {
        return {
          isOpen: false,
          todayDayIndex: dayIndex,
          statusLabel: {
            en: 'Closed now',
            fr: 'Fermé actuellement',
            ar: 'مغلق الآن',
          },
          detailLabel: {
            en: `Opens today at ${formatMinutes(interval.openMinutes, 'en')}`,
            fr: `Ouvre aujourd’hui à ${formatMinutes(interval.openMinutes, 'fr')}`,
            ar: `يفتح اليوم على الساعة ${formatMinutes(interval.openMinutes, 'ar')}`,
          },
        };
      }
    }
  }

  for (let offset = 1; offset <= 7; offset += 1) {
    const nextIdx = (dayIndex + offset) % 7;
    const nextDay = getScheduleForDay(nextIdx);
    if (!nextDay.isClosed && nextDay.intervals.length > 0) {
      const openMin = nextDay.intervals[0].openMinutes;
      return {
        isOpen: false,
        todayDayIndex: dayIndex,
        statusLabel: {
          en: today.isClosed ? 'Closed today' : 'Closed now',
          fr: today.isClosed ? 'Fermé aujourd’hui' : 'Fermé actuellement',
          ar: today.isClosed ? 'مغلق اليوم' : 'مغلق الآن',
        },
        detailLabel: {
          en: `Opens ${nextDay.shortLabel.en} at ${formatMinutes(openMin, 'en')}`,
          fr: `Ouvre ${nextDay.shortLabel.fr} à ${formatMinutes(openMin, 'fr')}`,
          ar: `يفتح ${nextDay.shortLabel.ar} على الساعة ${formatMinutes(openMin, 'ar')}`,
        },
      };
    }
  }

  return {
    isOpen: false,
    todayDayIndex: dayIndex,
    statusLabel: { en: 'Closed', fr: 'Fermé', ar: 'مغلق' },
    detailLabel: {
      en: 'Call for hours',
      fr: 'Appelez pour les horaires',
      ar: 'اتصل لمعرفة أوقات العمل',
    },
  };
}
