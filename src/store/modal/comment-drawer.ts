import type { StateCreator } from "zustand";

export interface CommentDrawerState {
  isCommentDrawerOpen: boolean;
  openCommentDrawer: () => void;
  closeCommentDrawer: () => void;
  setCommentDrawerOpen: (isOpen: boolean) => void;
}

export const createCommentDrawerSlice: StateCreator<CommentDrawerState> = set => ({
  isCommentDrawerOpen: false,
  openCommentDrawer: () => set({ isCommentDrawerOpen: true }),
  closeCommentDrawer: () => set({ isCommentDrawerOpen: false }),
  setCommentDrawerOpen: (isOpen: boolean) => set({ isCommentDrawerOpen: isOpen }),
});
