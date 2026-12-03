import { useState } from "react";
import type { FormEvent } from "react";
import { Check, Wind } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "../../../components/ui";

export default function NewsletterCta() {
   const { t } = useTranslation();
   const [email, setEmail] = useState("");
   const [subscribed, setSubscribed] = useState(false);

   function handleSubscribe(e: FormEvent) {
      e.preventDefault();
      if (email) setSubscribed(true);
   }

   return (
      <section className="on-dark relative py-28 px-5 overflow-hidden bg-primary">
         <img
            src="https://images.unsplash.com/photo-1746860104840-e3813ae6dc7f?w=1600&h=600&fit=crop&auto=format"
            alt=""
            className="absolute inset-0 w-full h-full object-cover opacity-30"
         />
         <div className="absolute inset-0 bg-linear-to-br from-primary/90 to-primary/70" />

         <div className="relative z-10 max-w-2xl mx-auto text-center">
            <Wind className="w-10 h-10 text-accent mx-auto mb-5" aria-hidden="true" />
            <h2 className="section-heading text-on-dark mb-4">
               {t("homepage.newsletter.headingLine1")}
               <br />
               {t("homepage.newsletter.headingLine2")}
            </h2>
            <p className="text-on-dark-muted text-base mb-10 max-w-md mx-auto">
               {t("homepage.newsletter.body")}
            </p>

            {subscribed ? (
               <div
                  role="status"
                  className="flex items-center justify-center gap-3 bg-dark-raised border-2 border-dark-border px-8 py-4 text-on-dark font-bold text-base"
               >
                  <Check className="w-5 h-5 text-accent" aria-hidden="true" />
                  {t("homepage.newsletter.success")}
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
                     placeholder={t("homepage.newsletter.placeholder")}
                     aria-label={t("homepage.newsletter.emailLabel")}
                     required
                     className="flex-1 min-h-11 bg-dark-raised border-2 border-dark-border text-on-dark placeholder:text-on-dark-muted px-5 py-3 text-sm outline-none focus:border-accent focus-visible:ring-2 focus-visible:ring-on-dark"
                  />
                  <Button
                     type="submit"
                     className="text-sm shrink-0"
                  >
                     {t("homepage.newsletter.submit")}
                  </Button>
               </form>
            )}
         </div>
      </section>
   );
}
