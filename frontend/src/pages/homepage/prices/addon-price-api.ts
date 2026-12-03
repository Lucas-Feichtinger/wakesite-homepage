import api, { apiRequest } from "../../../utils/app-api";
import type { AddonPriceResponse } from "./addon-price-dto";

export const addonPriceApi = {
   async get(): Promise<AddonPriceResponse[]> {
      return apiRequest(
         api.get<AddonPriceResponse[]>("/prices/addons"),
         "errors.requestFailed",
      );
   },
};
