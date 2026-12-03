import { Waves } from "lucide-react";

export function SessionImagePlaceholder() {
   return (
      <div className="relative h-40 sm:h-full min-h-40 bg-primary border-b-2 sm:border-b-0 sm:border-r-2 border-line overflow-hidden flex items-center justify-center">
         <div
            className="absolute inset-0 opacity-15"
            style={{
               backgroundImage:
                  "repeating-linear-gradient(115deg, transparent, transparent 16px, var(--on-dark) 16px, var(--on-dark) 18px)",
            }}
         />
         <Waves
            className="w-14 h-14 sm:w-16 sm:h-16 text-accent relative"
            strokeWidth={1.5}
         />
      </div>
   );
}
