import type { ReactNode } from "react";
import { useNavigate } from "react-router";

import { Button } from "@heroui/react";
import { RiPlayFill } from "@remixicon/react";
import clx from "classnames";

import { formatNumber } from "@/common/utils/number";
import { formatDuration } from "@/common/utils/time";
import Image from "@/components/image";
import { isSame, usePlayList } from "@/store/play-list";
import { useSettings } from "@/store/settings";

import type { ContextMenuItem } from "../context-menu";

import ContextMenu from "../context-menu";
import OperationMenu from "./operation";
import { getMusicListItemGrid } from "./styles";

interface Props {
  title: ReactNode;
  type: "audio" | "mv";
  bvid?: string;
  sid?: number;
  cover?: string;
  upName?: string;
  upMid?: number;
  onPress?: () => void;
  playCount?: number;
  duration?: number | string;
  index?: number;
  pubTime?: string;
  menus: ContextMenuItem[];
  onMenuAction?: (key: string) => void;
  hidePubTime?: boolean;
}

const MusicListItem = ({
  title,
  type,
  bvid,
  sid,
  cover,
  upName,
  upMid,
  menus,
  onMenuAction,
  onPress,
  playCount,
  duration,
  index,
  pubTime,
  hidePubTime,
}: Props) => {
  const navigate = useNavigate();
  const playId = usePlayList(state => state.playId);
  const list = usePlayList(state => state.list);
  const playItem = list.find(item => item.id === playId);
  const isPlay = isSame(playItem, { type, bvid, sid });
  const displayMode = useSettings(state => state.displayMode);
  const isCompact = displayMode === "compact";

  const gridCols = getMusicListItemGrid(isCompact, hidePubTime);
  const canPlay = typeof onPress === "function";

  return (
    <ContextMenu items={menus} onAction={onMenuAction}>
      <Button
        as="div"
        radius="md"
        fullWidth
        disableAnimation
        variant="light"
        color="default"
        onDoubleClick={onPress}
        className={clx(
          "group hover:bg-surface-2 data-[hover=true]:bg-surface-2! relative flex w-full items-center justify-between rounded-lg transition-colors",
          isCompact ? "h-9 min-h-9 min-w-0 px-0 text-sm" : "h-auto min-h-auto min-w-auto space-y-2 px-2 py-1.5",
          isPlay && "bg-primary/10 data-[hover=true]:bg-primary/15!",
        )}
      >
        <div className={clx("grid w-full items-center gap-4", gridCols)}>
          {/* 1. 序号 / 播放中声波 */}
          <div className="text-ink-3 relative flex min-w-8 items-center justify-center text-xs tabular-nums">
            {isPlay ? (
              <span className="flex h-3 items-end gap-[2px]">
                {[0, 1, 2].map(i => (
                  <span
                    key={i}
                    className="bg-primary w-[2px] animate-pulse rounded-full"
                    style={{ height: 5 + i * 4, animationDelay: `${i * 160}ms` }}
                  />
                ))}
              </span>
            ) : (
              <>
                {canPlay && (
                  <RiPlayFill
                    size={14}
                    className="text-ink-1 absolute opacity-0 transition-opacity group-hover:opacity-100"
                  />
                )}
                <span className={clx("transition-opacity", { "group-hover:opacity-0": canPlay })}>{index}</span>
              </>
            )}
          </div>

          {/* 2. 音乐信息 */}
          {isCompact ? (
            <div className="min-w-0 truncate text-left">
              <span className={clx("truncate", { "text-primary": isPlay })}>{title}</span>
            </div>
          ) : (
            <div className="flex min-w-0 items-center overflow-hidden">
              <div className="ring-hairline relative h-10 w-10 flex-none overflow-hidden rounded-lg ring-1">
                <Image
                  removeWrapper
                  radius="none"
                  src={cover}
                  width="100%"
                  height="100%"
                  className="m-0"
                  params="672w_378h_1c.avif"
                />
                {!isPlay && canPlay && (
                  <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/40 opacity-0 transition-opacity group-hover:opacity-100">
                    <RiPlayFill
                      size={18}
                      className="text-white transition-transform duration-200 group-hover:scale-110"
                    />
                  </div>
                )}
              </div>
              <div className="ml-3 flex min-w-0 flex-col items-start justify-center space-y-0.5">
                <span className={clx("w-full truncate text-left text-sm font-medium", { "text-primary": isPlay })}>
                  {title}
                </span>
                {Boolean(upName) && (
                  <span
                    className={clx("text-ink-3 hover:text-ink-1 w-fit truncate text-xs transition-colors", {
                      "cursor-pointer hover:underline": Boolean(upMid),
                    })}
                    onClick={e => {
                      e.stopPropagation();
                      if (!upMid) return;
                      navigate(`/user/${upMid}`);
                    }}
                  >
                    {upName || "未知"}
                  </span>
                )}
              </div>
            </div>
          )}

          {/* 3. UP名称 (Compact only) */}
          {isCompact && (
            <div className="min-w-0 truncate">
              <span
                className={clx("text-ink-3 w-fit truncate text-sm", {
                  "cursor-pointer hover:underline": Boolean(upMid),
                })}
                onClick={e => {
                  e.stopPropagation();
                  if (!upMid) return;
                  navigate(`/user/${upMid}`);
                }}
              >
                {upName || "未知"}
              </span>
            </div>
          )}

          {/* 4. 播放量 */}
          <div className="text-ink-3 flex justify-end text-xs tabular-nums">
            {playCount !== undefined && playCount > 0 ? formatNumber(playCount) : "-"}
          </div>

          {/* 5. 投稿时间 */}
          {!hidePubTime && (
            <div className="text-ink-3 flex justify-end text-xs tabular-nums">{pubTime && <span>{pubTime}</span>}</div>
          )}

          {/* 6. 时长 */}
          <div className="text-ink-3 flex justify-end text-xs tabular-nums">
            {Boolean(duration) && <span>{typeof duration === "number" ? formatDuration(duration) : duration}</span>}
          </div>

          {/* 7. 操作 */}
          <div className="flex h-full items-center justify-end">
            {Boolean(menus.length) && <OperationMenu items={menus} onAction={onMenuAction} />}
          </div>
        </div>
      </Button>
    </ContextMenu>
  );
};

export default MusicListItem;
