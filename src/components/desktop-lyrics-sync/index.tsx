import { useEffect, useMemo, useRef, useState } from "react";

import type { WebPlayerParams } from "@/service/web-player";

import { getLyricsByBili } from "@/components/lyrics/get-lyrics";
import { usePlayList } from "@/store/play-list";
import { usePlayProgress } from "@/store/play-progress";
import { useSettings } from "@/store/settings";
import { StoreNameMap } from "@shared/store";

type LyricLine = {
  time: number; // milliseconds
  text: string;
};

const timeTagPattern = /\[(\d{1,2}):(\d{1,2})(?:\.(\d{1,3}))?\]/g;

const parseLrc = (raw?: string | null): LyricLine[] => {
  if (!raw) return [];

  const result: LyricLine[] = [];
  const lines = raw.split(/\r?\n/);

  lines.forEach(line => {
    const text = line.replace(timeTagPattern, "").trim();
    if (!text) return;

    let match: RegExpExecArray | null;
    while ((match = timeTagPattern.exec(line)) !== null) {
      const minutes = Number(match[1]);
      const seconds = Number(match[2]);
      const millis = match[3] ? Number(match[3].padEnd(3, "0")) : 0;

      if (Number.isNaN(minutes) || Number.isNaN(seconds) || Number.isNaN(millis)) continue;

      const time = Math.max(0, minutes * 60 * 1000 + seconds * 1000 + millis);
      result.push({ time, text });
    }

    timeTagPattern.lastIndex = 0;
  });

  return result.toSorted((a, b) => a.time - b.time);
};

/**
 * 桌面歌词数据源
 * 挂载在主窗口 Layout 中：加载当前播放歌曲的歌词，
 * 根据播放进度计算当前行并同步到桌面歌词窗口
 */
const DesktopLyricsSync = () => {
  const desktopLyricsEnabled = useSettings(s => s.desktopLyricsEnabled);
  const playId = usePlayList(s => s.playId);
  const currentTime = usePlayProgress(s => s.currentTime);

  const [lines, setLines] = useState<LyricLine[]>([]);
  const [translations, setTranslations] = useState<LyricLine[]>([]);
  const [offset, setOffset] = useState(0);
  const lastSentRef = useRef<string>("");

  useEffect(() => {
    let canceled = false;
    setLines([]);
    setTranslations([]);
    setOffset(0);
    lastSentRef.current = "";

    const load = async () => {
      const playItem = usePlayList.getState().getPlayItem();
      const cid = playItem?.cid ? Number(playItem.cid) : NaN;
      if (!playItem || playItem.source === "local" || Number.isNaN(cid)) return;

      // 优先读缓存（与歌词组件同一份缓存，包含用户设置的偏移量）
      try {
        const store = await window.electron.getStore(StoreNameMap.LyricsCache);
        const cached = store?.[`${playItem.bvid}-${playItem.cid}`];
        if (canceled) return;
        if (cached?.lyrics) {
          setLines(parseLrc(cached.lyrics));
          if (cached.tLyrics) {
            setTranslations(parseLrc(cached.tLyrics));
          }
          setOffset(typeof cached.offset === "number" ? cached.offset : 0);
          return;
        }
      } catch {
        // 缓存读取失败则走网络
      }

      try {
        const params: WebPlayerParams = { cid };
        if (playItem.bvid) params.bvid = playItem.bvid;
        const aid = playItem.aid ? Number(playItem.aid) : undefined;
        if (aid && !Number.isNaN(aid)) params.aid = aid;

        const body = await getLyricsByBili(params);
        if (!canceled) {
          setLines(body ?? []);
        }
      } catch {
        // 忽略，桌面歌词保持空态
      }
    };

    void load();

    return () => {
      canceled = true;
    };
  }, [playId]);

  const translationMap = useMemo(() => {
    const map = new Map<number, string>();
    translations.forEach(item => {
      map.set(item.time, item.text);
    });
    return map;
  }, [translations]);

  const currentMs = currentTime * 1000 + offset;
  const activeIndex = useMemo(() => {
    if (!lines.length) return -1;
    for (let i = lines.length - 1; i >= 0; i -= 1) {
      if (currentMs >= lines[i].time) return i;
    }
    return 0;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lines, Math.floor(currentMs / 200)]);

  const activeLine = activeIndex >= 0 ? lines[activeIndex] : undefined;

  // 重新开启时允许立即重发当前行
  useEffect(() => {
    lastSentRef.current = "";
  }, [desktopLyricsEnabled]);

  useEffect(() => {
    if (!desktopLyricsEnabled) return;

    const text = activeLine?.text ?? "";
    const translation = activeLine ? translationMap.get(activeLine.time) : undefined;
    const key = `${text}|${translation ?? ""}`;
    if (key === lastSentRef.current) return;
    lastSentRef.current = key;

    window.electron?.syncDesktopLyrics?.({ text, translation });
  }, [activeLine, translationMap, desktopLyricsEnabled]);

  return null;
};

export default DesktopLyricsSync;
