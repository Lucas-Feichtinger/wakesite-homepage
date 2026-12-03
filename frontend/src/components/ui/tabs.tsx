import { useId, useRef, useState } from "react";
import type { KeyboardEvent, ReactNode } from "react";
import { cn } from "../../utils/cn";

/** One tab and its panel. */
export interface TabItem {
   /** Unique id within the tabs. */
   id: string;
   /** Tab button content. */
   label: ReactNode;
   /** Panel content. */
   content: ReactNode;
   disabled?: boolean;
}

/** Props for {@link Tabs}. */
export interface TabsProps {
   tabs: TabItem[];
   /** Controlled active tab id. */
   value?: string;
   /** Initial tab id when uncontrolled. Defaults to the first enabled tab. */
   defaultValue?: string;
   /** Called when the active tab changes. */
   onValueChange?: (id: string) => void;
   /** Accessible name of the tablist. */
   "aria-label"?: string;
   className?: string;
}

/**
 * Tabs with `role=tablist/tab/tabpanel` and roving tabindex.
 * ArrowLeft/ArrowRight (wrapping), Home and End move and activate the tab.
 * Works controlled (`value`) or uncontrolled (`defaultValue`).
 */
export function Tabs({
   tabs,
   value,
   defaultValue,
   onValueChange,
   className,
   "aria-label": ariaLabel,
}: TabsProps) {
   const baseId = useId();
   const [inner, setInner] = useState(defaultValue);
   const refs = useRef<Record<string, HTMLButtonElement | null>>({});
   // A value that points to a missing or disabled tab falls back to the first enabled tab.
   const requested = value ?? inner;
   const active =
      tabs.find((t) => t.id === requested && !t.disabled)?.id ?? tabs.find((t) => !t.disabled)?.id ?? "";

   const select = (id: string, focus = false) => {
      if (value === undefined) setInner(id);
      onValueChange?.(id);
      if (focus) refs.current[id]?.focus();
   };

   const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
      const enabled = tabs.filter((t) => !t.disabled);
      if (enabled.length === 0) return;
      const index = enabled.findIndex((t) => t.id === active);
      let next: number;
      switch (event.key) {
         case "ArrowRight":
            next = (index + 1) % enabled.length;
            break;
         case "ArrowLeft":
            next = (index - 1 + enabled.length) % enabled.length;
            break;
         case "Home":
            next = 0;
            break;
         case "End":
            next = enabled.length - 1;
            break;
         default:
            return;
      }
      event.preventDefault();
      select(enabled[next].id, true);
   };

   return (
      <div className={className}>
         <div
            role="tablist"
            aria-label={ariaLabel}
            onKeyDown={onKeyDown}
            className="flex overflow-x-auto border-b-(length:--frame) border-line"
         >
            {tabs.map((tab) => {
               const selected = tab.id === active;
               return (
                  <button
                     key={tab.id}
                     ref={(el) => {
                        refs.current[tab.id] = el;
                     }}
                     type="button"
                     role="tab"
                     id={`${baseId}-tab-${tab.id}`}
                     aria-selected={selected}
                     aria-controls={`${baseId}-panel-${tab.id}`}
                     tabIndex={selected ? 0 : -1}
                     disabled={tab.disabled}
                     onClick={() => select(tab.id)}
                     className={cn(
                        "min-h-11 shrink-0 cursor-pointer border-(length:--frame) border-b-0 px-4 py-2",
                        "font-display text-base font-bold tracking-wide [text-transform:var(--ui-transform)]",
                        "focus-ring-inset",
                        "disabled:cursor-not-allowed disabled:opacity-50",
                        selected
                           ? "border-line bg-accent text-accent-foreground"
                           : "border-transparent bg-transparent text-muted-foreground hover:bg-muted hover:text-foreground",
                     )}
                  >
                     {tab.label}
                  </button>
               );
            })}
         </div>
         {tabs.map((tab) => (
            <div
               key={tab.id}
               role="tabpanel"
               id={`${baseId}-panel-${tab.id}`}
               aria-labelledby={`${baseId}-tab-${tab.id}`}
               hidden={tab.id !== active}
               tabIndex={0}
               className="focus-ring pt-4"
            >
               {tab.id === active ? tab.content : null}
            </div>
         ))}
      </div>
   );
}
