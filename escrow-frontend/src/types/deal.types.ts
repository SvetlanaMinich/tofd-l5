import { User } from "./user.types";

export enum DealStatus {
  Pending = "Pending",
  Draft = "Draft",
  Funded = "Funded",
  InProgress = "InProgress",
  Completed = "Completed",
  InDispute = "InDispute",
  Resolved = "Resolved",
  Cancelled = "Cancelled",
}

export interface Deal {
  id: string;
  dealIdBlockchain: string;
  dealPda: string | null;
  clientId: string;
  freelancerId: string;
  arbiterId: string;
  amount: string; // Decimal as string
  fee: number; // basis points (0-10000)
  status: DealStatus;
  deadline: string;
  title: string;
  description: string;
  createdAt: string;
  updatedAt: string;
  // Relations (when included)
  client?: User;
  freelancer?: User;
  arbiter?: User;
  disputes?: import("./dispute.types").Dispute[];
}
