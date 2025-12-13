import { apiClient } from "./client";
import { ListArbitersResponse } from "../types/api.types";

export const arbitersApi = {
  getArbiters: async (): Promise<ListArbitersResponse> => {
    const response = await apiClient.get<ListArbitersResponse>("/arbiters");
    return response.data;
  },
};
