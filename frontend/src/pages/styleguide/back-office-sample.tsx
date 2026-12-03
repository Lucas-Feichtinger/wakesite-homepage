import { useState } from "react";
import {
   CalendarRange,
   Check,
   CircleDollarSign,
   LayoutDashboard,
   ListChecks,
   Package,
   Settings,
   UserCheck,
} from "lucide-react";
import { backOfficeStyle, statusColours, type StatusColour } from "./palettes";
import {
   activeAdminMenuIndex,
   adminMenu,
   bookings,
   stats,
   staffRider,
   type BookingStatus,
} from "./sample-data";

// Neutral back-office look (design doc 3.1): cool grey surfaces, dark grey text,
// violet accent, body font only, compact spacing. Reads the --bo-* custom properties.

const boFocus =
   "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--bo-accent)";

const menuIcons = [LayoutDashboard, CalendarRange, ListChecks, Settings];

const bookingBadge: Record<BookingStatus, StatusColour> = {
   confirmed: { ...statusColours.free, label: "Confirmed" },
   pending: { ...statusColours.few, label: "Pending" },
   cancelled: { ...statusColours.full, label: "Cancelled" },
};

const primaryButton = `${boFocus} inline-flex h-9 items-center gap-2 rounded-lg bg-(--bo-accent) px-3.5 text-sm font-semibold text-(--bo-on-accent) hover:brightness-110`;
const secondaryButton = `${boFocus} inline-flex h-9 items-center gap-2 rounded-lg border border-(--bo-border) bg-(--bo-surface) px-3.5 text-sm font-semibold hover:bg-(--bo-sunken)`;

function AdminSample() {
   return (
      <div className="flex min-w-0 flex-col overflow-hidden rounded-xl border border-(--bo-border) bg-(--bo-surface) md:flex-row">
         <nav
            aria-label="Admin sample menu"
            className="border-b border-(--bo-border) bg-(--bo-bg) p-3 md:w-52 md:shrink-0 md:border-r md:border-b-0"
         >
            <p className="px-2 pb-3 text-sm font-bold">Wakepark Admin</p>
            <ul className="flex gap-1 overflow-x-auto md:flex-col">
               {adminMenu.map((item, index) => {
                  const Icon = menuIcons[index];
                  const active = index === activeAdminMenuIndex;
                  return (
                     <li key={item}>
                        <button
                           type="button"
                           aria-current={active ? "page" : undefined}
                           className={`${boFocus} flex w-full items-center gap-2.5 rounded-md px-2.5 py-1.5 text-sm whitespace-nowrap ${
                              active
                                 ? "bg-(--bo-accent-soft) font-semibold text-(--bo-accent)"
                                 : "text-(--bo-muted) hover:bg-(--bo-sunken) hover:text-(--bo-text)"
                           }`}
                        >
                           <Icon className="size-4" aria-hidden="true" />
                           {item}
                        </button>
                     </li>
                  );
               })}
            </ul>
         </nav>

         <div className="min-w-0 flex-1 space-y-4 p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
               <div>
                  <h3 className="text-base font-semibold">Today</h3>
                  <p className="text-xs text-(--bo-muted)">Wednesday, 11 November</p>
               </div>
               <div className="flex gap-2">
                  <button type="button" className={secondaryButton}>
                     Export
                  </button>
                  <button type="button" className={primaryButton}>
                     New booking
                  </button>
               </div>
            </div>

            <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4">
               {stats.map((stat) => (
                  <li key={stat.label} className="rounded-lg border border-(--bo-border) p-3">
                     <p className="text-xs text-(--bo-muted)">{stat.label}</p>
                     <p className="mt-1 text-xl font-semibold tabular-nums">{stat.value}</p>
                     <p className="text-xs text-(--bo-muted) tabular-nums">{stat.hint}</p>
                  </li>
               ))}
            </ul>

            <div className="overflow-x-auto rounded-lg border border-(--bo-border)">
               <table className="w-full min-w-[36rem] text-left text-sm">
                  <caption className="sr-only">Latest bookings</caption>
                  <thead className="bg-(--bo-bg) text-xs text-(--bo-muted)">
                     <tr>
                        <th scope="col" className="px-3 py-2 font-semibold">Ref</th>
                        <th scope="col" className="px-3 py-2 font-semibold">Rider</th>
                        <th scope="col" className="px-3 py-2 font-semibold">Session</th>
                        <th scope="col" className="px-3 py-2 text-right font-semibold">Riders</th>
                        <th scope="col" className="px-3 py-2 font-semibold">Status</th>
                        <th scope="col" className="px-3 py-2 font-semibold">Payment</th>
                        <th scope="col" className="px-3 py-2 text-right font-semibold">Amount</th>
                     </tr>
                  </thead>
                  <tbody className="divide-y divide-(--bo-border)">
                     {bookings.map((booking) => {
                        const badge = bookingBadge[booking.status];
                        return (
                           <tr key={booking.ref} className="hover:bg-(--bo-bg)">
                              <td className="px-3 py-2 whitespace-nowrap text-(--bo-muted) tabular-nums">{booking.ref}</td>
                              <td className="px-3 py-2 font-medium whitespace-nowrap">{booking.rider}</td>
                              <td className="px-3 py-2 whitespace-nowrap tabular-nums">{booking.session}</td>
                              <td className="px-3 py-2 text-right tabular-nums">{booking.riders}</td>
                              <td className="px-3 py-2">
                                 <span
                                    className="inline-flex rounded-md px-2 py-0.5 text-xs font-semibold"
                                    style={{ backgroundColor: badge.bg, color: badge.fg }}
                                 >
                                    {badge.label}
                                 </span>
                              </td>
                              <td className="px-3 py-2">
                                 {booking.paid ? (
                                    <span className="inline-flex items-center gap-1 text-xs font-semibold">
                                       <Check className="size-3.5" aria-hidden="true" />
                                       Paid
                                    </span>
                                 ) : (
                                    <span className="inline-flex items-center gap-1 text-xs text-(--bo-muted)">
                                       <span
                                          className="size-2.5 rounded-full border-[1.5px] border-current"
                                          aria-hidden="true"
                                       />
                                       Unpaid
                                    </span>
                                 )}
                              </td>
                              <td className="px-3 py-2 text-right font-medium whitespace-nowrap tabular-nums">
                                 {booking.amount}
                              </td>
                           </tr>
                        );
                     })}
                  </tbody>
               </table>
            </div>
         </div>
      </div>
   );
}

