import "./styleguide.css";
import { ComponentsShowcase } from "./components-showcase";
import { BackOfficeSample } from "./back-office-sample";
import { PaletteColumn } from "./palette-column";
import { palette } from "./palettes";

// Dev-only styleguide (route /styleguide, registered only when import.meta.env.DEV).
// Reference for the chosen look: B "Sunny Lagoon", Race kit. See docs/design/2026-11-10-redesign.md, 1.1b.

export default function StyleguidePage() {
   return (
      <>
         {/* Outside .sg-root so its --font-sans override does not reach the real components. */}
         <ComponentsShowcase />
         <StyleguidePalettes />
      </>
   );
}

function StyleguidePalettes() {
   return (
      <div className="sg-root min-h-screen bg-zinc-200 text-zinc-900">
         <header className="sticky top-0 z-10 border-b border-zinc-300 bg-zinc-50/95 backdrop-blur">
            <div className="mx-auto max-w-[110rem] px-4 py-3 sm:px-6">
               <h1 className="text-lg leading-tight font-extrabold">
                  Styleguide · Sunny Lagoon (Race kit)
               </h1>
               <p className="text-sm text-zinc-600">
                  Sand, Lagoon teal and Sunshine yellow, plus the back-office look. Dev only.
               </p>
            </div>
         </header>

         <main className="mx-auto max-w-[110rem] space-y-8 px-3 py-6 sm:px-6 sm:py-8">
            <div className="mx-auto max-w-6xl">
               <PaletteColumn palette={palette} />
            </div>
            <BackOfficeSample />
         </main>
      </div>
   );
}
