import { useState } from "react";
import { useTranslation } from "react-i18next";
import { accountApi } from "./account-api";
import { Button, Card, FormField } from "../../components/ui";

export function PasswordSection() {
   const { t } = useTranslation();
   const [currentPassword, setCurrentPassword] = useState("");
   const [newPassword, setNewPassword] = useState("");
   const [confirmNewPassword, setConfirmNewPassword] = useState("");
   const [saving, setSaving] = useState(false);
   const [message, setMessage] = useState("");

   async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
      event.preventDefault();

      if (newPassword !== confirmNewPassword) {
         setMessage(t("account.password.mismatch"));
         return;
      }

      setSaving(true);
      setMessage("");

      try {
         await accountApi.updatePassword({ currentPassword, newPassword });
         setCurrentPassword("");
         setNewPassword("");
         setConfirmNewPassword("");
         setMessage(t("account.password.changed"));
      } catch (err) {
         setMessage(
            err instanceof Error
               ? err.message
               : t("account.password.changeFailed"),
         );
      } finally {
         setSaving(false);
      }
   }

   return (
      <Card className="bg-white p-6">
         <h2 className="section-heading-sm mb-4">
            {t("account.password.title")}
         </h2>
         <form onSubmit={handleSubmit} className="space-y-4">
            <FormField
               label={t("account.password.current")}
               type="password"
               value={currentPassword}
               onChange={(e) => setCurrentPassword(e.target.value)}
               required
            />
            <FormField
               label={t("account.password.new")}
               type="password"
               value={newPassword}
               onChange={(e) => setNewPassword(e.target.value)}
               required
            />
            <FormField
               label={t("account.password.confirmNew")}
               type="password"
               value={confirmNewPassword}
               onChange={(e) => setConfirmNewPassword(e.target.value)}
               required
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
               {t("account.password.submit")}
            </Button>
         </form>
      </Card>
   );
}
