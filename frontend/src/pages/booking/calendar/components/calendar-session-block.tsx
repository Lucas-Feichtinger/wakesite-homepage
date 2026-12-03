import { useState } from "react";
import { Ban, History, Lock } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Badge, type BadgeStatus } from "../../../../components/ui";
import { cn } from "../../../../utils/cn";
import type { SessionCalendarEntry } from "../../models/session-calendar-entry";
import { sessionTypeToFilter } from "../use-calendar-data";
import { dateLocale as getDateLocale } from "../../../../utils/util-functions";

type SessionStatus =
   | "available"
   | "partial"
   | "full"
   | "private"
   | "past"
   | "cancelled";

const STATUS_STYLES: Record<
   SessionStatus,
   { block: string; badge: BadgeStatus; framedBg: string; labelKey: string }
> = {
   available: {
      block: "bg-status-free-bg border-l-status-free-dot",
      badge: "free",
      framedBg: "@[7rem]:bg-status-free-bg",
      labelKey: "booking.calendar.statusAvailable",
   },
   partial: {
      block: "bg-status-few-bg border-l-status-few-dot",
      badge: "few",
      framedBg: "@[7rem]:bg-status-few-bg",
      labelKey: "booking.calendar.statusPartial",
   },
   full: {
      block: "bg-status-full-bg border-l-status-full-dot",
      badge: "full",
      framedBg: "@[7rem]:bg-status-full-bg",
      labelKey: "booking.calendar.statusFull",
   },
   private: {
      block: "bg-status-full-bg border-l-status-full-dot opacity-60",
      badge: "full",
      framedBg: "@[7rem]:bg-status-full-bg",
      labelKey: "booking.calendar.statusPrivate",
   },
   past: {
      block: "bg-muted border-l-border opacity-60",
      badge: "full",
      framedBg: "",
      labelKey: "booking.calendar.statusPast",
   },
   cancelled: {
      block: "bg-muted border-l-border opacity-60",
      badge: "cancelled",
      framedBg: "",
      labelKey: "booking.calendar.statusCancelled",
   },
};

function getStatus(
   sessionStatus: SessionCalendarEntry["status"],
   bookedCount: number,
   capacity: number,
   isPublic: boolean,
   isPast: boolean,
): SessionStatus {
   if (sessionStatus === "CANCELLED") return "cancelled";
   if (!isPublic) return "private";
   if (sessionStatus === "COMPLETED" || isPast) return "past";
   if (sessionStatus === "FULL" || bookedCount >= capacity) return "full";
   if (bookedCount / capacity >= 0.6) return "partial";
   return "available";
}

type Props = {
   session: SessionCalendarEntry;
   /** Number of calendar rows the block spans; short blocks hide secondary details. */
   rowSpan?: number;
};

export function CalendarSessionBlock({ session, rowSpan = 2 }: Props) {
   const navigate = useNavigate();
   const { t, i18n } = useTranslation();
   const dateLocale = getDateLocale(i18n.language);
   const [now] = useState(() => Date.now());
   const start = new Date(session.startTime);
   const end = new Date(session.endTime);
   const isPast = end.getTime() <= now;
   const status = getStatus(
      session.status,
      session.bookedCount,
      session.capacity,
      session.isPublic,
      isPast,
   );
   const styles = STATUS_STYLES[status];
   const showLabelOnly =
      status === "private" || status === "past" || status === "cancelled";
   const isBookable = !showLabelOnly && status !== "full";
   const isCompact = rowSpan < 2;

   // 24-hour clock in every language so times stay short.
   const timeFormat: Intl.DateTimeFormatOptions = {
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
   };
   const startLabel = start.toLocaleTimeString(dateLocale, timeFormat);
   const timeLabel = `${startLabel} – ${end.toLocaleTimeString(dateLocale, timeFormat)}`;
   const statusLabel = t(styles.labelKey);
   const typeLabel = t(
      sessionTypeToFilter[session.sessionType] ?? session.sessionType,
   );

   return (
      <button
         type="button"
         disabled={!isBookable}
         data-status={status}
         onClick={() => navigate(`/book/${session.id}`)}
         aria-label={t("booking.calendar.sessionAria", {
            title: session.title,
            time: timeLabel,
            status: statusLabel,
            booked: session.bookedCount,
            capacity: session.capacity,
         })}
         className={cn(
            "@container flex h-full w-full min-w-0 flex-col items-start gap-0.5 overflow-hidden rounded-none border border-l-4 border-border px-1.5 py-1 text-left text-foreground focus-ring",
            styles.block,
            isBookable
               ? "cursor-pointer hover:shadow-hard-sm motion-safe:transition-shadow"
               : "cursor-not-allowed",
         )}
      >
         {!isCompact && (
            <span className="hidden max-w-full shrink-0 truncate font-display text-xs font-bold uppercase tracking-wide text-muted-foreground @[5rem]:block">
               {typeLabel}
            </span>
         )}
         {/* shrink-0: truncate sets overflow:hidden, which lets a flex item shrink to 0 height
          inside the overflow-hidden column and made the title vanish in 1-hour blocks. */}
         <span
            title={session.title}
            className={cn(
               "block max-w-full shrink-0 truncate text-xs font-bold leading-tight",
               status === "cancelled" && "line-through",
               !isCompact &&
                  "@[6rem]:line-clamp-2 @[6rem]:hyphens-auto @[6rem]:whitespace-normal @[6rem]:break-normal",
            )}
         >
            {session.title}
         </span>
         <span
            className={cn(
               "flex max-w-full min-w-0 shrink-0 items-center gap-x-1.5 gap-y-0.5",
               !isCompact && "flex-wrap",
            )}
         >
            <span
               className={cn(
                  "whitespace-nowrap font-sans text-xs tabular-nums text-muted-foreground",
                  isCompact && "hidden @[5rem]:inline",
               )}
            >
               <span className="@[5.5rem]:hidden">{startLabel}</span>
               <span className="hidden @[5.5rem]:inline">{timeLabel}</span>
            </span>
            {showLabelOnly ? (
               <span className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap text-xs font-bold text-muted-foreground">
                  {status === "private" ? (
                     <Lock className="size-3.5 shrink-0" aria-hidden="true" />
                  ) : status === "cancelled" ? (
                     <Ban className="size-3.5 shrink-0" aria-hidden="true" />
                  ) : (
                     <History
                        className="size-3.5 shrink-0"
                        aria-hidden="true"
                     />
                  )}
                  <span className="hidden @[8rem]:inline">{statusLabel}</span>
               </span>
            ) : (
               <Badge
                  variant="status"
                  status={styles.badge}
                  className={cn(
                     // Unframed dot + count below 7rem; framed badge with the label above.
                     "shrink-0 gap-1 whitespace-nowrap border-0 bg-transparent p-0 text-[11px] tracking-normal tabular-nums",
                     "@[7rem]:border-(length:--frame) @[7rem]:px-1 @[7rem]:py-0.5 @[7rem]:text-xs",
                     styles.framedBg,
                  )}
               >
                  <span>
                     {session.bookedCount}/{session.capacity}
                  </span>
                  <span className="hidden @[7rem]:inline">{statusLabel}</span>
               </Badge>
            )}
         </span>
         {!isCompact && session.priceAdult && (
            <span className="hidden whitespace-nowrap font-display text-sm font-bold tabular-nums @[5rem]:block">
               {session.priceAdult}
            </span>
         )}
      </button>
   );
}
