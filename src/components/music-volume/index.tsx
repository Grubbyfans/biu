import React, { useRef, useState, useEffect, useCallback } from "react";

import { Popover, PopoverContent, Slider, Tooltip } from "@heroui/react";
import { RiVolumeDownLine, RiVolumeMuteLine, RiVolumeUpLine } from "@remixicon/react";

import { usePlayList } from "@/store/play-list";

import IconButton from "../icon-button";

const Volume = ({ className }: { className?: string } = {}) => {
  const volume = usePlayList(s => s.volume);
  const isMuted = usePlayList(s => s.isMuted);
  const toggleMute = usePlayList(s => s.toggleMute);
  const setVolume = usePlayList(s => s.setVolume);

  const previousVolume = useRef(volume);
  const [isOpen, setIsOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const sliderRef = useRef<HTMLDivElement | null>(null);

  const setSliderRef = useCallback((node: HTMLDivElement | null) => {
    if (sliderRef.current) {
      sliderRef.current.removeEventListener("wheel", onWheel);
    }
    sliderRef.current = node;
    if (node) {
      node.addEventListener("wheel", onWheel, { passive: false });
    }
  }, []);

  const onVolumeChange = (val: number) => {
    if (isMuted) {
      toggleMute();
    }
    if (val === 0) {
      toggleMute();
    }
    setVolume(val);
  };

  const onToggleMute = () => {
    if (!isMuted) {
      previousVolume.current = volume;
      setVolume(0);
    } else {
      setVolume(previousVolume.current);
    }
    toggleMute();
  };

  const onWheel = useCallback((event: WheelEvent) => {
    event.preventDefault(); // 阻止默认滚动行为

    const state = usePlayList.getState();
    const { volume, isMuted, toggleMute, setVolume } = state;

    // 如果当前是静音状态，先取消静音
    if (isMuted) {
      toggleMute();
    }

    // 计算音量变化量，根据滚轮方向调整
    const delta = event.deltaY > 0 ? -0.05 : 0.05;
    let newVolume = volume + delta;

    // 确保音量在0-1范围内
    newVolume = Math.max(0, Math.min(1, newVolume));

    // 更新音量
    setVolume(newVolume);

    // 如果音量变为0，设置为静音状态
    if (newVolume === 0) {
      toggleMute();
    }
  }, []);

  // 清理/绑定按钮上的滚轮监听
  useEffect(() => {
    const button = buttonRef.current;
    if (button) {
      button.addEventListener("wheel", onWheel, { passive: false });
    }

    return () => {
      if (button) {
        button.removeEventListener("wheel", onWheel);
      }
    };
  }, [onWheel]);

  return (
    <Popover
      disableAnimation
      triggerRef={buttonRef as React.RefObject<HTMLElement>}
      isOpen={isOpen}
      onOpenChange={setIsOpen}
      placement="top"
      offset={6}
      showArrow={false}
    >
      <Tooltip content="音量" placement="top" delay={300} closeDelay={0} isDisabled={isOpen}>
        <IconButton ref={buttonRef} className={className} aria-label="音量" onPress={() => setIsOpen(open => !open)}>
          {isMuted ? (
            <RiVolumeMuteLine size={18} />
          ) : volume > 0.5 ? (
            <RiVolumeUpLine size={18} />
          ) : (
            <RiVolumeDownLine size={18} />
          )}
        </IconButton>
      </Tooltip>
      <PopoverContent className="p-0">
        <div ref={setSliderRef} className="flex flex-col items-center gap-1 p-3">
          <Slider
            disableAnimation
            aria-label="音量"
            color="primary"
            radius="full"
            size="sm"
            orientation="vertical"
            value={volume}
            minValue={0}
            maxValue={1}
            step={0.01}
            // @ts-expect-error volume is number
            onChange={onVolumeChange}
            classNames={{
              trackWrapper: "h-40 w-[32px]",
              thumb: "after:hidden",
            }}
            endContent={
              <span className="text-foreground/60 w-8 text-center text-xs tabular-nums">
                {Math.round(volume * 100)}%
              </span>
            }
          />
          <IconButton
            size="sm"
            tooltip={isMuted ? "取消静音" : "静音"}
            className="h-6 w-6 min-w-6 px-0"
            onPress={onToggleMute}
          >
            {isMuted ? <RiVolumeMuteLine size={14} /> : <RiVolumeUpLine size={14} />}
          </IconButton>
        </div>
      </PopoverContent>
    </Popover>
  );
};

export default Volume;
