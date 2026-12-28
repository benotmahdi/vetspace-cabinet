import React, { useMemo, useState } from 'react';
import {
  Check,
  ChevronDown,
  Monitor,
  Moon,
  Plus,
  Search,
  Sun,
  Tag
} from 'lucide-react';

/**
 * Curated veterinary preset categories (localized display + clean canonical value).
 */
export const SERVICE_CATEGORY_PRESETS = [
  'Consultation',
  'Vaccination',
  'Chirurgie',
  'Orthopédie',
  'Imagerie',
  'Analyses',
  'Hospitalisation',
  'Dentaire',
  'Toilettage',
  'Urgence',
  'Rural / Bétail'
];

export const PRODUCT_CATEGORY_PRESETS = [
  'Antibiotiques',
  'Antiparasitaires',
  'Vaccins',
  'Anti-inflammatoires',
  'Compléments',
  'Hygiène',
  'Nutrition',
  'Soins & Plaies',
  'Accessoires',
  'Matériel'
];

export const PRODUCT_UNIT_PRESETS = ['boîte', 'flacon', 'comprimé', 'tube', 'seringue', 'sac', 'unité'];
export const SERVICE_UNIT_PRESETS = ['acte', 'visite', 'séance', 'forfait', 'jour'];

/**
 * Theme 3-way selector: System (device default) | Light | Dark
 */
export function ThemeSwitcher({ mode, onChange, lang = 'fr', fullWidth = false }) {
  const labels = {
    fr: { system: 'Auto', light: 'Clair', dark: 'Sombre' },
    ar: { system: 'تلقائي', light: 'فاتح', dark: 'داكن' },
    en: { system: 'Auto', light: 'Light', dark: 'Dark' }
  }[lang] || { system: 'Auto', light: 'Light', dark: 'Dark' };

  const options = [
    { id: 'system', icon: Monitor, label: labels.system },
    { id: 'light', icon: Sun, label: labels.light },
    { id: 'dark', icon: Moon, label: labels.dark }
  ];

  return (
    <div
      className={`inline-flex items-center bg-subtle border border-hairline rounded-xl p-0.5 ${fullWidth ? 'w-full' : ''}`}
      role="group"
      aria-label="Theme"
    >
      {options.map((opt) => {
        const Icon = opt.icon;
        const active = mode === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            aria-pressed={active}
            title={opt.label}
            onClick={() => onChange(opt.id)}
            className={`inline-flex items-center justify-center gap-1.5 rounded-lg text-[11px] font-semibold transition-all ${
              fullWidth ? 'flex-1 py-2' : 'px-2 py-1.5'
            } ${
              active
                ? 'bg-surface text-vet-700 dark:text-vet-300 shadow-sm'
                : 'text-soft hover:text-ink'
            }`}
          >
            <Icon className="w-3.5 h-3.5" />
            {fullWidth && <span>{opt.label}</span>}
          </button>
        );
      })}
    </div>
  );
}

/**
 * Tactile pill segmented toggle (single-select options).
 */
