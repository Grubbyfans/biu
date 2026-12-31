import { memo, useMemo, type ReactNode } from "react";

import { Link } from "@heroui/react";
import { RiPlayFill, RiUserLine, RiYoutubeLine } from "@remixicon/react";

import { formatNumber } from "@/common/utils/number";
import { formatDuration, formatSecondsToDate } from "@/common/utils/time";
import ContextMenu, { type ContextMenuItem } from "@/components/context-menu";
import Image from "@/components/image";

export interface MusicCardProps {
  cover: string;
  title: ReactNode;
  playCount?: number;
  duration?: number | string;
  ownerName?: string;
  ownerMid?: number;
  time?: number;
  menus: ContextMenuItem[];
  onMenuAction: (key: string) => void;
  onPress?: () => void;
}

const MusicCard = memo(
  ({ title, cover, playCount, duration, ownerName, ownerMid, time, menus, onMenuAction, onPress }: MusicCardProps) => {
    const durationText = useMemo(() => {
      if (typeof duration === "number") return formatDuration(duration);
      if (typeof duration === "string") return duration;
      return undefined;
    }, [duration]);

    return (
      <div onClick={onPress} className="group flex h-full w-full cursor-pointer flex-col rounded-xl">
        <ContextMenu items={menus} onAction={onMenuAction} className="grow">
          <div className="group flex h-full grow flex-col">
            <div className="ring-hairline group-hover:ring-hairline-strong relative overflow-hidden rounded-xl ring-1 transition-shadow">
              <Image
                radius="none"
                removeWrapper
                src={cover}
                width="100%"
                height={140}
                params="672w_378h_1c.avif"
                className="ease-emphasized transition-transform duration-500 group-hover:scale-105"
              />
              {(playCount ?? 0) > 0 || durationText ? (
                <div className="pointer-events-none absolute inset-x-0 bottom-0 z-50 flex items-center justify-between bg-linear-to-t from-black/85 via-black/40 to-transparent p-2 text-[11px] text-white">
                  {(playCount ?? 0) > 0 && (
                    <div className="flex items-center gap-1">
                      <RiYoutubeLine size={13} />
                      <span>{formatNumber(playCount)}</span>
                    </div>
                  )}
                  {durationText && <span className="tabular-nums">{durationText}</span>}
                </div>
              ) : null}
              {typeof onPress === "function" && (
                <div className="pointer-events-none absolute inset-0 z-40 flex items-center justify-center bg-black/20 opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                  <div className="bg-primary ease-emphasized flex h-10 w-10 scale-90 items-center justify-center rounded-full shadow-lg shadow-black/40 transition-transform duration-200 group-hover:scale-100">
                    <RiPlayFill className="ml-0.5 text-black" size={22} />
                  </div>
                </div>
              )}
            </div>
            <div className="mt-2 line-clamp-2 w-full overflow-hidden text-[13px] leading-[18px] font-medium wrap-break-word text-ellipsis">
              {title}
            </div>
          </div>
        </ContextMenu>
        {ownerName && (
          <div className="text-ink-3 mt-1 flex items-center justify-between text-xs leading-none">
            {ownerMid ? (
              <Link
                href={`/user/${ownerMid}`}
                className="text-ink-3 hover:text-ink-1 flex min-w-0 items-center gap-1 text-xs transition-colors hover:underline"
              >
                <RiUserLine size={13} className="shrink-0" />
                <span className="truncate">{ownerName}</span>
              </Link>
            ) : (
              <span className="flex min-w-0 items-center gap-1 text-xs">
                <RiUserLine size={13} className="shrink-0" />
                <span className="truncate">{ownerName}</span>
              </span>
            )}
            {time && <span className="shrink-0 text-[11px] tabular-nums">{formatSecondsToDate(time)}</span>}
          </div>
        )}
      </div>
    );
  },
);

export default MusicCard;
