import { CalendarDays, Image, PartyPopper, Tag, Users } from "lucide-react";
import { Link } from "react-router-dom";

const SECTIONS = [
   {
      to: "/admin/media",
      label: "Media Library",
      description: "Upload, organize and edit site imagery by category.",
      icon: Image,
   },
   {
      to: "/admin/calendar",
      label: "Calendar",
      description: "Manage bookable timeslots.",
      icon: CalendarDays,
   },
   {
      to: "/admin/prices",
      label: "Prices",
      description: "Manage session pricing and packages.",
      icon: Tag,
   },
   {
      to: "/admin/events",
      label: "Events",
      description: "Manage upcoming events and their photos.",
      icon: PartyPopper,
   },
   {
      to: "/admin/users",
      label: "Users",
      description: "Search users, change roles, enable or disable accounts.",
      icon: Users,
   },
];

export default function AdminOverviewPage() {
   return (
      <div className="min-h-screen bg-slate-50 text-slate-900">
         <div className="border-b border-slate-200 bg-white">
            <div className="px-8 py-6">
               <h1 className="text-xl font-semibold tracking-tight">Overview</h1>
               <p className="text-sm text-slate-500">
                  Manage the content and settings behind the public site.
               </p>
            </div>
         </div>

         <div className="grid grid-cols-1 gap-4 px-8 py-8 sm:grid-cols-2 xl:grid-cols-3">
            {SECTIONS.map(({ to, label, description, icon: Icon }) => (
               <Link
                  key={to}
                  to={to}
                  className="group rounded-xl border border-slate-200 bg-white p-5 transition-colors hover:border-primary/40"
               >
                  <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                     <Icon className="h-5 w-5 text-primary" />
                  </div>
                  <h2 className="mb-1 text-sm font-semibold text-slate-900 group-hover:text-primary">
                     {label}
                  </h2>
                  <p className="text-sm text-slate-500">{description}</p>
               </Link>
            ))}
         </div>
      </div>
   );
}
