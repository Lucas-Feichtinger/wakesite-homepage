import { Waves } from "lucide-react";

export function SessionImagePlaceholder() {
   return (
      <div className="relative h-40 sm:h-full min-h-40 bg-gradient-to-br from-primary via-[#0d5a9e] to-accent overflow-hidden flex items-center justify-center">
         <div
            className="absolute inset-0 opacity-15"
            style={{
               backgroundImage:
                  "repeating-linear-gradient(115deg, transparent, transparent 16px, white 16px, white 18px)",
            }}
         />
         <Waves
            className="w-14 h-14 sm:w-16 sm:h-16 text-white/90 relative"
            strokeWidth={1.5}
         />
      </div>
   );
}
