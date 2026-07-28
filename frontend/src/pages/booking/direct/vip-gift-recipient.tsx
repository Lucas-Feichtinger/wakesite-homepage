import { useTranslation } from "react-i18next";

const INPUT_CLASSES =
   "w-full rounded-xl border border-border px-4 py-3 text-sm text-foreground bg-white focus:outline-none focus:border-primary transition-colors";
const LABEL_CLASSES =
   "font-mono text-xs font-bold uppercase tracking-widest text-muted-foreground block mb-1.5";

type Props = {
   enabled: boolean;
   onToggle: () => void;
   firstName: string;
   onFirstNameChange: (value: string) => void;
   lastName: string;
   onLastNameChange: (value: string) => void;
};

export function VipGiftRecipient({
   enabled,
   onToggle,
   firstName,
   onFirstNameChange,
   lastName,
   onLastNameChange,
}: Props) {
   const { t } = useTranslation();

   return (
      <div>
         <div className="flex items-center justify-between bg-white border border-border rounded-xl p-3.5">
            <div>
               <p className="text-sm font-bold text-foreground">
                  {t("booking.direct.giftForSomeoneElse")}
               </p>
               <p className="text-xs text-muted-foreground">
                  {t("booking.direct.giftRecipientNote")}
               </p>
            </div>
            <button
               type="button"
               onClick={onToggle}
               className={`relative w-11 h-6 rounded-full transition-colors shrink-0 ${enabled ? "bg-primary" : "bg-muted"}`}
            >
               <span
                  className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform ${enabled ? "translate-x-5" : ""}`}
               />
            </button>
         </div>
         {enabled && (
            <div className="grid grid-cols-2 gap-3 mt-3">
               <div>
                  <label className={LABEL_CLASSES}>
                     {t("booking.direct.firstName")}
                  </label>
                  <input
                     type="text"
                     value={firstName}
                     onChange={(e) => onFirstNameChange(e.target.value)}
                     required={enabled}
                     className={INPUT_CLASSES}
                  />
               </div>
               <div>
                  <label className={LABEL_CLASSES}>
                     {t("booking.direct.lastName")}
                  </label>
                  <input
                     type="text"
                     value={lastName}
                     onChange={(e) => onLastNameChange(e.target.value)}
                     required={enabled}
                     className={INPUT_CLASSES}
                  />
               </div>
            </div>
         )}
      </div>
   );
}
