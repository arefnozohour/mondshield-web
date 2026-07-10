// Money/number/date formatting helpers — design-system.md §15.
// English-only, LTR-only per the confirmed i18n/RTL deviation (see plan §1): no locale
// parameter needed anywhere here, everything hardcodes 'en-US'.

export function fmtMoney(amount: number, currency = "USD"): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

/** Signed currency — leading + / - always shown. Used where the sign carries meaning, e.g. an
 * MT5 balance op (deposit vs. withdrawal). */
export function fmtMoneySigned(amount: number, currency = "USD"): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
    signDisplay: "exceptZero",
  }).format(amount);
}

export function fmtPercent(value: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "percent",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
    signDisplay: "exceptZero",
  }).format(value / 100);
}

/** The decimal-fade split used by every monetary KPI (design-system.md §10.2): the dollars
 * render at full weight, the cents render muted. */
export function decimalFade(amount: number): { whole: string; cents: string } {
  const sign = amount < 0 ? "-" : "";
  const abs = Math.abs(amount).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  const dot = abs.indexOf(".");
  return { whole: `${sign}$${abs.slice(0, dot)}`, cents: abs.slice(dot) };
}

export function fmtDate(d: Date | string): string {
  const date = typeof d === "string" ? new Date(d) : d;
  return new Intl.DateTimeFormat("en-US", { dateStyle: "medium" }).format(date);
}

export function fmtDateTime(d: Date | string): string {
  const date = typeof d === "string" ? new Date(d) : d;
  return new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeStyle: "short" }).format(date);
}

export function fmtRelative(d: Date | string): string {
  const date = typeof d === "string" ? new Date(d) : d;
  const rtf = new Intl.RelativeTimeFormat("en-US", { numeric: "auto" });
  const diff = (date.getTime() - Date.now()) / 1000;
  const abs = Math.abs(diff);
  if (abs < 60) return rtf.format(Math.round(diff), "second");
  if (abs < 3600) return rtf.format(Math.round(diff / 60), "minute");
  if (abs < 86400) return rtf.format(Math.round(diff / 3600), "hour");
  return rtf.format(Math.round(diff / 86400), "day");
}
