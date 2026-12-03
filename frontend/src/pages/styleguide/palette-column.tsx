import { Check, X } from "lucide-react";
import {
   contrastRows,
   errorColour,
   paletteStyle,
   pickTextOn,
   type BaseColour,
   type Palette,
} from "./palettes";
import {
   CalendarSample,
   ChipsSample,
   FormSample,
   TypeScaleSample,
} from "./booking-samples";
import {
   ButtonsSample,
   HeroSample,
   LightSectionSample,
   PriceCardsSample,
} from "./marketing-samples";
import { SampleBlock } from "./sample-primitives";

function Swatch({ colour, role, textOptions }: { colour: BaseColour; role: string; textOptions: string[] }) {
   const text = pickTextOn(colour.hex, textOptions);
   return (
      <div
         className="flex min-h-28 flex-col justify-between rounded-(--sg-r-tile) p-3 ring-1 ring-(--sg-border) ring-inset"
         style={{ backgroundColor: colour.hex, color: text }}
      >
         <span className="sg-label sg-label-sm">{role}</span>
         <span>
            <span className="block text-sm leading-tight font-semibold">{colour.name}</span>
            <span className="block text-xs tracking-wide tabular-nums">{colour.hex}</span>
         </span>
      </div>
   );
}

/** A fail is at least as prominent as a pass: full strength, bold, with its own icon. */
function PassFail({ pass }: { pass: boolean }) {
   return (
      <span
         className="inline-flex items-center gap-1 text-xs font-bold"
         style={pass ? undefined : { color: errorColour }}
      >
         {pass ? (
            <Check className="size-3.5" aria-hidden="true" />
         ) : (
            <X className="size-3.5" aria-hidden="true" />
         )}
         {pass ? "Pass" : "Fail"}
      </span>
   );
}

function ContrastTable({ palette }: { palette: Palette }) {
   const rows = contrastRows(palette.tokens);
   return (
      <div className="sg-panel overflow-x-auto bg-(--sg-surface)">
         <table className="w-full text-left text-sm">
            <caption className="sr-only">WCAG contrast for {palette.name}</caption>
            <thead className="text-[0.65rem] tracking-[0.12em] text-(--sg-muted) uppercase">
               <tr className="border-b border-(--sg-border)">
                  <th scope="col" className="py-2.5 pr-2 pl-3 font-semibold">
                     Pairing
                  </th>
                  <th scope="col" className="px-2 py-2.5 text-right font-semibold">
                     Ratio
                  </th>
                  <th scope="col" className="px-2 py-2.5 font-semibold">
                     AA
                  </th>
                  <th scope="col" className="py-2.5 pr-3 pl-2 font-semibold">
                     AA large
                  </th>
               </tr>
            </thead>
            <tbody className="divide-y divide-(--sg-border)">
               {rows.map((row) => (
                  <tr key={row.label}>
                     <th scope="row" className="py-2.5 pr-2 pl-3 font-normal">
                        <span className="flex items-center gap-2.5">
                           <span
                              className="grid size-8 shrink-0 place-items-center rounded-(--sg-r-tile) text-sm font-bold ring-1 ring-(--sg-border)"
                              style={{ backgroundColor: row.bg, color: row.fg }}
                              aria-hidden="true"
                           >
                              {row.graphic ? (
                                 <span
                                    className="size-4 rounded-(--sg-r-tile)"
                                    style={{ backgroundColor: row.fg }}
                                 />
                              ) : (
                                 "Aa"
                              )}
                           </span>
                           <span className="min-w-0">
                              <span className="block font-semibold">{row.label}</span>
                              <span className="hidden text-xs text-(--sg-muted) @sm:block">{row.usage}</span>
                           </span>
                        </span>
                     </th>
                     <td className="px-2 py-2.5 text-right font-semibold tabular-nums">
                        {row.ratio.toFixed(2)}
                     </td>
                     {row.graphic ? (
                        <td colSpan={2} className="py-2.5 pr-3 pl-2">
                           <span className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                              <PassFail pass={row.large} />
                              <span className="text-xs text-(--sg-muted)">graphic, 3:1</span>
                           </span>
                        </td>
                     ) : (
                        <>
                           <td className="px-2 py-2.5">
                              <PassFail pass={row.normal} />
                           </td>
                           <td className="py-2.5 pr-3 pl-2">
                              <PassFail pass={row.large} />
                           </td>
                        </>
                     )}
                  </tr>
               ))}
            </tbody>
         </table>
         <p className="border-t border-(--sg-border) px-3 py-2 text-xs text-(--sg-muted)">
            AA: 4.5 for normal text, 3.0 for large text (24 px, or 18.7 px bold). Graphic rows are
            not text and are judged against 3.0.
         </p>
      </div>
   );
}

export function PaletteColumn({ palette }: { palette: Palette }) {
   const { base, tokens } = palette;
   const swatchText = [tokens.dark, "#FFFFFF"];
   // Samples sit in two columns on wide screens; the big ones span both.
   const span = "@4xl:col-span-2";

   return (
      <article
         aria-labelledby="palette-title"
         data-sg-style={palette.style.key}
         className="sg-frame @container min-w-0 bg-(--sg-light) p-4 text-(--sg-dark) sm:p-6"
         style={paletteStyle(tokens)}
      >
         <div className="grid gap-x-10 gap-y-12 @4xl:grid-cols-2">
            <SampleBlock index={1} title="Palette">
               <header>
                  <p className="sg-label text-(--sg-muted)">
                     Palette · Style: {palette.style.name}
                  </p>
                  <h2 id="palette-title" className="sg-display mt-1 text-3xl">
                     {palette.name} <span className="sg-style-name">/ {palette.style.name}</span>
                  </h2>
                  <p className="mt-1 text-sm text-(--sg-muted)">{palette.feel}</p>
                  <p className="mt-1 text-sm">{palette.style.description}</p>
               </header>
               <div className="mt-5 grid grid-cols-3 gap-2">
                  <Swatch colour={base.light} role="Mellow light" textOptions={swatchText} />
                  <Swatch colour={base.dark} role="Mellow dark" textOptions={swatchText} />
                  <Swatch colour={base.flash} role="Flashy" textOptions={swatchText} />
               </div>
            </SampleBlock>

            <SampleBlock index={2} title="Contrast">
               <ContrastTable palette={palette} />
            </SampleBlock>

            <SampleBlock index={3} title="Hero" className={span}>
               <HeroSample />
            </SampleBlock>

            <SampleBlock index={4} title="Light section">
               <LightSectionSample />
            </SampleBlock>

            <SampleBlock index={5} title="Buttons">
               <ButtonsSample />
            </SampleBlock>

            <SampleBlock index={6} title="Price cards" className={span}>
               <PriceCardsSample />
            </SampleBlock>

            <SampleBlock index={7} title="Booking calendar" className={span}>
               <CalendarSample />
            </SampleBlock>

            <SampleBlock index={8} title="Form">
               <FormSample />
            </SampleBlock>

            <SampleBlock index={9} title="Chips, badges, icons">
               <ChipsSample />
            </SampleBlock>

            <SampleBlock index={10} title="Type scale" className={span}>
               <TypeScaleSample style={palette.style} />
            </SampleBlock>
         </div>
      </article>
   );
}
