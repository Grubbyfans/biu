import MusicDownloadButton from "@/components/music-download-button";
import MusicPlayMode from "@/components/music-play-mode";
import MusicRate from "@/components/music-rate";
import MusicVolume from "@/components/music-volume";
import OpenCommentDrawerButton from "@/components/open-comment-drawer-button";
import OpenPlaylistDrawerButton from "@/components/open-playlist-drawer-button";
import { usePlayList } from "@/store/play-list";

const RightControl = () => {
  const playId = usePlayList(s => s.playId);
  const getPlayItem = usePlayList(s => s.getPlayItem);
  const playItem = playId ? getPlayItem() : undefined;
  const isOnlineItem = Boolean(playItem) && playItem?.source !== "local";

  return (
    <div className="flex h-full items-center justify-end space-x-2">
      <MusicPlayMode />
      {isOnlineItem && <MusicDownloadButton />}
      {isOnlineItem && Boolean(playItem?.aid) && <OpenCommentDrawerButton />}
      <OpenPlaylistDrawerButton />
      <MusicVolume />
      <MusicRate />
    </div>
  );
};

export default RightControl;
