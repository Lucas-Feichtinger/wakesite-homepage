import i18n from "i18next";
import { dateLocale } from "./util-functions";

export function parseEuroAmount(value: string): number {
   const normalized = value.replace(/[^\d,.-]/g, "").replace(",", ".");
   return Number(normalized) || 0;
}

/** Locale-aware EUR amount: whole euros without decimals, otherwise two. */
export function formatEuroAmount(
   value: number,
   language = i18n.language,
): string {
   const whole = Number.isInteger(Math.round(value * 100) / 100);
   return new Intl.NumberFormat(dateLocale(language), {
      style: "currency",
      currency: "EUR",
      minimumFractionDigits: whole ? 0 : 2,
      maximumFractionDigits: 2,
   }).format(value);
}
