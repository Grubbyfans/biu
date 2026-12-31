import type { StateCreator } from "zustand";

export interface LoginModalState {
  isLoginModalOpen: boolean;
  setLoginModalOpen: (isOpen: boolean) => void;
}

export const createLoginModalSlice: StateCreator<LoginModalState> = set => ({
  isLoginModalOpen: false,
  setLoginModalOpen: (isOpen: boolean) => set({ isLoginModalOpen: isOpen }),
});
