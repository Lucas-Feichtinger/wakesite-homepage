import { useState } from "react";
import type { FormEvent } from "react";
import { Check, Wind } from "lucide-react";
import { Button } from "../../../components/ui";

export default function NewsletterCta() {
   const [email, setEmail] = useState("");
   const [subscribed, setSubscribed] = useState(false);

   function handleSubscribe(e: FormEvent) {
      e.preventDefault();
      if (email) setSubscribed(true);
   }

   return (
      <section className="relative py-28 px-5 overflow-hidden bg-primary">
         <img
            src="https://images.unsplash.com/photo-1746860104840-e3813ae6dc7f?w=1600&h=600&fit=crop&auto=format"
            alt="Golden sunset rippling across a lake"
            className="absolute inset-0 w-full h-full object-cover opacity-30"
         />
         <div className="absolute inset-0 bg-linear-to-br from-primary/80 to-sky-950/90" />

         <div className="relative z-10 max-w-2xl mx-auto text-center">
            <Wind className="w-10 h-10 text-orange-400 mx-auto mb-5" />
            <h2
               className="font-display text-white mb-4"
               style={{
                  fontSize: "clamp(2.5rem, 6vw, 4.5rem)",
                  fontWeight: 900,
                  lineHeight: 1.05,
               }}
            >
               CATCH THE LATEST
               <br />
               TIPS & SESSION DROPS
            </h2>
            <p className="text-sky-200 text-base mb-10 max-w-md mx-auto">
               Join 3,200+ riders and families. Get trick tutorials, seasonal
               deals, and weekend session alerts straight to your inbox.
            </p>

            {subscribed ? (
               <div className="flex items-center justify-center gap-3 bg-white/15 border border-white/30 rounded-full px-8 py-4 text-white font-bold text-base">
                  <Check className="w-5 h-5 text-orange-400" />
                  You&apos;re in! See you on the water.
               </div>
            ) : (
               <form
                  onSubmit={handleSubscribe}
                  className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto"
               >
                  <input
                     type="email"
                     value={email}
                     onChange={(e) => setEmail(e.target.value)}
                     placeholder="your@email.com"
                     required
                     className="flex-1 bg-white/15 backdrop-blur-sm border border-white/30 text-white placeholder:text-sky-300 rounded-full px-6 py-3.5 text-sm outline-none focus:border-white/60 transition-colors"
                  />
                  <Button
                     type="submit"
                     className="text-sm px-7 py-3.5 shrink-0"
                  >
                     Join the Crew
                  </Button>
               </form>
            )}
         </div>
      </section>
   );
}
