export type StatKind = 'neg-pct' | 'pos-pct' | 'pct' | 'tonnes' | 'days' | 'eur-k' | 'plain';

const isFr = (locale: string) => locale.startsWith('fr');

/** Formats an animated stat in the conventions of the active locale. */
export function formatStat(kind: StatKind, n: number, locale: string): string {
  const fr = isFr(locale);
  const pct = fr ? '\u202f%' : '%';
  switch (kind) {
    case 'neg-pct': return `−${n}${pct}`;
    case 'pos-pct': return `+${n}${pct}`;
    case 'pct': return `${n}${pct}`;
    case 'tonnes': return `${n}\u202ft`;
    case 'days': return fr ? `${n} jour${n > 1 ? 's' : ''}` : `${n} day${n > 1 ? 's' : ''}`;
    case 'eur-k': return fr ? `${n}\u202fk€` : `€${n}k`;
    default: return String(n);
  }
}

export function formatEur(n: number, locale: string): string {
  return new Intl.NumberFormat(isFr(locale) ? 'fr-FR' : 'en-GB', {
    style: 'currency', currency: 'EUR', maximumFractionDigits: 0,
  }).format(Math.round(n));
}

/** €24k / 24 k€ — €1.2M / 1,2 M€ */
export function formatEurCompact(n: number, locale: string): string {
  const fr = isFr(locale);
  if (n >= 1e6) {
    const v = (n / 1e6).toFixed(1);
    return fr ? `${v.replace('.', ',')}\u202fM€` : `€${v}M`;
  }
  const k = Math.round(n / 1000);
  return fr ? `${k}\u202fk€` : `€${k}k`;
}
