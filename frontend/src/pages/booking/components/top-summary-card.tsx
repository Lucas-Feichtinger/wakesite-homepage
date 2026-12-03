import { Clock, Users } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Card } from "../../../components/ui";
import { DescriptionBlock } from "./description-block";
import { SessionImagePlaceholder } from "./session-image-placeholder";
import type { Employee } from "../models/session-calendar-entry";

type Props = {
   description?: string;
   typeLabel?: string;
   durationLabel?: string;
   spotsLeft?: number;
   capacity?: number;
   employees?: Employee[];
};

const AVATAR_COLORS = [
   "border-card bg-primary text-primary-foreground",
   "border-line bg-accent text-accent-foreground",
   "border-card bg-emerald-600 text-white",
   "border-card bg-violet-600 text-white",
];

function initials(employee: Employee) {
   return `${employee.firstName[0] ?? ""}${employee.lastName[0] ?? ""}`.toUpperCase();
}

export function TopSummaryCard({
   description,
   typeLabel,
   durationLabel,
   spotsLeft,
   capacity,
   employees,
}: Props) {
   const { t } = useTranslation();
   const showAvailability = spotsLeft !== undefined && capacity !== undefined;
   const bookedRatio = showAvailability ? 1 - spotsLeft! / capacity! : 0;
   const availability = !showAvailability
      ? null
      : spotsLeft! <= 0
        ? {
             label: t("booking.topSummary.soldOut"),
             classes: "bg-red-100 text-red-700",
          }
        : bookedRatio >= 0.6
          ? {
               label: t("booking.topSummary.almostFull"),
               classes: "bg-orange-100 text-orange-700",
            }
          : {
               label: t("booking.topSummary.available"),
               classes: "bg-green-100 text-green-700",
            };

   return (
      <Card className="overflow-hidden p-0 card-shadow">
         <div className="grid grid-cols-1 sm:grid-cols-[200px_1fr]">
            <SessionImagePlaceholder />
            <div className="p-6 sm:p-7">
               {(typeLabel || durationLabel || availability) && (
                  <div className="flex flex-wrap items-center gap-1.5 mb-3">
                     {typeLabel && (
                        <span className="text-xs font-bold uppercase tracking-widest text-primary bg-secondary px-2.5 py-1 rounded-full">
                           {typeLabel}
                        </span>
                     )}
                     {durationLabel && (
                        <span className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-widest text-muted-foreground bg-muted px-2.5 py-1 rounded-full">
                           <Clock className="w-3 h-3" /> {durationLabel}
                        </span>
                     )}
                     {availability && (
                        <span
                           className={`inline-flex items-center gap-1 text-xs font-bold uppercase tracking-widest px-2.5 py-1 rounded-full ${availability.classes}`}
                        >
                           <Users className="w-3 h-3" /> {availability.label} ·{" "}
                           {spotsLeft}/{capacity}
                        </span>
                     )}
                  </div>
               )}

               <DescriptionBlock description={description} />

               {employees && employees.length > 0 && (
                  <div className="flex items-center gap-2 mt-4 pt-4 border-t border-border">
                     <div className="flex -space-x-2 shrink-0">
                        {employees.slice(0, 4).map((employee, i) => (
                           <span
                              key={employee.id}
                              title={`${employee.firstName} ${employee.lastName}`}
                              className={`w-7 h-7 rounded-full border-2 flex items-center justify-center text-xs font-bold ${AVATAR_COLORS[i % AVATAR_COLORS.length]}`}
                           >
                              {initials(employee)}
                           </span>
                        ))}
                     </div>
                     <p className="text-xs text-muted-foreground">
                        {t("booking.topSummary.hostedBy")}{" "}
                        <span className="font-semibold text-foreground">
                           {employees.map((e) => e.firstName).join(", ")}
                        </span>
                     </p>
                  </div>
               )}
            </div>
         </div>
      </Card>
   );
}
