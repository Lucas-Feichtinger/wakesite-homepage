import { useTranslation } from "react-i18next";
import { FormField, INPUT_CLASSES, formLabelClassName } from "../../../../components/ui";

const MAX_MESSAGE_LENGTH = 200;

type Props = {
   enabled: boolean;
   onToggle: () => void;
   firstName: string;
   onFirstNameChange: (value: string) => void;
   lastName: string;
   onLastNameChange: (value: string) => void;
   email: string;
   onEmailChange: (value: string) => void;
   message: string;
   onMessageChange: (value: string) => void;
};

export function GiftRecipientForm({
   enabled,
   onToggle,
   firstName,
   onFirstNameChange,
   lastName,
   onLastNameChange,
   email,
   onEmailChange,
   message,
   onMessageChange,
}: Props) {
   const { t } = useTranslation();

   return (
      <div>
         <div className="flex items-center justify-between bg-white border border-border rounded-xl p-3">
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
            <div className="space-y-2.5 mt-2.5">
               <div className="grid grid-cols-2 gap-2.5">
                  <FormField
                     label={t("booking.direct.firstName")}
                     variant="muted"
                     type="text"
                     value={firstName}
                     onChange={(e) => onFirstNameChange(e.target.value)}
                     required={enabled}
                  />
                  <FormField
                     label={t("booking.direct.lastName")}
                     variant="muted"
                     type="text"
                     value={lastName}
                     onChange={(e) => onLastNameChange(e.target.value)}
                     required={enabled}
                  />
               </div>
               <FormField
                  label={t("booking.direct.email")}
                  variant="muted"
                  type="email"
                  value={email}
                  onChange={(e) => onEmailChange(e.target.value)}
                  required={enabled}
               />
               <div>
                  <div className="flex items-center justify-between mb-1.5">
                     <label className={formLabelClassName("muted")}>
                        {t("booking.direct.giftMessage")}
                     </label>
                     <span className="text-xs text-muted-foreground">
                        {message.length}/{MAX_MESSAGE_LENGTH}
                     </span>
                  </div>
                  <textarea
                     className={`${INPUT_CLASSES} resize-none`}
                     rows={3}
                     maxLength={MAX_MESSAGE_LENGTH}
                     value={message}
                     onChange={(e) => onMessageChange(e.target.value)}
                  />
               </div>
            </div>
         )}
      </div>
   );
}
