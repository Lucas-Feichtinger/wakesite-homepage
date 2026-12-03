import { useState } from "react";
import { useTranslation } from "react-i18next";
import { accountApi } from "./account-api";
import type { AccountResponse } from "./account-dto";
import { Button, Card, FormField } from "../../components/ui";

type Props = {
   account: AccountResponse;
   onSaved: (account: AccountResponse) => void;
};

export function ProfileSection({ account, onSaved }: Props) {
   const { t } = useTranslation();
   const [email, setEmail] = useState(account.email);
   const [firstName, setFirstName] = useState(account.firstName ?? "");
   const [lastName, setLastName] = useState(account.lastName ?? "");
   const [phone, setPhone] = useState(account.phone ?? "");
   const [saving, setSaving] = useState(false);
   const [message, setMessage] = useState("");

   async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
      event.preventDefault();
      setSaving(true);
      setMessage("");

      try {
         const updated = await accountApi.updateProfile({
            email,
            firstName: firstName || undefined,
            lastName: lastName || undefined,
            phone: phone || undefined,
         });
         onSaved(updated);
         setMessage(t("account.profile.saved"));
      } catch (err) {
         setMessage(
            err instanceof Error
               ? err.message
               : t("account.profile.saveFailed"),
         );
      } finally {
         setSaving(false);
      }
   }

   return (
      <Card className="bg-white p-6">
         <h2 className="section-heading-sm mb-4">
            {t("account.profile.title")}
         </h2>
         <form onSubmit={handleSubmit} className="space-y-4">
            <FormField
               label={t("account.profile.email")}
               type="email"
               value={email}
               onChange={(e) => setEmail(e.target.value)}
               required
            />

            <div className="grid grid-cols-2 gap-3">
               <FormField
                  label={t("account.profile.firstName")}
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
               />
               <FormField
                  label={t("account.profile.lastName")}
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
               />
            </div>

            <FormField
               label={t("account.profile.phone")}
               value={phone}
               onChange={(e) => setPhone(e.target.value)}
            />

            {message && (
               <p className="text-sm text-muted-foreground">{message}</p>
            )}

            <Button
               type="submit"
               rounded="xl"
               disabled={saving}
               className="text-sm px-6 py-3"
            >
               {t("account.profile.save")}
            </Button>
         </form>
      </Card>
   );
}
