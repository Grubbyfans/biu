import { RiPlayListLine } from "@remixicon/react";

import IconButton from "@/components/icon-button";
import { useModalStore } from "@/store/modal";

const OpenPlaylistDrawerButton = ({ className, tooltip = "播放列表" }: { className?: string; tooltip?: string }) => {
  const setOpen = useModalStore(s => s.setPlayListDrawerOpen);

  return (
    <IconButton className={className} tooltip={tooltip} onPress={() => setOpen(true)}>
      <RiPlayListLine size={18} />
    </IconButton>
  );
};

export default OpenPlaylistDrawerButton;
