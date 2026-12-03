import { useId, useState } from "react";
import {
   AlertCircle,
   CalendarDays,
   ChevronDown,
   ChevronLeft,
   ChevronRight,
   Clock,
   MapPin,
   Sun,
   Ticket,
   Users,
   Waves,
} from "lucide-react";
import { errorColour, sessionStatus } from "./palettes";
import {
   calendarDays,
   calendarMonth,
   chips,
   daySessions,
   formatPrice,
   selectedDayIndex,
   typeSamples,
} from "./sample-data";
import type { PaletteStyle } from "./palettes";
import { SgButton, SgCard, StatusBadge } from "./sample-primitives";
import { focusRing } from "./sample-styles";

export function CalendarSample() {
   const [selected, setSelected] = useState(selectedDayIndex);
   return (
      <SgCard className="p-4 @md:p-6">
         <div className="flex items-center justify-between gap-3">
            <p className="sg-display text-xl">{calendarMonth}</p>
            <div className="flex gap-1">
               <button
                  type="button"
                  aria-label="Previous week"
                  className={`${focusRing} sg-iconbtn grid size-9 place-items-center`}
               >
                  <ChevronLeft className="size-5" aria-hidden="true" />
               </button>
               <button
                  type="button"
                  aria-label="Next week"
                  className={`${focusRing} sg-iconbtn grid size-9 place-items-center`}
               >
                  <ChevronRight className="size-5" aria-hidden="true" />
               </button>
            </div>
         </div>

         <div role="group" aria-label="Choose a day" className="mt-4 grid grid-cols-7 gap-1 @md:gap-2">
            {calendarDays.map((day, index) => {
               const isSelected = index === selected;
               return (
                  <button
                     key={day.day}
                     type="button"
                     aria-pressed={isSelected}
                     onClick={() => setSelected(index)}
                     className={`${focusRing} sg-day flex flex-col items-center py-2`}
                  >
                     <span className={`sg-label sg-label-sm ${isSelected ? "" : "text-(--sg-muted)"}`}>
                        {day.weekday}
                     </span>
                     <span className="sg-daynum tabular-nums">{day.day}</span>
                  </button>
               );
            })}
         </div>

         <ul className="sg-list mt-5">
            {daySessions.map((session) => {
               const status = sessionStatus(session.spotsLeft);
               const full = status === "full";
               return (
                  <li key={session.time} className="flex items-center gap-3 py-3.5">
                     <span className="w-12 shrink-0 text-sm font-semibold tabular-nums">
                        {session.time}
                     </span>
                     <div className="min-w-0 flex-1">
                        <p className={`truncate font-semibold ${full ? "text-(--sg-muted)" : ""}`}>
                           {session.name}
                        </p>
                        <p className="text-xs text-(--sg-muted) tabular-nums">
                           {full
                              ? "Fully booked"
                              : `${session.spotsLeft} of ${session.capacity} spots left`}
                        </p>
                     </div>
                     <div className="flex shrink-0 flex-col items-end gap-1.5">
                        <span
                           className={`text-sm font-semibold tabular-nums ${full ? "text-(--sg-muted)" : ""}`}
                        >
                           {formatPrice(session.price)}
                        </span>
                        <StatusBadge status={status} />
                     </div>
                  </li>
               );
            })}
         </ul>
      </SgCard>
   );
}

const inputClasses = `${focusRing} sg-input h-12 w-full px-4 text-base text-(--sg-dark) placeholder:text-(--sg-muted)`;
const labelClasses = "mb-1.5 block text-sm font-semibold";

export function FormSample() {
   const id = useId();
   return (
      <SgCard>
         <form
            noValidate
            onSubmit={(event) => event.preventDefault()}
            className="space-y-5 p-5 @md:p-6"
         >
         <div>
            <label htmlFor={`${id}-name`} className={labelClasses}>
               Full name
            </label>
            <input
               id={`${id}-name`}
               type="text"
               placeholder="Mia Schulte"
               className={`${inputClasses}`}
            />
         </div>

         <div>
            <label htmlFor={`${id}-board`} className={labelClasses}>
               Board size
            </label>
            <div className="relative">
               <select
                  id={`${id}-board`}
                  defaultValue="M"
                  className={`${inputClasses} appearance-none pr-10`}
               >
                  <option value="S">S (up to 60 kg)</option>
                  <option value="M">M (60 to 85 kg)</option>
                  <option value="L">L (over 85 kg)</option>
                  <option value="own">I bring my own</option>
               </select>
               <ChevronDown
                  className="pointer-events-none absolute top-1/2 right-3.5 size-5 -translate-y-1/2"
                  aria-hidden="true"
               />
            </div>
         </div>

         <div>
            <label htmlFor={`${id}-email`} className={labelClasses}>
               Email
            </label>
            <input
               id={`${id}-email`}
               type="email"
               defaultValue="mia.schulte@"
               aria-invalid="true"
               aria-describedby={`${id}-email-error`}
               className={`${inputClasses}`}
               style={{ borderColor: errorColour }}
            />
            <p
               id={`${id}-email-error`}
               className="mt-1.5 flex items-center gap-1.5 text-sm font-medium"
               style={{ color: errorColour }}
            >
               <AlertCircle className="size-4 shrink-0" aria-hidden="true" />
               Enter a complete email address.
            </p>
         </div>

         <div className="flex items-start gap-3">
            <input
               id={`${id}-rules`}
               type="checkbox"
               defaultChecked
               className={`${focusRing} mt-0.5 size-5 shrink-0 accent-(--sg-dark)`}
            />
            <label htmlFor={`${id}-rules`} className="text-sm leading-snug font-normal">
               I can swim and accept the park rules.
            </label>
         </div>

         <SgButton type="submit" variant="secondary" size="sm">
            Save details
         </SgButton>
         </form>
      </SgCard>
   );
}

