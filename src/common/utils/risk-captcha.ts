import { addToast } from "@heroui/react";

interface RiskCaptchaOptions {
  businessSpmid?: string;
  language?: string;
  riskParams?: {
    v_voucher?: string;
    [key: string]: unknown;
  };
}

type UseCaptcha = (options: RiskCaptchaOptions) => Promise<string>;

declare global {
  interface Window {
    CaptchaLoader?: {
      load(): Promise<UseCaptcha>;
    };
  }
}

const CAPTCHA_LOADER_URL = "https://s1.hdslb.com/bfs/seed/jinkela/risk-captcha-sdk/CaptchaLoader.js";

let loaderPromise: Promise<UseCaptcha> | null = null;

const loadRiskCaptcha = () => {
  if (loaderPromise) return loaderPromise;

  loaderPromise = new Promise<UseCaptcha>((resolve, reject) => {
    const load = () => {
      const loader = window.CaptchaLoader;
      if (!loader) {
        loaderPromise = null;
        reject(new Error("风控验证组件加载失败"));
        return;
      }

      loader
        .load()
        .then(resolve)
        .catch(error => {
          loaderPromise = null;
          reject(error);
        });
    };

    if (window.CaptchaLoader) {
      load();
      return;
    }

    const script = document.createElement("script");
    script.src = CAPTCHA_LOADER_URL;
    script.async = true;
    script.onload = load;
    script.onerror = () => {
      loaderPromise = null;
      reject(new Error("风控验证组件加载失败"));
    };
    document.body.appendChild(script);
  });

  return loaderPromise;
};

// file:// 页面无法读写 .bilibili.com 的 Cookie，导致风控 SDK 读不到 bili_jct（csrf）。
// 验证期间临时让 document.cookie 返回应用 Cookie 里的 bili_jct。
const withCsrfCookie = async <T>(callback: () => Promise<T>): Promise<T> => {
  let csrf = "";

  try {
    csrf = (await window.electron.getCookie("bili_jct")) || "";
  } catch {
    // 忽略读取 Cookie 失败，按未登录处理
  }

  const descriptor = Object.getOwnPropertyDescriptor(Document.prototype, "cookie");
  if (!csrf || !descriptor?.get || !descriptor.set) {
    return callback();
  }

  const ownDescriptor = Object.getOwnPropertyDescriptor(document, "cookie");

  try {
    Object.defineProperty(document, "cookie", {
      configurable: true,
      get() {
        const raw = (descriptor.get!.call(document) as string) || "";
        if (raw.split(";").some(item => item.trim().startsWith("bili_jct="))) {
          return raw;
        }
        return raw ? `${raw}; bili_jct=${csrf}` : `bili_jct=${csrf}`;
      },
      set(value: string) {
        descriptor.set!.call(document, value);
      },
    });
  } catch {
    return callback();
  }

  try {
    return await callback();
  } finally {
    if (ownDescriptor) {
      Object.defineProperty(document, "cookie", ownDescriptor);
    } else {
      Reflect.deleteProperty(document, "cookie");
    }
  }
};

/**
 * 使用 B 站官方风控 SDK 完成验证码校验，返回 gaia_vtoken（grisk_id）
 *
 * @param v_voucher 接口返回的风控凭证
 */
export const verifyRiskCaptcha = async (v_voucher: string): Promise<string | null> => {
  try {
    const useCaptcha = await loadRiskCaptcha();
    const token = await withCsrfCookie(() =>
      useCaptcha({
        businessSpmid: "333.999.0.0",
        riskParams: { v_voucher },
      }),
    );

    return typeof token === "string" && token ? token : null;
  } catch (error) {
    const err = error as { name?: string; ecode?: string; message?: string } | null;

    if (err?.name === "cancel" || err?.ecode === "ECANCEL") {
      return null;
    }

    addToast({
      title: err?.message || "验证失败，请稍后重试",
      color: "danger",
    });
    return null;
  }
};
