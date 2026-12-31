import React from "react";

import { RiCloseCircleLine } from "@remixicon/react";
import { twMerge } from "tailwind-merge";

interface Props {
  title?: React.ReactNode;
  className?: string;
}

const Empty = ({ title, className }: Props) => {
  return (
    <div className={twMerge("flex flex-col items-center justify-center gap-3 py-20", className)}>
      <div className="bg-surface-3 text-ink-4 flex h-14 w-14 items-center justify-center rounded-full">
        <RiCloseCircleLine size={26} />
      </div>
      <span className="text-ink-3 text-sm">{title ?? "暂无内容"}</span>
    </div>
  );
};

export default Empty;
