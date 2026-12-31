import type { BrowserWindow } from "electron";

export interface IpcHandlerProps {
  getMainWindow: () => BrowserWindow | null;
}

export interface DesktopLyricsPayload {
  text: string;
  translation?: string;
}
