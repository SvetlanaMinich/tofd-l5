import { apiClient } from "./client";
import {
  OpenDisputeRequest,
  OpenDisputeResponse,
  ResolveDisputeRequest,
  ResolveDisputeResponse,
  GetDisputeResponse,
} from "../types/api.types";

export const disputesApi = {
  openDispute: async (
    dealId: string,
    data: OpenDisputeRequest
  ): Promise<OpenDisputeResponse> => {
    const response = await apiClient.post<OpenDisputeResponse>(
      `/deals/${dealId}/disputes`,
      data
    );
    return response.data;
  },

  resolveDispute: async (
    id: string,
    data: ResolveDisputeRequest
  ): Promise<ResolveDisputeResponse> => {
    const response = await apiClient.post<ResolveDisputeResponse>(
      `/disputes/${id}/resolve`,
      data
    );
    return response.data;
  },

  getDispute: async (id: string): Promise<GetDisputeResponse> => {
    const response = await apiClient.get<GetDisputeResponse>(`/disputes/${id}`);
    return response.data;
  },
};
