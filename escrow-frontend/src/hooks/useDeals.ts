import { useQuery, useMutation, useQueryClient } from "react-query";
import { dealsApi } from "../api/deals.api";
import { CreateDealRequest } from "../types/api.types";

export const useDeals = (filters?: { status?: string; role?: string }) => {
  return useQuery(["deals", filters], () => dealsApi.listDeals(filters), {
    select: (data) => data,
  });
};

export const useDeal = (id: string) => {
  return useQuery(["deal", id], () => dealsApi.getDeal(id), {
    enabled: !!id,
    select: (data) => data.deal,
  });
};

export const useCreateDeal = () => {
  const queryClient = useQueryClient();
  return useMutation((data: CreateDealRequest) => dealsApi.createDeal(data), {
    onSuccess: () => {
      queryClient.invalidateQueries("deals");
      // Toast показывается в компоненте
    },
    onError: (error: Error) => {
      // Toast показывается в компоненте
    },
  });
};

export const useFundDeal = () => {
  const queryClient = useQueryClient();
  return useMutation((id: string) => dealsApi.fundDeal(id), {
    onSuccess: (_, id) => {
      queryClient.invalidateQueries("deals");
      queryClient.invalidateQueries(["deal", id]);
      // Toast показывается в компоненте
    },
    onError: (error: Error) => {
      // Toast показывается в компоненте
    },
  });
};

export const useAcceptDeal = () => {
  const queryClient = useQueryClient();
  return useMutation((id: string) => dealsApi.acceptDeal(id), {
    onSuccess: (_, id) => {
      queryClient.invalidateQueries("deals");
      queryClient.invalidateQueries(["deal", id]);
      // Toast показывается в компоненте
    },
    onError: (error: Error) => {
      // Toast показывается в компоненте
    },
  });
};

export const useRejectDeal = () => {
  const queryClient = useQueryClient();
  return useMutation((id: string) => dealsApi.rejectDeal(id), {
    onSuccess: (_, id) => {
      queryClient.invalidateQueries("deals");
      queryClient.invalidateQueries(["deal", id]);
      // Toast показывается в компоненте
    },
    onError: (error: Error) => {
      // Toast показывается в компоненте
    },
  });
};

export const useCompleteDeal = () => {
  const queryClient = useQueryClient();
  return useMutation((id: string) => dealsApi.completeDeal(id), {
    onSuccess: (_, id) => {
      queryClient.invalidateQueries("deals");
      queryClient.invalidateQueries(["deal", id]);
      // Toast показывается в компоненте
    },
    onError: (error: Error) => {
      // Toast показывается в компоненте
    },
  });
};

export const useCancelDeal = () => {
  const queryClient = useQueryClient();
  return useMutation((id: string) => dealsApi.cancelDeal(id), {
    onSuccess: (_, id) => {
      queryClient.invalidateQueries("deals");
      queryClient.invalidateQueries(["deal", id]);
      // Toast показывается в компоненте
    },
    onError: (error: Error) => {
      // Toast показывается в компоненте
    },
  });
};
