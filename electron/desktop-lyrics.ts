import { BrowserWindow, screen } from "electron";
import isDev from "electron-is-dev";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let desktopLyrics: BrowserWindow | null = null;

const WIDTH = 720;
const HEIGHT = 96;

const createDesktopLyrics = () => {
  if (desktopLyrics && !desktopLyrics.isDestroyed()) {
    desktopLyrics.show();
    return;
  }

  desktopLyrics = new BrowserWindow({
    title: "Biu Desktop Lyrics",
    show: false,
    hasShadow: false,
    width: WIDTH,
    height: HEIGHT,
    resizable: false,
    roundedCorners: false,
    // 隐藏窗口标题栏和窗口按钮
    frame: false,
    transparent: true,
    titleBarOverlay: false,
    alwaysOnTop: true,
    skipTaskbar: true,
    // 不抢占焦点，避免打断输入
    focusable: false,
    webPreferences: {
      preload: path.join(__dirname, "preload.cjs"),
      webSecurity: true,
      contextIsolation: true,
      nodeIntegration: false,
      devTools: isDev,
    },
  });

  // 置顶到较高层级，避免被其他置顶窗口遮挡
  desktopLyrics.setAlwaysOnTop(true, "screen-saver");

  desktopLyrics.webContents.setWindowOpenHandler(() => {
    return { action: "deny" };
  });

  desktopLyrics.webContents.on("before-input-event", (event, input) => {
    if ((input.control || input.meta) && input.key.toLowerCase() === "r") {
      event.preventDefault();
    }
  });

  desktopLyrics.webContents.on("context-menu", e => {
    e.preventDefault();
  });

  const indexPath = path.resolve(__dirname, "../dist/web/index.html");
  desktopLyrics.loadFile(indexPath, { hash: "desktop-lyrics" });

  desktopLyrics.once("ready-to-show", () => {
    positionDesktopLyrics();
    desktopLyrics?.showInactive();
  });
};

/** 停靠到主屏幕工作区底部居中（任务栏上方） */
const positionDesktopLyrics = () => {
  if (!desktopLyrics || desktopLyrics.isDestroyed()) return;
  const { workArea } = screen.getPrimaryDisplay();
  const x = Math.round(workArea.x + (workArea.width - WIDTH) / 2);
  const y = Math.round(workArea.y + workArea.height - HEIGHT - 16);
  desktopLyrics.setPosition(x, y, false);
};

const destroyDesktopLyrics = () => {
  if (desktopLyrics) {
    if (!desktopLyrics.isDestroyed()) {
      desktopLyrics.destroy();
    }
    desktopLyrics = null;
  }
};

const isDesktopLyricsVisible = () =>
  Boolean(desktopLyrics && !desktopLyrics.isDestroyed() && desktopLyrics.isVisible());

export { desktopLyrics, createDesktopLyrics, destroyDesktopLyrics, isDesktopLyricsVisible, positionDesktopLyrics };
