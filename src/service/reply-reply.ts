import type { ReplyItem } from "./reply-wbi-main";

import { apiRequest } from "./request";

/**
 * 评论 - 楼中楼（子评论）
 * GET https://api.bilibili.com/x/v2/reply/reply
 */
export interface ReplyReplyResponse {
  code: number;
  message: string;
  ttl: number;
  data: {
    page: {
      num: number;
      size: number;
      count: number;
    };
    replies: ReplyItem[] | null;
    root: ReplyItem;
  };
}

export interface ReplyReplyParams {
  /** 评论区类型，视频为 1 */
  type?: number;
  /** 评论区 id，视频为 aid */
  oid: number;
  /** 根评论 rpid */
  root: number;
  /** 页码，从 1 开始 */
  pn?: number;
  /** 每页数量 */
  ps?: number;
}

/**
 * 获取某条评论下的子评论
 */
export function getReplyReply({ type = 1, oid, root, pn = 1, ps = 10 }: ReplyReplyParams) {
  return apiRequest.get<ReplyReplyResponse>("/x/v2/reply/reply", {
    params: {
      type,
      oid,
      root,
      pn,
      ps,
      web_location: 333.940381,
    },
  });
}
