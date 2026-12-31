import type { StateCreator } from "zustand";

export interface FullScreenPlayerModalState {
  isFullScreenPlayerOpen: boolean;
  openFullScreenPlayer: () => void;
  closeFullScreenPlayer: () => void;
  /** 全屏播放器内"相关推荐"面板展开状态 */
  isRelatedPanelOpen: boolean;
  setRelatedPanelOpen: (isOpen: boolean) => void;
}

export const createFullScreenPlayerSlice: StateCreator<FullScreenPlayerModalState> = set => ({
  isFullScreenPlayerOpen: false,
  openFullScreenPlayer: () => set({ isFullScreenPlayerOpen: true }),
  closeFullScreenPlayer: () => set({ isFullScreenPlayerOpen: false }),
  isRelatedPanelOpen: false,
  setRelatedPanelOpen: (isOpen: boolean) => set({ isRelatedPanelOpen: isOpen }),
});
