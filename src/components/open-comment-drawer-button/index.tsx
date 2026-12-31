import { RiChat3Line } from "@remixicon/react";

import IconButton from "@/components/icon-button";
import { useModalStore } from "@/store/modal";

const OpenCommentDrawerButton = () => {
  const setOpen = useModalStore(s => s.setCommentDrawerOpen);

  return (
    <IconButton tooltip="评论" onPress={() => setOpen(true)}>
      <RiChat3Line size={18} />
    </IconButton>
  );
};

export default OpenCommentDrawerButton;
