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
   "border-card bg-status-free-fg text-on-dark",
   "border-card bg-foreground text-background",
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
             classes: "bg-status-full-bg text-status-full-fg",
          }
        : bookedRatio >= 0.6
          ? {
               label: t("booking.topSummary.almostFull"),
               classes: "bg-status-few-bg text-status-few-fg",
            }
          : {
               label: t("booking.topSummary.available"),
               classes: "bg-status-free-bg text-status-free-fg",
            };

   return (
      <Card className="overflow-hidden p-0">
         <div className="grid grid-cols-1 sm:grid-cols-[200px_1fr]">
            <SessionImagePlaceholder />
            <div className="p-6 sm:p-7">
               {(typeLabel || durationLabel || availability) && (
                  <div className="flex flex-wrap items-center gap-1.5 mb-3">
                     {typeLabel && (
                        <span className="text-xs font-bold uppercase tracking-widest text-foreground bg-secondary border border-line px-2.5 py-1">
                           {typeLabel}
                        </span>
                     )}
                     {durationLabel && (
                        <span className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-widest text-muted-foreground bg-muted px-2.5 py-1">
                           <Clock className="w-3 h-3" /> {durationLabel}
                        </span>
                     )}
                     {availability && (
                        <span
                           className={`inline-flex items-center gap-1 text-xs font-bold uppercase tracking-widest px-2.5 py-1 ${availability.classes}`}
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
