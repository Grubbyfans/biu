import { create } from "zustand";

import { createCommentDrawerSlice, type CommentDrawerState } from "./comment-drawer";
import { createConfirmModalSlice, type ConfirmModalState } from "./confirm-modal";
import { createFavSelectModalSlice, type FavSelectModalState } from "./fav-select-modal";
import { createFullScreenPlayerSlice, type FullScreenPlayerModalState } from "./full-screen-player";
import { createLoginModalSlice, type LoginModalState } from "./login";
import { createPlayListDrawerSlice, type PlayListDrawerState } from "./play-list-drawer";
import { createReleaseNoteModalSlice, type ReleaseNoteModalState } from "./release-note-modal";
import { createVideoPageDownloadModalSlice, type VideoPageDownloadModalState } from "./video-page-download-modal";

export const useModalStore = create<
  FavSelectModalState &
    ConfirmModalState &
    VideoPageDownloadModalState &
    ReleaseNoteModalState &
    FullScreenPlayerModalState &
    PlayListDrawerState &
    CommentDrawerState &
    LoginModalState
>((...a) => ({
  ...createFavSelectModalSlice(...a),
  ...createConfirmModalSlice(...a),
  ...createVideoPageDownloadModalSlice(...a),
  ...createReleaseNoteModalSlice(...a),
  ...createFullScreenPlayerSlice(...a),
  ...createPlayListDrawerSlice(...a),
  ...createCommentDrawerSlice(...a),
  ...createLoginModalSlice(...a),
}));
