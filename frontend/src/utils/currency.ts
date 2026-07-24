export function parseEuroAmount(value: string): number {
   const normalized = value.replace(/[^\d,.-]/g, "").replace(",", ".");
   return Number(normalized) || 0;
}

export function formatEuroAmount(value: number): string {
   return `€${value}`;
}
