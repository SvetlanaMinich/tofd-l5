import { useQuery, useMutation, useQueryClient } from "react-query";
import { usersApi } from "../api/users.api";
import { UpdateUserRequest } from "../types/api.types";
import { showSuccessToast, showErrorToast } from "../utils/toast";

export const useUser = (walletAddress: string) => {
  return useQuery(
    ["user", walletAddress],
    () => usersApi.getUser(walletAddress),
    {
      enabled: !!walletAddress,
      select: (data) => data.user,
    }
  );
};

export const useUserBalance = (walletAddress: string) => {
  return useQuery(
    ["userBalance", walletAddress],
    () => usersApi.getUserBalance(walletAddress),
    {
      enabled: !!walletAddress,
      select: (data) => data,
    }
  );
};

export const useUpdateUser = () => {
  const queryClient = useQueryClient();
  return useMutation(
    ({
      walletAddress,
      data,
    }: {
      walletAddress: string;
      data: UpdateUserRequest;
    }) => usersApi.updateUser(walletAddress, data),
    {
      onSuccess: (data, { walletAddress }) => {
        queryClient.invalidateQueries(["user", walletAddress]);
        // Не показываем toast здесь, так как он показывается в компоненте
      },
      onError: (error: Error) => {
        showErrorToast(error.message || "Failed to update profile");
      },
    }
  );
};
