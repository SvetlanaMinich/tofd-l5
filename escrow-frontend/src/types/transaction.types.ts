export enum TxType {
  CREATE = "CREATE",
  FUND = "FUND",
  ACCEPT = "ACCEPT",
  REJECT = "REJECT",
  COMPLETE = "COMPLETE",
  CANCEL = "CANCEL",
  OPEN_DISPUTE = "OPEN_DISPUTE",
  RESOLVE_DISPUTE = "RESOLVE_DISPUTE",
}

export enum TxStatus {
  PENDING = "PENDING",
  CONFIRMED = "CONFIRMED",
  FAILED = "FAILED",
}

export interface Transaction {
  id: string;
  dealId: string | null;
  signature: string;
  type: TxType;
  status: TxStatus;
  blockTime: string | null;
  slot: string | null; // BigInt as string
  createdAt: string;
}
