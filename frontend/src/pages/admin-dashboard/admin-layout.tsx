import {
   ArrowLeft,
   CalendarDays,
   Image,
   LayoutDashboard,
   PartyPopper,
   Tag,
   Users,
} from "lucide-react";
import { Suspense } from "react";
import { Link, NavLink, Outlet } from "react-router-dom";
import { Logo, Skeleton } from "../../components/ui";

const NAV_ITEMS = [
   { to: "/admin", label: "Overview", icon: LayoutDashboard, end: true },
   { to: "/admin/media", label: "Media Library", icon: Image, end: false },
   { to: "/admin/calendar", label: "Calendar", icon: CalendarDays, end: false },
   { to: "/admin/prices", label: "Prices", icon: Tag, end: false },
   { to: "/admin/events", label: "Events", icon: PartyPopper, end: false },
   { to: "/admin/users", label: "Users", icon: Users, end: false },
];

export default function AdminLayout() {
   return (
      <div className="back-office flex min-h-screen bg-slate-50 text-slate-900">
         <aside className="flex w-64 shrink-0 flex-col bg-primary text-white on-dark">
            <div className="border-b border-white/10 px-6 py-6">
               <Logo
                  iconClassName="size-6"
                  textClassName="text-xl text-white"
               />
               <p className="mt-1 text-xs font-semibold uppercase tracking-wide text-white/60">
                  Admin Panel
               </p>
            </div>

            <nav className="flex flex-1 flex-col gap-1 px-3 py-4">
               {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
                  <NavLink
                     key={to}
                     to={to}
                     end={end}
                     className={({ isActive }) =>
                        `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold transition-colors ${
                           isActive
                              ? "bg-white text-primary"
                              : "text-white/70 hover:bg-white/10 hover:text-white"
                        }`
                     }
                  >
                     <Icon className="h-4 w-4" />
                     {label}
                  </NavLink>
               ))}
            </nav>

            <div className="border-t border-white/10 px-3 py-4">
               <Link
                  to="/"
                  className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-semibold text-white/70 transition-colors hover:bg-white/10 hover:text-white"
               >
                  <ArrowLeft className="h-4 w-4" />
                  Back to site
               </Link>
            </div>
         </aside>

         <div className="min-w-0 flex-1">
            <Suspense
               fallback={<Skeleton aria-busy="true" className="m-6 h-64" />}
            >
               <Outlet />
            </Suspense>
         </div>
      </div>
   );
}
