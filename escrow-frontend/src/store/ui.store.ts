import { create } from "zustand";

interface ModalState {
  name: string | null;
  open: boolean;
  data: any;
}

interface UIState {
  loading: boolean;
  modal: ModalState;
  setLoading: (loading: boolean) => void;
  openModal: (name: string, data?: any) => void;
  closeModal: () => void;
}

export const useUIStore = create<UIState>((set) => ({
  loading: false,
  modal: {
    name: null,
    open: false,
    data: null,
  },
  setLoading: (loading) => set({ loading }),
  openModal: (name, data) => set({ modal: { name, open: true, data } }),
  closeModal: () => set({ modal: { name: null, open: false, data: null } }),
}));
