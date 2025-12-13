import { useMutation, useQuery, useQueryClient } from "react-query";
import { disputesApi } from "../api/disputes.api";
import { showErrorToast } from "../utils/toast";

export const useOpenDispute = () => {
  const queryClient = useQueryClient();
  return useMutation(
    ({ dealId, reason }: { dealId: string; reason: string }) =>
      disputesApi.openDispute(dealId, { reason }),
    {
      onSuccess: (_, { dealId }) => {
        queryClient.invalidateQueries("deals");
        queryClient.invalidateQueries(["deal", dealId]);
      },
      onError: (error: Error) => {
        showErrorToast(error.message || "Failed to open dispute");
      },
    }
  );
};

export const useResolveDispute = () => {
  const queryClient = useQueryClient();
  return useMutation(
    ({
      disputeId,
      fundsToClient,
      fundsToFreelancer,
    }: {
      disputeId: string;
      fundsToClient: number;
      fundsToFreelancer: number;
    }) =>
      disputesApi.resolveDispute(disputeId, {
        fundsToClient,
        fundsToFreelancer,
      }),
    {
      onSuccess: (_, { disputeId }) => {
        queryClient.invalidateQueries("deals");
        queryClient.invalidateQueries(["dispute", disputeId]);
      },
      onError: (error: Error) => {
        showErrorToast(error.message || "Failed to resolve dispute");
      },
    }
  );
};

export const useDispute = (id: string) => {
  return useQuery(["dispute", id], () => disputesApi.getDispute(id), {
    enabled: !!id,
    select: (data) => data.dispute,
  });
};
