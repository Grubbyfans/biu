import type {
  OnBeforeRequestListenerDetails,
  OnBeforeSendHeadersListenerDetails,
  OnHeadersReceivedListenerDetails,
} from "electron";

import httpCookie from "cookie";
import { session } from "electron";

import { UserAgent } from "./user-agent";

// 页面通过 file:// 加载时，脚本内以协议相对路径（如 //gcaptcha4.geetest.com/...）
// 发起的请求会被解析为 file://gcaptcha4.geetest.com/...，需要重定向回 https。
const REMOTE_FILE_HOST_SUFFIXES = [
  "bilibili.com",
  "hdslb.com",
  "biliapi.com",
  "biliapi.net",
  "geetest.com",
  "geevisit.com",
  "gsensebot.com",
];

const isRemoteFileHost = (hostname: string) =>
  REMOTE_FILE_HOST_SUFFIXES.some(suffix => hostname === suffix || hostname.endsWith(`.${suffix}`));

export function installWebRequestInterceptors() {
  const urls = ["http://*/*", "https://*/*"],
    origin = "https://www.bilibili.com",
    referer = "https://www.bilibili.com";

  // 处理 file:// 页面中协议相对 URL 被解析成 file://<host>/... 的请求
  const onBeforeRequestHandler = (
    details: OnBeforeRequestListenerDetails,
    callback: (response: { redirectURL?: string }) => void,
  ) => {
    const { url } = details;

    if (!url.startsWith("file://") || url.startsWith("file:///")) {
      callback({});
      return;
    }

    try {
      const parsed = new URL(url);
      if (!isRemoteFileHost(parsed.hostname)) {
        callback({});
        return;
      }

      callback({
        redirectURL: `https://${parsed.host}${parsed.pathname}${parsed.search}${parsed.hash}`,
      });
    } catch {
      callback({});
    }
  };

  const onBeforeSendHeadersHandler = async (
    details: OnBeforeSendHeadersListenerDetails,
    callback: (response: { requestHeaders?: Record<string, string> }) => void,
  ) => {
    const headers = details.requestHeaders || {};

    headers["Referer"] = referer;
    headers["Origin"] = origin; // 与响应注入的 Allow-Origin 保持一致
    headers["User-Agent"] = UserAgent;

    callback({ requestHeaders: headers });
  };

  // 新增：响应头拦截，重写 Set-Cookie 的 SameSite 与 Secure
  const onHeadersReceivedHandler = (
    details: OnHeadersReceivedListenerDetails,
    callback: (response: { responseHeaders?: Record<string, string | string[]> }) => void,
  ) => {
    const responseHeaders = details.responseHeaders || {};
    const setCookieKey = Object.keys(responseHeaders).find(k => k.toLowerCase() === "set-cookie");

    if (!setCookieKey) {
      callback({ responseHeaders });
      return;
    }

    const raw = responseHeaders[setCookieKey.toLowerCase()];
    const cookies = Array.isArray(raw) ? raw : typeof raw === "string" ? [raw] : [];

    const rewritten = cookies.map(cookie => {
      const setCookieObject = httpCookie.parseSetCookie(cookie);
      setCookieObject.sameSite = "none";
      setCookieObject.secure = true;

      return httpCookie.stringifySetCookie(setCookieObject);
    });

    responseHeaders[setCookieKey] = rewritten;
    callback({ responseHeaders });
  };

  session.defaultSession.webRequest.onBeforeRequest({ urls: ["file://*/*"] }, onBeforeRequestHandler);
  session.defaultSession.webRequest.onBeforeSendHeaders({ urls }, onBeforeSendHeadersHandler);
  session.defaultSession.webRequest.onHeadersReceived({ urls }, onHeadersReceivedHandler);
}
