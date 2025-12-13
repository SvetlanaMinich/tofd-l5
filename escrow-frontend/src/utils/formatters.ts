import { LAMPORTS_PER_SOL } from "./constants";
import { format, formatDistanceToNow } from "date-fns";

export const truncateAddress = (address: string, chars: number = 4): string => {
  if (!address || address.length <= chars * 2) return address;
  return `${address.slice(0, chars)}...${address.slice(-chars)}`;
};

export const lamportsToSol = (lamports: number | string): number => {
  const num = typeof lamports === "string" ? parseFloat(lamports) : lamports;
  return num / LAMPORTS_PER_SOL;
};

export const solToLamports = (sol: number | string): number => {
  const num = typeof sol === "string" ? parseFloat(sol) : sol;
  return Math.floor(num * LAMPORTS_PER_SOL);
};

export const formatDate = (date: string | Date): string => {
  const d = typeof date === "string" ? new Date(date) : date;
  return format(d, "MMM dd, yyyy");
};

export const formatRelativeTime = (date: string | Date): string => {
  const d = typeof date === "string" ? new Date(date) : date;
  return formatDistanceToNow(d, { addSuffix: true });
};

export const formatSol = (
  lamports: number | string,
  decimals: number = 2
): string => {
  const sol = lamportsToSol(lamports);
  return `${sol.toFixed(decimals)} SOL`;
};
