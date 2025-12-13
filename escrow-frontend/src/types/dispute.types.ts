import { User } from "./user.types";
import { Deal } from "./deal.types";

export interface Dispute {
  id: string;
  dealId: string;
  initiatorId: string;
  reason: string;
  reasonHash: string;
  fundsToClient: string | null; // Decimal as string
  fundsToFreelancer: string | null; // Decimal as string
  resolved: boolean;
  createdAt: string;
  resolvedAt: string | null;
  initiator?: User;
  deal?: Deal;
}
