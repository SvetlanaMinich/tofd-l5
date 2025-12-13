import { apiClient } from "./client";
import {
  GetTransactionResponse,
  ListTransactionsResponse,
} from "../types/api.types";

export const transactionsApi = {
  getTransaction: async (
    signature: string
  ): Promise<GetTransactionResponse> => {
    const response = await apiClient.get<GetTransactionResponse>(
      `/transactions/${signature}`
    );
    return response.data;
  },

  getDealTransactions: async (
    dealId: string
  ): Promise<ListTransactionsResponse> => {
    const response = await apiClient.get<ListTransactionsResponse>(
      `/deals/${dealId}/transactions`
    );
    return response.data;
  },
};
