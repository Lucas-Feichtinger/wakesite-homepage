import type { CSSProperties } from "react";
import { ArrowRight, Check } from "lucide-react";
import { sessionStatus, statusColours } from "./palettes";
import { formatPrice, nextFreeSessions, park, priceCards, type SamplePrice } from "./sample-data";
import { Highlight, SgButton, SgCard } from "./sample-primitives";
import { focusRing } from "./sample-styles";

// Stand-in for a hero photo: soft light from the top right and a wave line texture.
const photoPlaceholder: CSSProperties = {
   backgroundImage: [
      "radial-gradient(120% 90% at 100% 0%, color-mix(in srgb, var(--sg-on-dark) 22%, transparent), transparent 60%)",
      "radial-gradient(80% 60% at 0% 100%, color-mix(in srgb, var(--sg-on-dark) 10%, transparent), transparent 70%)",
      "repeating-linear-gradient(-14deg, transparent 0 26px, color-mix(in srgb, var(--sg-on-dark) 6%, transparent) 26px 28px)",
   ].join(", "),
};

export function HeroSample() {
   return (
      <SgCard tone="dark" hero>
         <div className="absolute inset-0" style={photoPlaceholder} aria-hidden="true" />
         <div className="sg-hero-body relative">
            <p className="sg-eyebrow text-(--sg-on-dark-muted)">{park.name}</p>
            <h3 className="sg-display mt-4 text-[2.5rem] break-words @md:text-6xl @3xl:text-7xl">
               Ride the <Highlight>lake</Highlight> all summer
            </h3>
            <p className="mt-5 max-w-md text-base leading-relaxed text-(--sg-on-dark-muted) @md:text-lg">
               Two cables, a beginner area and boards to rent. Pick a slot, show up, ride.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
               <SgButton onDark>
                  Book now
                  <ArrowRight className="size-4" aria-hidden="true" />
               </SgButton>
               <SgButton variant="secondary" onDark>
                  See prices
               </SgButton>
            </div>

            <div className="mt-10">
               <p className="sg-label mb-3 text-(--sg-on-dark-muted)">
                  Next free sessions
               </p>
               <ul className="grid grid-cols-1 gap-2 @xl:grid-cols-3">
                  {nextFreeSessions.map((slot) => {
                     const status = statusColours[sessionStatus(slot.spotsLeft)];
                     return (
                        <li key={slot.time}>
                           <button
                              type="button"
                              className={`${focusRing} sg-slot flex w-full items-center gap-3 px-4 py-3 text-left @xl:flex-col @xl:items-start @xl:gap-1`}
                           >
                              <span className="text-lg font-semibold tabular-nums">{slot.time}</span>
                              <span className="min-w-0 flex-1 truncate text-sm">{slot.name}</span>
                              <span className="flex items-center gap-1.5 text-xs whitespace-nowrap text-(--sg-on-dark-muted)">
                                 <span
                                    className="sg-dot size-2"
                                    style={{ backgroundColor: status.dot }}
                                    aria-hidden="true"
                                 />
                                 {slot.spotsLeft} spots left
                              </span>
                           </button>
                        </li>
                     );
                  })}
               </ul>
            </div>
            <p className="sg-label mt-6 text-right text-(--sg-on-dark-muted)">
               Photo / video placeholder
            </p>
         </div>
      </SgCard>
   );
}

export function LightSectionSample() {
   return (
      <div className="py-2">
         <p className="sg-eyebrow text-(--sg-muted)">How it works</p>
         <h3 className="sg-display mt-3 text-2xl @md:text-3xl">
            Pick a slot, grab a board, <Highlight>ride</Highlight>.
         </h3>
         <p className="mt-4 max-w-prose leading-relaxed">
            Book a session online, choose the gear you need and we have it ready at the lift. First
            time? Our beginner course gets you up on the board in under an hour.
         </p>
         <p className="mt-3 max-w-prose text-sm leading-relaxed text-(--sg-muted)">
            Open daily from May to October, 10:00 to sunset. {park.place}.
         </p>
         <a
            href="#"
            onClick={(event) => event.preventDefault()}
            className={`${focusRing} mt-5 inline-flex items-center gap-1.5 font-semibold underline decoration-2 underline-offset-4 hover:decoration-(--sg-border-strong)`}
         >
            Read the park rules
            <ArrowRight className="size-4" aria-hidden="true" />
         </a>
      </div>
   );
}

export function ButtonsSample() {
   const sizes = ["md", "sm"] as const;
   return (
      <div className="space-y-5">
         {sizes.map((size) => (
            <div key={size}>
               <p className="mb-2 text-xs text-(--sg-muted)">{size === "md" ? "Normal" : "Small"}</p>
               <div className="flex flex-wrap items-center gap-3">
                  <SgButton size={size}>Book now</SgButton>
                  <SgButton size={size} variant="secondary">
                     View prices
                  </SgButton>
                  <SgButton size={size} variant="ghost">
                     Learn more
                  </SgButton>
                  <SgButton size={size} disabled>
                     Sold out
                  </SgButton>
               </div>
            </div>
         ))}
      </div>
   );
}

function PriceCard({ card }: { card: SamplePrice }) {
   const featured = card.featured;
   return (
      <SgCard tone={featured ? "dark" : "light"} className="h-full">
         <article className="sg-pad flex h-full flex-col">
            {featured && <span className="sg-popular">
                  <span className="sg-popular-text">Most popular</span>
               </span>}
            <h4 className="sg-display text-xl">{card.name}</h4>
            <p className="mt-4 flex items-baseline gap-2">
               <span className="sg-display text-4xl tabular-nums">
                  {featured ? (
                     <Highlight>{formatPrice(card.price, false)}</Highlight>
                  ) : (
                     formatPrice(card.price, false)
                  )}
               </span>
               <span
                  className={`text-sm ${featured ? "text-(--sg-on-dark-muted)" : "text-(--sg-muted)"}`}
               >
                  {card.unit}
               </span>
            </p>
            <ul className="mt-5 space-y-2.5 text-sm">
               {card.bullets.map((bullet) => (
                  <li key={bullet} className="flex gap-2.5">
                     <Check className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                     {bullet}
                  </li>
               ))}
            </ul>
            <div className="mt-auto pt-6">
               {featured ? (
                  <SgButton onDark className="w-full">
                     Book now
                  </SgButton>
               ) : (
                  <SgButton variant="secondary" className="w-full">
                     Choose
                  </SgButton>
               )}
            </div>
         </article>
      </SgCard>
   );
}

export function PriceCardsSample() {
   return (
      <div className="grid gap-4 @2xl:grid-cols-2">
         {priceCards.map((card) => (
            <PriceCard key={card.name} card={card} />
         ))}
      </div>
   );
}
