import { RiChat3Line, RiCompass3Line } from "@remixicon/react";
import clsx from "classnames";

import IconButton from "@/components/icon-button";
import MusicDownloadButton from "@/components/music-download-button";
import MusicPlayMode from "@/components/music-play-mode";
import MusicRate from "@/components/music-rate";
import MusicVolume from "@/components/music-volume";
import OpenPlaylistDrawerButton from "@/components/open-playlist-drawer-button";
import { useModalStore } from "@/store/modal";
import { usePlayList } from "@/store/play-list";

const RightControl = () => {
  const playId = usePlayList(s => s.playId);
  const getPlayItem = usePlayList(s => s.getPlayItem);
  const playItem = playId ? getPlayItem() : undefined;
  const isOnlineItem = Boolean(playItem) && playItem?.source !== "local";

  const isCommentDrawerOpen = useModalStore(s => s.isCommentDrawerOpen);
  const setCommentDrawerOpen = useModalStore(s => s.setCommentDrawerOpen);
  const isRelatedPanelOpen = useModalStore(s => s.isRelatedPanelOpen);
  const setRelatedPanelOpen = useModalStore(s => s.setRelatedPanelOpen);
  const openFullScreenPlayer = useModalStore(s => s.openFullScreenPlayer);

  const hasCommentEntry = isOnlineItem && Boolean(playItem?.aid);
  const hasRelatedEntry = isOnlineItem && Boolean(playItem?.bvid || playItem?.aid);

  return (
    <div className="flex h-full items-center justify-end space-x-2">
      <MusicPlayMode />
      {isOnlineItem && <MusicDownloadButton />}
      <OpenPlaylistDrawerButton />
      <MusicRate />
      <div className="flex h-full flex-none flex-col items-center justify-center space-y-0.5">
        {hasCommentEntry && (
          <IconButton
            tooltip="评论"
            className={clsx("h-6 w-6 min-w-6 px-0", isCommentDrawerOpen && "text-primary")}
            onPress={() => setCommentDrawerOpen(true)}
          >
            <RiChat3Line size={16} />
          </IconButton>
        )}
        {hasRelatedEntry && (
          <IconButton
            tooltip="相关推荐"
            className={clsx("h-6 w-6 min-w-6 px-0", isRelatedPanelOpen && "text-primary")}
            onPress={() => {
              openFullScreenPlayer();
              setRelatedPanelOpen(true);
            }}
          >
            <RiCompass3Line size={16} />
          </IconButton>
        )}
        <MusicVolume />
      </div>
    </div>
  );
};

export default RightControl;
