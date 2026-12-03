export function toIsoDate(date: Date) {
   const year = date.getFullYear();
   const month = String(date.getMonth() + 1).padStart(2, "0");
   const day = String(date.getDate()).padStart(2, "0");

   return `${year}-${month}-${day}`;
}

export function startOfWeek(date: Date) {
   const d = new Date(date);
   d.setHours(0, 0, 0, 0);
   const day = d.getDay();
   const diff = day === 0 ? -6 : 1 - day;
   d.setDate(d.getDate() + diff);
   return d;
}

export function addDays(date: Date, days: number) {
   const d = new Date(date);
   d.setDate(d.getDate() + days);
   return d;
}

export function startOfMonth(date: Date) {
   return new Date(date.getFullYear(), date.getMonth(), 1);
}

export function addMonths(date: Date, months: number) {
   return new Date(date.getFullYear(), date.getMonth() + months, 1);
}

export function startOfToday() {
   const d = new Date();
   d.setHours(0, 0, 0, 0);
   return d;
}

/** Maps an i18n language code (e.g. `de`, `de-AT`) to the BCP 47 locale used for date formatting. */
export function dateLocale(language: string): string {
   return language.startsWith("de") ? "de-AT" : "en-US";
}

/**
 * Formats a session as "Sat, 14:00 – 15:00" (date of the start, times of start and end).
 * @param locale BCP 47 locale for the labels; pass `dateLocale(i18n.language)` so it follows the UI language.
 */
export function formatSessionDateRange(startIso: string, endIso: string, locale: string) {
   const start = new Date(startIso);
   const end = new Date(endIso);
   const dateLabel = start.toLocaleDateString(locale, {
      weekday: "short",
      day: "2-digit",
      month: "2-digit",
   });
   const timeLabel = (date: Date) =>
      date.toLocaleTimeString(locale, { hour: "2-digit", minute: "2-digit" });
   return `${dateLabel}, ${timeLabel(start)} – ${timeLabel(end)}`;
}
