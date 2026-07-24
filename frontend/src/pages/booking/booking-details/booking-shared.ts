export type LiftPref = "regular" | "pro";
export type BoardChoice = "none" | "beginner" | "pro";
export type PriceKind = "shared" | "exclusive";
export type TicketGear = {
   board: BoardChoice;
   wetsuit: boolean;
   ticketType?: "ADULT" | "CHILD";
};

export const LIFT_PRICES: Record<PriceKind, Record<LiftPref, number>> = {
   shared: { regular: 45, pro: 59 },
   exclusive: { regular: 360, pro: 480 },
};

export const UNIT_LABEL: Record<PriceKind, string> = {
   shared: "/ Person",
   exclusive: "/ Miete",
};

export const GEAR_PRICES = { boardBeginner: 10, boardPro: 20, wetsuit: 8 };

export const INPUT_CLASSES =
   "w-full rounded-xl border border-border px-4 py-3 text-sm text-foreground bg-white focus:outline-none focus:border-primary transition-colors";
export const LABEL_CLASSES =
   "font-mono text-xs font-bold uppercase tracking-widest text-muted-foreground block mb-1.5";

export const CARD_SHADOW = "shadow-[0_4px_20px_-8px_rgba(11,79,138,0.15)]";
