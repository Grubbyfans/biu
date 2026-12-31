import { useEffect, useState } from "react";

/**
 * 桌面歌词窗口页面
 * 独立透明窗口，接收主窗口同步过来的当前歌词行
 */
const DesktopLyrics = () => {
  const [payload, setPayload] = useState<DesktopLyricsPayload>({ text: "" });

  useEffect(() => {
    if (window.electron?.onDesktopLyricsUpdate) {
      return window.electron.onDesktopLyricsUpdate(setPayload);
    }
  }, []);

  const hasText = Boolean(payload.text);

  return (
    <div className="window-drag flex h-screen w-screen items-center justify-center overflow-hidden bg-transparent select-none">
      <div className="flex max-w-full flex-col items-center justify-center rounded-2xl bg-black/45 px-8 py-3 backdrop-blur-md">
        <div className="max-w-[680px] truncate text-center text-2xl font-bold text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.65)]">
          {hasText ? payload.text : "Biu 桌面歌词"}
        </div>
        {payload.translation && (
          <div className="mt-0.5 max-w-[680px] truncate text-center text-base text-white/85">{payload.translation}</div>
        )}
      </div>
    </div>
  );
};

export default DesktopLyrics;
