import api from "../../../utils/app-api";
import { getErrorMessage } from "../../../utils/error-message";
import i18n from "../../../utils/i18n";
import type { AddonPriceResponse } from "./addon-price-dto";

export const addonPriceApi = {
   async get(): Promise<AddonPriceResponse[]> {
      try {
         const response = await api.get<AddonPriceResponse[]>("/prices/addons");
         return response.data;
      } catch (error) {
         throw new Error(getErrorMessage(error, i18n.t("errors.requestFailed")), {
            cause: error,
         });
      }
   },
};
