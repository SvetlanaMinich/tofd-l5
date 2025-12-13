import { useQuery } from "react-query";
import { arbitersApi } from "../api/arbiters.api";

export const useArbiters = () => {
  return useQuery("arbiters", () => arbitersApi.getArbiters(), {
    select: (data) => data,
  });
};
