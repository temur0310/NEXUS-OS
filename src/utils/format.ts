import type { AccentKey, CurrencyCode } from '../types';

export const CURRENCY_META: Record<
  CurrencyCode,
  { symbol: string; rateFromUzs: number; decimals: number; suffix: boolean }
> = {
  UZS: { symbol: 'UZS', rateFromUzs: 1, decimals: 0, suffix: true },
  USD: { symbol: '$', rateFromUzs: 1 / 12800, decimals: 2, suffix: false },
  EUR: { symbol: '€', rateFromUzs: 1 / 13900, decimals: 2, suffix: false },
};

export function formatMoney(amountInUzs: number, currency: CurrencyCode = 'UZS'): string {
  const meta = CURRENCY_META[currency];
  const converted = amountInUzs * meta.rateFromUzs;
  const formatted = new Intl.NumberFormat('en-US', {
    minimumFractionDigits: meta.decimals,
    maximumFractionDigits: meta.decimals,
  }).format(converted);

  return meta.suffix ? `${formatted} ${meta.symbol}` : `${meta.symbol}${formatted}`;
}

export function formatCompactMoney(amountInUzs: number, currency: CurrencyCode = 'UZS'): string {
  const meta = CURRENCY_META[currency];
  const converted = amountInUzs * meta.rateFromUzs;
  if (Math.abs(converted) >= 1_000_000) {
    const val = (converted / 1_000_000).toFixed(1).replace(/\.0$/, '');
    return meta.suffix ? `${val}M ${meta.symbol}` : `${meta.symbol}${val}M`;
  }
  if (Math.abs(converted) >= 1_000) {
    const val = (converted / 1_000).toFixed(0);
    return meta.suffix ? `${val}K ${meta.symbol}` : `${meta.symbol}${val}K`;
  }
  return formatMoney(amountInUzs, currency);
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function todayISO(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function offsetDateISO(daysOffset: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysOffset);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function formatShortDate(iso: string): string {
  if (!iso) return '—';
  const [y, m, d] = iso.split('-').map(Number);
  if (!y || !m || !d) return iso;
  const date = new Date(y, m - 1, d);
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function generateId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`;
}

export const ACCENT_PRESETS: Record<
  AccentKey,
  { label: string; dark: string; light: string; hover: string; softDark: string; softLight: string }
> = {
  violet: {
    label: 'Muted Violet',
    dark: '#7C6CF0',
    light: '#6C5CE7',
    hover: '#8D7FF5',
    softDark: 'rgba(124, 108, 240, 0.16)',
    softLight: 'rgba(108, 92, 231, 0.12)',
  },
  indigo: {
    label: 'Deep Indigo',
    dark: '#6E7BF2',
    light: '#4F5BD5',
    hover: '#828DF6',
    softDark: 'rgba(110, 123, 242, 0.16)',
    softLight: 'rgba(79, 91, 213, 0.12)',
  },
  emerald: {
    label: 'Soft Sage',
    dark: '#34B37E',
    light: '#279366',
    hover: '#44C58E',
    softDark: 'rgba(52, 179, 126, 0.16)',
    softLight: 'rgba(39, 147, 102, 0.12)',
  },
  blue: {
    label: 'Slate Blue',
    dark: '#5E8CEB',
    light: '#3E6FD6',
    hover: '#739DF0',
    softDark: 'rgba(94, 140, 235, 0.16)',
    softLight: 'rgba(62, 111, 214, 0.12)',
  },
  rose: {
    label: 'Muted Rose',
    dark: '#D66B8A',
    light: '#C25273',
    hover: '#E07E9A',
    softDark: 'rgba(214, 107, 138, 0.16)',
    softLight: 'rgba(194, 82, 115, 0.12)',
  },
};

export function applyThemeToDocument(theme: 'dark' | 'light', accent: AccentKey) {
  const root = document.documentElement;
  if (theme === 'dark') {
    root.classList.add('dark');
  } else {
    root.classList.remove('dark');
  }
  const preset = ACCENT_PRESETS[accent] || ACCENT_PRESETS.violet;
  root.style.setProperty('--accent', theme === 'dark' ? preset.dark : preset.light);
  root.style.setProperty('--accent-hover', preset.hover);
  root.style.setProperty('--accent-soft', theme === 'dark' ? preset.softDark : preset.softLight);
}