function StaffSample() {
   const [checkedIn, setCheckedIn] = useState(false);
   const [gearOut, setGearOut] = useState(false);
   const bigButton = `${boFocus} flex h-14 items-center justify-center gap-2 rounded-xl text-base font-semibold transition motion-reduce:transition-none`;

   return (
      <div className="mx-auto w-full max-w-[360px] overflow-hidden rounded-[2rem] border-4 border-(--bo-text) bg-(--bo-bg)">
         <div className="bg-(--bo-surface) px-4 pt-4 pb-3">
            <p className="text-xs text-(--bo-muted)">Staff · {staffRider.cable}</p>
            <h3 className="text-base font-semibold tabular-nums">{staffRider.session}</h3>
         </div>
         <div className="p-3">
            <div className="rounded-xl border border-(--bo-border) bg-(--bo-surface) p-3">
               <div className="flex items-center gap-3">
                  <span
                     className="grid size-11 shrink-0 place-items-center rounded-full bg-(--bo-accent-soft) text-sm font-bold text-(--bo-accent)"
                     aria-hidden="true"
                  >
                     {staffRider.initials}
                  </span>
                  <div className="min-w-0 flex-1">
                     <p className="truncate font-semibold">{staffRider.name}</p>
                     <p className="truncate text-xs text-(--bo-muted)">{staffRider.gear}</p>
                  </div>
                  <span
                     className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-semibold"
                     style={{ backgroundColor: statusColours.few.bg, color: statusColours.few.fg }}
                  >
                     <CircleDollarSign className="size-3.5" aria-hidden="true" />
                     Unpaid
                  </span>
               </div>
               <div className="mt-3 grid grid-cols-2 gap-2">
                  <button
                     type="button"
                     aria-pressed={checkedIn}
                     onClick={() => setCheckedIn((v) => !v)}
                     className={`${bigButton} ${
                        checkedIn
                           ? "border-2 border-(--bo-accent) bg-(--bo-accent-soft) text-(--bo-accent)"
                           : "bg-(--bo-accent) text-(--bo-on-accent)"
                     }`}
                  >
                     <UserCheck className="size-5" aria-hidden="true" />
                     {checkedIn ? "Checked in" : "Check in"}
                  </button>
                  <button
                     type="button"
                     aria-pressed={gearOut}
                     onClick={() => setGearOut((v) => !v)}
                     className={`${bigButton} border-2 ${
                        gearOut
                           ? "border-(--bo-accent) bg-(--bo-accent-soft) text-(--bo-accent)"
                           : "border-(--bo-border) bg-(--bo-surface)"
                     }`}
                  >
                     <Package className="size-5" aria-hidden="true" />
                     {gearOut ? "Gear is out" : "Gear out"}
                  </button>
               </div>
            </div>
         </div>
      </div>
   );
}

export function BackOfficeSample() {
   return (
      <section
         aria-labelledby="back-office-title"
         className="rounded-[2rem] bg-(--bo-bg) p-4 text-(--bo-text) shadow-sm sm:p-6"
         style={backOfficeStyle()}
      >
         <p className="text-xs font-semibold tracking-[0.18em] text-(--bo-muted) uppercase">
            Back office · admin and staff
         </p>
         <h2 id="back-office-title" className="mt-1 text-2xl font-semibold">
            Neutral, compact, violet accent
         </h2>
         <p className="mt-1 text-sm text-(--bo-muted)">
            Same look as the public-site palette above. Body font only, tables first.
         </p>
         <div className="mt-6 grid grid-cols-1 gap-6 2xl:grid-cols-[minmax(0,1fr)_360px]">
            <AdminSample />
            <div>
               <p className="mb-2 text-xs text-(--bo-muted)">Staff, phone width</p>
               <StaffSample />
            </div>
         </div>
      </section>
   );
}
