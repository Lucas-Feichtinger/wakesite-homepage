import { useEffect, useState } from "react";
import { accountApi } from "../account/account-api";
import { useAuth } from "../authentication/auth-context";

/**
 * Contact name/phone for booking submissions — sourced from the logged-in user's
 * account instead of manual entry, since we already know who they are.
 */
export function useContactInfo() {
   const { user } = useAuth();
   const [contactName, setContactName] = useState("");
   const [contactPhone, setContactPhone] = useState("");

   useEffect(() => {
      if (!user) return;
      let active = true;

      accountApi
         .get()
         .then((account) => {
            if (!active) return;
            setContactName(
               [account.firstName, account.lastName]
                  .filter(Boolean)
                  .join(" ")
                  .trim(),
            );
            setContactPhone(account.phone ?? "");
         })
         .catch(() => {
            /* best-effort — booking can still proceed with empty contact info */
         });

      return () => {
         active = false;
      };
   }, [user]);

   return { contactName, contactPhone };
}
