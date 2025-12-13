import { create } from "zustand";
import { Deal } from "../types/deal.types";

interface DealsState {
  deals: Deal[];
  selectedDeal: Deal | null;
  filters: {
    status?: string;
    role?: string;
  };
  setDeals: (deals: Deal[]) => void;
  selectDeal: (deal: Deal | null) => void;
  updateDeal: (id: string, updates: Partial<Deal>) => void;
  setFilters: (filters: { status?: string; role?: string }) => void;
}

export const useDealsStore = create<DealsState>((set) => ({
  deals: [],
  selectedDeal: null,
  filters: {},
  setDeals: (deals) => set({ deals }),
  selectDeal: (deal) => set({ selectedDeal: deal }),
  updateDeal: (id, updates) =>
    set((state) => ({
      deals: state.deals.map((deal) =>
        deal.id === id ? { ...deal, ...updates } : deal
      ),
      selectedDeal:
        state.selectedDeal?.id === id
          ? { ...state.selectedDeal, ...updates }
          : state.selectedDeal,
    })),
  setFilters: (filters) => set({ filters }),
}));
