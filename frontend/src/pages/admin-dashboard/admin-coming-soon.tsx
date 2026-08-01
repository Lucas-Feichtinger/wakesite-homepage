import type { LucideIcon } from "lucide-react";

type AdminComingSoonProps = {
   title: string;
   description: string;
   icon: LucideIcon;
};

export default function AdminComingSoon({
   title,
   description,
   icon: Icon,
}: AdminComingSoonProps) {
   return (
      <div className="min-h-screen bg-slate-50 text-slate-900">
         <div className="border-b border-slate-200 bg-white">
            <div className="px-8 py-6">
               <h1 className="text-xl font-semibold tracking-tight">{title}</h1>
               <p className="text-sm text-slate-500">{description}</p>
            </div>
         </div>

         <div className="px-8 py-16">
            <div className="mx-auto flex max-w-md flex-col items-center rounded-xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
               <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                  <Icon className="h-6 w-6 text-primary" />
               </div>
               <h2 className="mb-1 text-sm font-semibold text-slate-900">
                  Coming soon
               </h2>
               <p className="text-sm text-slate-500">
                  This section is still under construction.
               </p>
            </div>
         </div>
      </div>
   );
}