export function SegmentedToggle({ options = [], value, onChange, size = 'md', fullWidth = false }) {
  return (
    <div
      className={`flex items-center gap-1 bg-subtle border border-hairline rounded-xl p-1 overflow-x-auto flex-nowrap scrollbar-hide shrink-0 ${
        fullWidth ? 'w-full' : 'w-fit max-w-full'
      }`}
    >
      {options.map((opt) => {
        const Icon = opt.icon;
        const active = value === opt.value;
        return (
          <button
            key={opt.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(opt.value)}
            className={`inline-flex items-center justify-center gap-1.5 rounded-lg font-semibold whitespace-nowrap shrink-0 transition-all ${
              fullWidth ? 'flex-1' : ''
            } ${size === 'sm' ? 'px-3 py-1.5 text-xs' : 'px-3.5 py-2 text-xs min-h-[38px]'} ${
              active
                ? 'bg-surface text-vet-700 dark:text-vet-300 shadow-sm'
                : 'text-soft hover:text-ink'
            }`}
          >
            {Icon && <Icon className="w-3.5 h-3.5" />}
            <span>{opt.label}</span>
            {typeof opt.count === 'number' && (
              <span
                className={`px-1.5 py-0.5 rounded-full text-[10px] tabular-nums ${
                  active ? 'bg-accent-soft text-vet-700 dark:text-vet-300' : 'bg-surface/70 text-soft'
                }`}
              >
                {opt.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

/**
 * Smooth accessible iOS/clinical toggle switch.
 */
export function ToggleSwitch({ checked, onChange, label, description, disabled = false }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={Boolean(checked)}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={`w-full flex items-center justify-between gap-3 p-3.5 rounded-xl border text-start transition-all disabled:opacity-50 ${
        checked
          ? 'bg-accent-soft border-vet-500/40'
          : 'bg-surface border-hairline hover:border-vet-400/50'
      }`}
    >
      <div className="min-w-0">
        <p className="text-sm font-semibold text-ink">{label}</p>
        {description && <p className="text-xs text-soft mt-0.5">{description}</p>}
      </div>
      <span
        className={`relative inline-flex h-7 w-12 shrink-0 rounded-full p-0.5 transition-colors ${
          checked ? 'bg-vet-700 dark:bg-vet-500' : 'bg-slate-300 dark:bg-slate-600'
        }`}
      >
        <span
          className={`inline-block h-6 w-6 rounded-full bg-white shadow-sm transform transition-transform ${
            checked ? 'translate-x-5 rtl:-translate-x-5' : 'translate-x-0'
          }`}
        />
      </span>
    </button>
  );
}

/**
 * Smart styled Select with custom chevron (consistent in light & dark mode).
 */
export function SelectField({ label, value, onChange, options = [], placeholder, className = '', icon: Icon }) {
  return (
    <div className={className}>
      {label && <label className="vs-label">{label}</label>}
      <div className="relative">
        {Icon && (
          <Icon className="w-4 h-4 text-soft absolute top-1/2 -translate-y-1/2 start-3.5 pointer-events-none" />
        )}
        <select
          className={`vs-input appearance-none pe-10 cursor-pointer ${Icon ? 'ps-10' : ''}`}
          value={value}
          onChange={(e) => onChange(e.target.value)}
        >
          {placeholder !== undefined && <option value="">{placeholder}</option>}
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        <ChevronDown className="w-4 h-4 text-soft absolute top-1/2 -translate-y-1/2 end-3.5 pointer-events-none" />
      </div>
    </div>
  );
}

/**
 * Production Category Selector:
 * - Searchable preset chips (vet-curated for services vs medicines)
 * - Merges user's existing custom categories automatically
 * - One-tap "+ Add custom category" inline creation (zero typos!)
 */
export function CategorySelector({
  label,
  value,
  onChange,
  type = 'product',
  existingCategories = [],
  lang = 'fr',
  required = false
}) {
  const [query, setQuery] = useState('');
  const [showCustom, setShowCustom] = useState(false);

  const presets = type === 'service' ? SERVICE_CATEGORY_PRESETS : PRODUCT_CATEGORY_PRESETS;
  const allCategories = useMemo(() => {
    const set = new Set([...existingCategories.filter(Boolean), ...presets]);
    if (value) set.add(value);
    return Array.from(set);
  }, [existingCategories, presets, value]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allCategories;
    return allCategories.filter((c) => c.toLowerCase().includes(q));
  }, [allCategories, query]);

  const ui = {
    fr: { search: 'Filtrer ou créer...', add: 'Ajouter', selected: 'Sélectionnée', customBtn: 'Nouvelle catégorie' },
    ar: { search: 'ابحث أو أضف فئة...', add: 'إضافة', selected: 'المختارة', customBtn: 'فئة مخصصة' },
    en: { search: 'Filter or create...', add: 'Add', selected: 'Selected', customBtn: 'Custom category' }
  }[lang] || { search: 'Filter or create...', add: 'Add', selected: 'Selected', customBtn: 'Custom category' };

  const exactMatch = allCategories.some((c) => c.toLowerCase() === query.trim().toLowerCase());

  const handleAddCustom = () => {
    const clean = query.trim();
    if (!clean) return;
    onChange(clean);
    setQuery('');
    setShowCustom(false);
  };

  return (
    <div className="space-y-2.5 sm:col-span-2">
      <div className="flex items-center justify-between gap-2">
        <label className="vs-label mb-0 flex items-center gap-1.5">
          <Tag className="w-3.5 h-3.5 text-vet-600 dark:text-vet-400" />
          <span>{label}{required ? ' *' : ''}</span>
        </label>
        {value && (
          <span className="vs-badge bg-accent-soft text-vet-800 dark:text-vet-300 border border-vet-200 dark:border-vet-800">
            <Check className="w-3 h-3" /> {value}
          </span>
        )}
      </div>

      {/* Filter / quick-create bar */}
      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-soft absolute top-1/2 -translate-y-1/2 start-3.5 pointer-events-none" />
          <input
            type="text"
            className="vs-input ps-10"
            value={query}
            placeholder={ui.search}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && query.trim()) {
                e.preventDefault();
                handleAddCustom();
              }
            }}
          />
        </div>
        {query.trim() && !exactMatch && (
          <button
            type="button"
            onClick={handleAddCustom}
            className="vs-btn-primary px-3.5 shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>{ui.add}</span>
          </button>
        )}
      </div>

      {/* Preset & existing chips */}
      <div className="flex flex-wrap gap-2 max-h-36 overflow-y-auto scrollbar-thin p-0.5">
        {filtered.map((cat) => {
          const active = value === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => onChange(cat)}
              className={`vs-chip ${active ? 'vs-chip-active' : 'vs-chip-idle'}`}
            >
              {active && <Check className="w-3.5 h-3.5" />}
              <span>{cat}</span>
            </button>
          );
        })}
        {!showCustom && !query && (
          <button
            type="button"
            onClick={() => setShowCustom(true)}
            className="vs-chip border-dashed border-hairline text-soft hover:text-vet-700 dark:hover:text-vet-300 hover:border-vet-400"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{ui.customBtn}</span>
          </button>
        )}
      </div>

      {showCustom && !query && (
        <div className="flex items-center gap-2 pt-1">
          <input
            type="text"
            autoFocus
            className="vs-input"
            placeholder={ui.customBtn}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && e.currentTarget.value.trim()) {
                e.preventDefault();
                onChange(e.currentTarget.value.trim());
                setShowCustom(false);
              }
            }}
            onBlur={(e) => {
              if (e.target.value.trim()) onChange(e.target.value.trim());
              setShowCustom(false);
            }}
          />
        </div>
      )}
    </div>
  );
}

/**
 * Smart Unit chip selector with custom input fallback.
 */
export function UnitSelector({ label, value, onChange, type = 'product' }) {
  const presets = type === 'service' ? SERVICE_UNIT_PRESETS : PRODUCT_UNIT_PRESETS;
  return (
    <div className="space-y-2 sm:col-span-2">
      <label className="vs-label mb-0">{label}</label>
      <div className="flex flex-wrap gap-1.5">
        {presets.map((u) => {
          const active = value === u;
          return (
            <button
              key={u}
              type="button"
              onClick={() => onChange(u)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all min-h-[34px] ${
                active
                  ? 'bg-vet-700 dark:bg-vet-500 text-white dark:text-slate-950 border-vet-700 dark:border-vet-500'
                  : 'bg-surface text-muted border-hairline hover:border-vet-400'
              }`}
            >
              {u}
            </button>
          );
        })}
        <input
          type="text"
          value={presets.includes(value) ? '' : value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="…"
          aria-label="Custom unit"
          className="w-24 rounded-xl bg-surface border border-hairline px-3 py-1.5 text-sm sm:text-xs text-ink focus:outline-none focus:border-vet-600"
        />
      </div>
    </div>
  );
}
