export enum Role {
  CLIENT = "CLIENT",
  FREELANCER = "FREELANCER",
  ARBITER = "ARBITER",
}

export interface User {
  id: string;
  walletAddress: string;
  role: Role;
  name: string | null;
  email: string | null;
  createdAt: string;
  updatedAt?: string;
}