const icons = [
   { Icon: Waves, name: "Waves" },
   { Icon: Sun, name: "Sun" },
   { Icon: Clock, name: "Clock" },
   { Icon: CalendarDays, name: "Calendar" },
   { Icon: MapPin, name: "Map pin" },
   { Icon: Ticket, name: "Ticket" },
   { Icon: Users, name: "Users" },
];

export function ChipsSample() {
   const [active, setActive] = useState<string[]>(["Beginner"]);
   const toggle = (chip: string) =>
      setActive((prev) => (prev.includes(chip) ? prev.filter((c) => c !== chip) : [...prev, chip]));

   return (
      <div className="space-y-6">
         <div role="group" aria-label="Filter sessions" className="flex flex-wrap gap-2">
            {chips.map((chip) => {
               const on = active.includes(chip);
               return (
                  <button
                     key={chip}
                     type="button"
                     aria-pressed={on}
                     onClick={() => toggle(chip)}
                     className={`${focusRing} sg-chip h-9 px-4`}
                  >
                     {chip}
                  </button>
               );
            })}
         </div>

         <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status="free" />
            <StatusBadge status="few" />
            <StatusBadge status="full" />
            <span className="sg-badge border-(--sg-dark) bg-(--sg-dark) text-(--sg-on-dark)">
               New
            </span>
            <span className="sg-badge border-(--sg-dark)">
               Ages 8+
            </span>
         </div>

         <div className="space-y-2">
            <ul className="flex flex-wrap gap-2" aria-label="Icons on light">
               {icons.map(({ Icon, name }) => (
                  <li
                     key={name}
                     title={name}
                     className="sg-tile grid size-11 place-items-center bg-(--sg-sunken)"
                  >
                     <Icon className="size-5" aria-label={name} />
                  </li>
               ))}
            </ul>
            <ul className="flex flex-wrap gap-2" aria-label="Icons on dark">
               {icons.map(({ Icon, name }) => (
                  <li
                     key={name}
                     title={name}
                     className="sg-tile grid size-11 place-items-center bg-(--sg-dark) text-(--sg-on-dark)"
                  >
                     <Icon className="size-5" aria-label={name} />
                  </li>
               ))}
            </ul>
         </div>
      </div>
   );
}

const displayScale = [
   { label: "Display XL · 48", className: "text-5xl", text: "Ride more" },
   { label: "Display L · 36", className: "text-4xl", text: "Summer at the lake" },
   { label: "Display M · 28", className: "text-[1.75rem]", text: "Book your session" },
   { label: "Display S · 22", className: "text-[1.375rem]", text: "Prices and passes" },
];

const bodyScale = [
   { label: "Body L · 18", className: "text-lg", text: "Two cables and a beginner area on the lake." },
   { label: "Body M · 16", className: "text-base", text: "Boards, wetsuits and helmets are ready at the lift." },
   { label: "Body S · 14", className: "text-sm", text: "Free cancellation up to 24 hours before." },
   { label: "Caption · 12", className: "text-xs", text: "Prices include VAT." },
];

export function TypeScaleSample({ style }: { style: PaletteStyle }) {
   return (
      <div className="space-y-8">
         <div className="space-y-4">
            {displayScale.map((item) => (
               <div key={item.label}>
                  <p className="text-xs text-(--sg-muted)">
                     {item.label} · {style.displayFont}, {style.displayDetail}
                  </p>
                  <p className={`sg-display break-words ${item.className}`}>{item.text}</p>
               </div>
            ))}
         </div>
         <div className="space-y-3">
            {bodyScale.map((item) => (
               <div key={item.label}>
                  <p className="text-xs text-(--sg-muted)">
                     {item.label} · {style.bodyFont}
                  </p>
                  <p className={item.className}>{item.text}</p>
               </div>
            ))}
         </div>
         <div className="grid grid-cols-2 gap-x-6 gap-y-1 text-base @md:grid-cols-3">
            <p className="text-xs text-(--sg-muted)">Proportional</p>
            <p className="text-xs text-(--sg-muted)">Tabular (use this)</p>
            <p className="hidden text-xs text-(--sg-muted) @md:block">Times, tabular</p>
            {typeSamples.prices.map((price, index) => (
               <div key={price} className="contents">
                  <p className="text-right font-semibold proportional-nums">{price}</p>
                  <p className="text-right font-semibold tabular-nums">{price}</p>
                  <p className="hidden font-semibold tabular-nums @md:block">
                     {typeSamples.times[index]}
                  </p>
               </div>
            ))}
         </div>
      </div>
   );
}
