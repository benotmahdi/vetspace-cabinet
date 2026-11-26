import { CLINIC_INFO } from '../data/clinicContent';
import type { Language } from '../utils/language';
import type { Theme } from '../utils/theme';

interface VisualProps {
  lang: Language;
  theme: Theme;
  compact?: boolean;
}

/**
 * Theme-aware editorial architectural illustration for the Hero clinical canvas.
 */
export function HeroClinicVisual({ lang, theme, compact = false }: VisualProps) {
  const isDark = theme === 'dark';

  return (
    <div
      className={`flex h-full ${
        compact ? 'min-h-[210px]' : 'min-h-[360px]'
      } w-full flex-col justify-between overflow-hidden rounded-2xl border border-[#DCE5E3] bg-[#EEF3F2] transition-colors duration-200 dark:border-[#243834] dark:bg-[#121E1C]`}
      role="img"
      aria-label={
        lang === 'ar'
          ? 'رسم معماري لعيادة Vetspace البيطرية في عين النعجة: قاعة فحص هادئة ومضيئة'
          : lang === 'fr'
            ? 'Illustration éditoriale du cabinet vétérinaire Vetspace : examen clinique serein et architecture lumineuse'
            : 'Editorial illustration of Cabinet Vétérinaire Vetspace: serene veterinary consultation room and daylight architecture'
      }
    >
      <div className="flex flex-1 items-center justify-center">
        <svg
          viewBox="0 0 640 420"
          className="h-full w-full block"
          preserveAspectRatio="xMidYMid slice"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <linearGradient id="vetspaceSun" x1="0" y1="0" x2="640" y2="420" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor={isDark ? '#152522' : '#F6FAF9'} />
              <stop offset="58%" stopColor={isDark ? '#101C1A' : '#E6F0ED'} />
              <stop offset="100%" stopColor={isDark ? '#0C1614' : '#D7E5E1'} />
            </linearGradient>
            <linearGradient id="emeraldArch" x1="160" y1="36" x2="480" y2="396" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor={isDark ? '#156A5A' : '#0F5C4D'} />
              <stop offset="100%" stopColor={isDark ? '#0B352D' : '#0A3D33'} />
            </linearGradient>
            <linearGradient id="warmSand" x1="220" y1="160" x2="460" y2="360" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#E6D8C3" />
              <stop offset="100%" stopColor="#C9B396" />
            </linearGradient>
          </defs>

          {/* Background mineral canvas */}
          <rect width="640" height="420" fill="url(#vetspaceSun)" />

          {/* Architectural window mullions */}
          <g stroke={isDark ? '#273D38' : '#C6D6D2'} strokeWidth="1">
            <line x1="60" y1="0" x2="60" y2="420" />
            <line x1="580" y1="0" x2="580" y2="420" />
            <line x1="0" y1="382" x2="640" y2="382" />
          </g>

          {/* Mediterranean arch alcove */}
          <path
            d="M150 382V202C150 108.112 226.112 32 320 32C413.888 32 490 108.112 490 202V382H150Z"
            fill="url(#emeraldArch)"
          />
          <path
            d="M174 382V206C174 125.366 239.366 60 320 60C400.634 60 466 125.366 466 206V382"
            stroke="#FFFFFF"
            strokeOpacity={isDark ? '0.18' : '0.22'}
            strokeWidth="1.5"
          />

          {/* Soft daylight beam across the arch */}
          <path
            d="M210 68L488 248V382H342L150 226V189C150 136 174 95 210 68Z"
            fill="#FFFFFF"
            fillOpacity="0.06"
          />

          {/* Minimalist clinical examination pedestal */}
          <rect x="196" y="334" width="248" height="16" rx="4" fill={isDark ? '#DCE7E4' : '#F8FAFB'} />
          <rect x="296" y="350" width="48" height="32" fill={isDark ? '#324B45' : '#DCE5E3'} />
          <rect x="242" y="376" width="156" height="6" rx="3" fill={isDark ? '#273D38' : '#BFD1CC'} />

          {/* Seated canine silhouette */}
          <g transform="translate(216 160)">
            <path
              d="M44 174H116C122 174 126 168 124 162L114 124C111 112 104 94 94 82L98 54C100 40 90 28 76 28H64C54 28 46 34 42 42L24 52C18 55 18 64 25 67L44 72L38 118C35 138 28 156 26 166C25 171 30 174 36 174H44Z"
              fill="url(#warmSand)"
            />
            <path
              d="M72 34C80 34 88 44 86 64C84 74 75 78 70 72C66 66 66 42 72 34Z"
              fill="#9E8466"
            />
            <path d="M52 74C66 78 82 78 96 72" stroke="#0F5C4D" strokeWidth="5" strokeLinecap="round" />
            <circle cx="52" cy="48" r="2.6" fill="#11221F" />
            <circle cx="22" cy="57" r="3.2" fill="#11221F" />
          </g>

          {/* Calm feline silhouette */}
          <g transform="translate(338 228)">
            <path
              d="M22 106H72C78 106 82 101 80 95C76 80 74 62 72 48L78 24L64 32C58 29 50 29 44 32L32 24L36 48C30 60 22 76 18 96C17 102 18 106 22 106Z"
              fill="#F4F6F5"
            />
            <path
              d="M74 102C92 102 102 90 96 76C92 67 83 68 82 75"
              stroke="#F4F6F5"
              strokeWidth="7"
              strokeLinecap="round"
            />
            <path d="M44 46C46 44 49 44 51 46" stroke="#11221F" strokeWidth="2" strokeLinecap="round" />
            <path d="M59 46C61 44 64 44 66 46" stroke="#11221F" strokeWidth="2" strokeLinecap="round" />
          </g>

          {/* Minimalist veterinary cross emblem */}
          <g transform="translate(468 58)">
            <rect
              width="78"
              height="78"
              rx="14"
              fill={isDark ? '#162724' : '#FFFFFF'}
              stroke={isDark ? '#2B423D' : '#DCE5E3'}
              strokeWidth="1.5"
            />
            <path
              d="M39 21V57M21 39H57"
              stroke={isDark ? '#4CD4B8' : '#0F5C4D'}
              strokeWidth="5.5"
              strokeLinecap="round"
            />
          </g>

          {/* Subtle botanical olive branch motif */}
          <g
            stroke={isDark ? '#4CD4B8' : '#0F5C4D'}
            strokeOpacity={isDark ? '0.45' : '0.45'}
            strokeWidth="1.75"
            strokeLinecap="round"
          >
            <path d="M98 382C98 322 106 262 122 212" />
            <path
              d="M104 320C86 308 80 294 82 282C94 286 102 300 104 320Z"
              fill={isDark ? '#4CD4B8' : '#0F5C4D'}
              fillOpacity="0.14"
            />
            <path
              d="M111 272C94 260 90 244 94 232C106 238 112 254 111 272Z"
              fill={isDark ? '#4CD4B8' : '#0F5C4D'}
              fillOpacity="0.14"
            />
            <path
              d="M112 298C128 286 134 272 132 260C120 266 114 280 112 298Z"
              fill={isDark ? '#4CD4B8' : '#0F5C4D'}
              fillOpacity="0.14"
            />
          </g>
        </svg>
      </div>

      {/* Flexbox caption strip guaranteeing zero text collision */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#DCE5E3] bg-white px-5 py-3.5 text-xs dark:border-[#243834] dark:bg-[#121E1C]">
        <span className="font-medium text-[#465B57] dark:text-[#A3B8B3]">
          {lang === 'ar'
            ? 'شارع عين النعجة · جسر قسنطينة'
            : lang === 'fr'
              ? 'Boulevard Aïn Naâdja · Gué de Constantine'
              : 'Boulevard Ain Naadja · Gué de Constantine'}
        </span>
        <span
          dir="ltr"
          className="font-mono font-medium tabular-nums text-[#0F5C4D] whitespace-nowrap dark:text-[#4CD4B8]"
        >
          {CLINIC_INFO.coordinatesDisplay}
        </span>
      </div>
    </div>
  );
}

/**
 * Technical clinical illustration for Vetspace's Osteosynthesis specialty.
 */
export function OrthopedicVisual({ lang }: Omit<VisualProps, 'theme'>) {
  return (
    <div
      className="relative overflow-hidden rounded-2xl border border-[#DCE5E3] bg-[#11221F] p-6 sm:p-8 text-white dark:border-[#243834] dark:bg-[#0E1917]"
      role="img"
      aria-label={
        lang === 'ar'
          ? 'مخطط سريري لتثبيت الكسور العظمية (Ostéosynthèse) للكلاب والقطط'
          : lang === 'fr'
            ? 'Schéma clinique d’ostéosynthèse vétérinaire : alignement osseux et fixation par plaque orthopédique'
            : 'Clinical veterinary osteosynthesis diagram showing precise bone alignment and internal plate fixation'
      }
    >
      <svg
        viewBox="0 0 640 310"
        className="w-full h-auto block"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Fine radiographic measurement grid */}
        <g stroke="#FFFFFF" strokeOpacity="0.07" strokeWidth="1">
          <line x1="40" y1="36" x2="600" y2="36" />
          <line x1="40" y1="106" x2="600" y2="106" />
          <line x1="40" y1="176" x2="600" y2="176" />
          <line x1="40" y1="246" x2="600" y2="246" />
          <line x1="160" y1="20" x2="160" y2="278" />
          <line x1="320" y1="20" x2="320" y2="278" />
          <line x1="480" y1="20" x2="480" y2="278" />
        </g>

        {/* Radiographic calibration ticks */}
        <g stroke="#7FC8B6" strokeOpacity="0.45" strokeWidth="1.5">
          <path d="M36 32H52M36 32V48" />
          <path d="M604 32H588M604 32V48" />
          <path d="M36 274H52M36 274V258" />
          <path d="M604 274H588M604 274V258" />
        </g>

        {/* Anatomical long-bone silhouette */}
        <path
          d="M110 128C92 116 74 130 80 148C84 158 84 166 80 176C74 194 92 208 110 196C124 186 144 184 176 184H464C496 184 516 186 530 196C548 208 566 194 560 176C556 166 556 158 560 148C566 130 548 116 530 128C516 138 496 140 464 140H176C144 140 124 138 110 128Z"
          fill="#E8F1EF"
          fillOpacity="0.14"
          stroke="#DCEAE6"
          strokeWidth="2"
        />

        {/* Fracture alignment line */}
        <path
          d="M312 140L328 184"
          stroke="#7FC8B6"
          strokeWidth="1.5"
          strokeDasharray="4 4"
        />

        {/* Orthopedic compression plate */}
        <rect
          x="196"
          y="118"
          width="248"
          height="18"
          rx="9"
          fill="#0F5C4D"
          stroke="#8AD4C2"
          strokeWidth="1.75"
        />

        {/* Bicortical orthopedic fixation screws */}
        {[222, 260, 298, 342, 380, 418].map((x) => (
          <g key={x}>
            <circle cx={x} cy="127" r="4" fill="#E8F1EF" />
            <line
              x1={x}
              y1="136"
              x2={x}
              y2="192"
              stroke="#8AD4C2"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <line x1={x - 3} y1="150" x2={x + 3} y2="148" stroke="#11221F" strokeWidth="1" />
            <line x1={x - 3} y1="162" x2={x + 3} y2="160" stroke="#11221F" strokeWidth="1" />
            <line x1={x - 3} y1="174" x2={x + 3} y2="172" stroke="#11221F" strokeWidth="1" />
          </g>
        ))}

        {/* Precision axis annotation */}
        <line x1="176" y1="220" x2="464" y2="220" stroke="#7FC8B6" strokeOpacity="0.55" strokeWidth="1" />
        <line x1="176" y1="214" x2="176" y2="226" stroke="#7FC8B6" strokeWidth="1.25" />
        <line x1="464" y1="214" x2="464" y2="226" stroke="#7FC8B6" strokeWidth="1.25" />

        <text
          x="320"
          y="246"
          textAnchor="middle"
          fill="#B6D8D0"
          fontSize="12"
          fontFamily={lang === 'ar' ? 'IBM Plex Sans Arabic, sans-serif' : 'IBM Plex Mono, monospace'}
        >
          {lang === 'ar'
            ? 'إعادة اصطفاف تشريحي · صفيحة تثبيت داخلي'
            : lang === 'fr'
              ? 'RÉDUCTION ANATOMIQUE · PLAQUE DE FIXATION INTERNE'
              : 'ANATOMICAL ALIGNMENT · INTERNAL FIXATION PLATE'}
        </text>
      </svg>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3.5 text-xs text-[#9BC5BA]">
        <span className={lang === 'ar' ? 'font-sans' : 'font-mono'}>
          {lang === 'ar'
            ? 'بروتوكول تثبيت الكسور · Vetspace'
            : lang === 'fr'
              ? 'PROTOCOLE OSTÉOSYNTHÈSE · VETSPACE'
              : 'OSTEOSYNTHESIS PROTOCOL · VETSPACE'}
        </span>
        <span className={lang === 'ar' ? 'font-sans' : 'font-mono'}>
          {lang === 'ar' ? 'الكلاب والقطط' : lang === 'fr' ? 'CHIEN & CHAT' : 'CANINE & FELINE'}
        </span>
      </div>
    </div>
  );
}

/**
 * Theme-aware architectural location schematic for Boulevard Aïn Naâdja, Gué de Constantine.
 */
export function AinNaadjaMapVisual({ lang, theme }: VisualProps) {
  const isDark = theme === 'dark';

  return (
    <div
      className="relative overflow-hidden rounded-xl border border-[#DCE5E3] bg-[#EEF3F2] dark:border-[#243834] dark:bg-[#0E1917]"
      role="img"
      aria-label={
        lang === 'ar'
          ? 'خريطة موقع العيادة البيطرية Vetspace في شارع عين النعجة، جسر قسنطينة'
          : lang === 'fr'
            ? 'Plan d’accès du Cabinet Vétérinaire Vetspace sur le Boulevard Aïn Naâdja, Gué de Constantine'
            : 'Location map of Cabinet Vétérinaire Vetspace on Boulevard Ain Naadja, Gué de Constantine, Algiers'
      }
    >
      <svg
        viewBox="0 0 560 264"
        className="w-full h-auto block"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <rect width="560" height="264" fill={isDark ? '#0F1C1A' : '#E8EFED'} />
        <rect x="26" y="22" width="136" height="80" rx="6" fill={isDark ? '#172926' : '#DCE6E3'} />
        <rect x="190" y="22" width="150" height="70" rx="6" fill={isDark ? '#172926' : '#DCE6E3'} />
        <rect x="372" y="22" width="160" height="86" rx="6" fill={isDark ? '#172926' : '#DCE6E3'} />
        <rect x="26" y="146" width="128" height="96" rx="6" fill={isDark ? '#172926' : '#DCE6E3'} />
        <rect x="184" y="164" width="154" height="78" rx="6" fill={isDark ? '#1B312D' : '#D5E2DE'} />
        <rect x="366" y="152" width="166" height="90" rx="6" fill={isDark ? '#172926' : '#DCE6E3'} />

        {/* Secondary streets */}
        <path d="M174 0V264" stroke={isDark ? '#243B36' : '#FFFFFF'} strokeWidth="10" />
        <path d="M354 0V264" stroke={isDark ? '#243B36' : '#FFFFFF'} strokeWidth="10" />
        <path d="M0 214L560 198" stroke={isDark ? '#243B36' : '#FFFFFF'} strokeWidth="8" />

        {/* Primary Boulevard Ain Naadja artery */}
        <path d="M0 124C160 118 360 128 560 112" stroke={isDark ? '#2D4842' : '#FFFFFF'} strokeWidth="20" />
        <path
          d="M0 124C160 118 360 128 560 112"
          stroke={isDark ? '#4B746B' : '#B8CCC7'}
          strokeWidth="1.5"
          strokeDasharray="8 8"
        />

        {/* Street labels */}
        <text
          x="44"
          y="128"
          fill={isDark ? '#C8DDD8' : '#465B57'}
          fontSize="11"
          fontWeight="600"
          fontFamily="Plus Jakarta Sans, sans-serif"
          letterSpacing="0.04em"
        >
          BOULEVARD AÏN NAÂDJA
        </text>
        <text
          x="382"
          y="232"
          fill={isDark ? '#8FA9A3' : '#5C716D'}
          fontSize="10.5"
          fontFamily="IBM Plex Mono, monospace"
        >
          GUÉ DE CONSTANTINE 16065
        </text>

        {/* Clinic parcel highlight */}
        <rect
          x="246"
          y="146"
          width="66"
          height="36"
          rx="6"
          fill={isDark ? '#3BB89F' : '#0F5C4D'}
          fillOpacity="0.18"
          stroke={isDark ? '#4CD4B8' : '#0F5C4D'}
          strokeWidth="1.5"
        />

        {/* Vetspace precision pin */}
        <g transform="translate(279 128)">
          <circle cx="0" cy="0" r="24" fill={isDark ? '#4CD4B8' : '#0F5C4D'} fillOpacity="0.18" />
          <path
            d="M0 -28C-10.5 -28 -19 -19.5 -19 -9C-19 4.5 0 18 0 18C0 18 19 4.5 19 -9C19 -19.5 10.5 -28 0 -28Z"
            fill={isDark ? '#28A189' : '#0F5C4D'}
          />
          <path d="M0 -15V-3M-6 -9H6" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" />
        </g>

        {/* Architectural pin label */}
        <g transform="translate(308 78)">
          <rect
            width="178"
            height="44"
            rx="8"
            fill={isDark ? '#08100E' : '#11221F'}
            stroke={isDark ? '#2A423D' : 'none'}
          />
          <text
            x="14"
            y="19"
            fill="#FFFFFF"
            fontSize="12"
            fontWeight="600"
            fontFamily="Plus Jakarta Sans, sans-serif"
          >
            Cabinet Vetspace
          </text>
          <text
            x="14"
            y="34"
            fill="#9BC5BA"
            fontSize="10"
            fontFamily="IBM Plex Mono, monospace"
          >
            {CLINIC_INFO.plusCode}
          </text>
        </g>
      </svg>

      <div className="flex items-center justify-between gap-2 border-t border-[#DCE5E3] bg-white px-4 py-2.5 text-[11px] dark:border-[#243834] dark:bg-[#121E1C]">
        <span className="font-medium text-[#465B57] dark:text-[#A3B8B3]">
          {lang === 'ar' ? 'الإحداثيات الجغرافية' : lang === 'fr' ? 'Coordonnées GPS' : 'GPS Coordinates'}
        </span>
        <span dir="ltr" className="font-mono tabular-nums text-[#0F5C4D] dark:text-[#4CD4B8]">
          {CLINIC_INFO.coordinatesDisplay}
        </span>
      </div>
    </div>
  );
}
