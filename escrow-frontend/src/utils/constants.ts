import { DealStatus } from "../types/deal.types";

export const LAMPORTS_PER_SOL = 1_000_000_000;

export const DEAL_STATUSES: Record<DealStatus, string> = {
  [DealStatus.Pending]: "Pending",
  [DealStatus.Draft]: "Draft",
  [DealStatus.Funded]: "Funded",
  [DealStatus.InProgress]: "In Progress",
  [DealStatus.Completed]: "Completed",
  [DealStatus.InDispute]: "In Dispute",
  [DealStatus.Resolved]: "Resolved",
  [DealStatus.Cancelled]: "Cancelled",
};

export const STATUS_COLORS: Record<DealStatus, string> = {
  [DealStatus.Pending]: "default",
  [DealStatus.Draft]: "default",
  [DealStatus.Funded]: "processing",
  [DealStatus.InProgress]: "warning",
  [DealStatus.Completed]: "success",
  [DealStatus.InDispute]: "error",
  [DealStatus.Resolved]: "success",
  [DealStatus.Cancelled]: "default",
};

// Fee conversion: basis points (0-10000) to percentage (0-100)
export const BASIS_POINTS_TO_PERCENT = 100;
export const PERCENT_TO_BASIS_POINTS = 100;

// Default fee in basis points (5% = 500 basis points)
export const DEFAULT_FEE_BASIS_POINTS = 500;
