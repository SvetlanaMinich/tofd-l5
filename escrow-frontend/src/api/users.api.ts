import { apiClient } from "./client";
import {
  GetUserResponse,
  UpdateUserRequest,
  UpdateUserResponse,
  GetUserBalanceResponse,
} from "../types/api.types";

export const usersApi = {
  getUser: async (walletAddress: string): Promise<GetUserResponse> => {
    const response = await apiClient.get<GetUserResponse>(
      `/users/${walletAddress}`
    );
    return response.data;
  },

  updateUser: async (
    walletAddress: string,
    data: UpdateUserRequest
  ): Promise<UpdateUserResponse> => {
    const response = await apiClient.put<UpdateUserResponse>(
      `/users/${walletAddress}`,
      data
    );
    return response.data;
  },

  getUserBalance: async (
    walletAddress: string
  ): Promise<GetUserBalanceResponse> => {
    const response = await apiClient.get<GetUserBalanceResponse>(
      `/users/${walletAddress}/balance`
    );
    return response.data;
  },
};
