import { User } from "./user.types";
import { Deal } from "./deal.types";
import { Dispute } from "./dispute.types";
import { Transaction } from "./transaction.types";

// Re-export User for convenience
export type { User } from "./user.types";

// Auth API
export interface RegisterRequest {
  name?: string;
  email?: string;
}

export interface RegisterResponse {
  userId: string;
  walletAddress: string;
}

export interface LoginRequest {
  walletAddress: string;
}

export interface LoginResponse {
  token: string;
  user: User;
}

// Deals API
export interface CreateDealRequest {
  freelancerWallet: string;
  arbiterWallet: string;
  amount: string | number; // lamports
  fee: number; // basis points (0-10000)
  deadline: string; // ISO date string
  title: string;
  description?: string;
}

export interface CreateDealResponse {
  deal: Deal;
  signature: string | null;
  onchain: "ok" | "skipped";
  onchainReason: string | null;
}

export interface DealActionResponse {
  deal: Deal;
  signature: string | null;
  onchain: "ok" | "skipped";
  onchainReason: string | null;
}

export interface ListDealsResponse {
  deals: Deal[];
}

export interface GetDealResponse {
  deal: Deal;
}

// Disputes API
export interface OpenDisputeRequest {
  reason: string;
}

export interface OpenDisputeResponse {
  disputeId: string;
  signature: string;
}

export interface ResolveDisputeRequest {
  fundsToClient: number | string;
  fundsToFreelancer: number | string;
}

export interface ResolveDisputeResponse {
  signature: string;
}

export interface GetDisputeResponse {
  dispute: Dispute;
}

// Arbiters API
export interface ListArbitersResponse {
  arbiters: User[];
}

// Users API
export interface GetUserResponse {
  user: User;
}

export interface UpdateUserRequest {
  name?: string;
  email?: string;
}

export interface UpdateUserResponse {
  user: User;
}

export interface GetUserBalanceResponse {
  balance: {
    lamports: number;
    sol: number;
  };
}

// Transactions API
export interface GetTransactionResponse {
  transaction: Transaction;
  onchainStatus: any;
}

export interface ListTransactionsResponse {
  transactions: Transaction[];
}

// Error response
export interface ApiError {
  error: string;
  details?: any;
}
