import type { AxiosResponse } from "axios";

import axios from "axios";

export const geetestInterceptors = async (response: AxiosResponse) => {
  const v_voucher: string | undefined = response?.data?.data?.v_voucher;

  if (v_voucher) {
    const config = response.config;

    // 已带 gaia_vtoken 重试过仍返回风控凭证，避免重复弹验证
    if (config.params?.gaia_vtoken) {
      return response;
    }

    const { verifyRiskCaptcha } = await import("@/common/utils/risk-captcha");
    const gaia_vtoken = await verifyRiskCaptcha(v_voucher);

    if (gaia_vtoken) {
      config.params = { ...config.params, gaia_vtoken };

      // Cookie 加入 x-bili-gaia-vtoken
      await window.electron.setCookie("x-bili-gaia-vtoken", gaia_vtoken);

      return axios(config);
    }
  }

  return response;
};
