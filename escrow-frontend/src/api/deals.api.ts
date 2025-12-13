import { apiClient } from "./client";
import {
  CreateDealRequest,
  CreateDealResponse,
  DealActionResponse,
  ListDealsResponse,
  GetDealResponse,
} from "../types/api.types";

export const dealsApi = {
  createDeal: async (data: CreateDealRequest): Promise<CreateDealResponse> => {
    const response = await apiClient.post<CreateDealResponse>("/deals", data);
    return response.data;
  },

  listDeals: async (params?: {
    status?: string;
    role?: string;
  }): Promise<ListDealsResponse> => {
    const response = await apiClient.get<ListDealsResponse>("/deals", {
      params,
    });
    return response.data;
  },

  getDeal: async (id: string): Promise<GetDealResponse> => {
    const response = await apiClient.get<GetDealResponse>(`/deals/${id}`);
    return response.data;
  },

  fundDeal: async (id: string): Promise<DealActionResponse> => {
    const response = await apiClient.post<DealActionResponse>(
      `/deals/${id}/fund`
    );
    return response.data;
  },

  acceptDeal: async (id: string): Promise<DealActionResponse> => {
    const response = await apiClient.post<DealActionResponse>(
      `/deals/${id}/accept`
    );
    return response.data;
  },

  rejectDeal: async (id: string): Promise<DealActionResponse> => {
    const response = await apiClient.post<DealActionResponse>(
      `/deals/${id}/reject`
    );
    return response.data;
  },

  completeDeal: async (id: string): Promise<DealActionResponse> => {
    const response = await apiClient.post<DealActionResponse>(
      `/deals/${id}/complete`
    );
    return response.data;
  },

  cancelDeal: async (id: string): Promise<DealActionResponse> => {
    const response = await apiClient.post<DealActionResponse>(
      `/deals/${id}/cancel`
    );
    return response.data;
  },
};
