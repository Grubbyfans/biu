import { apiRequest } from "./request";

/**
 * 评论表情
 */
export interface ReplyEmote {
  url: string;
  width?: number;
  height?: number;
}

/**
 * 评论图片
 */
export interface ReplyPicture {
  img_src: string;
  img_width?: number;
  img_height?: number;
}

/**
 * 评论发布者信息
 */
export interface ReplyMember {
  mid: string;
  uname: string;
  avatar: string;
  level_info?: {
    current_level?: number;
  };
  vip?: {
    vipStatus?: number;
    vipType?: number;
  };
}

/**
 * 评论内容
 */
export interface ReplyContent {
  message: string;
  emote?: Record<string, ReplyEmote>;
  pictures?: ReplyPicture[];
}

/**
 * 单条评论
 */
export interface ReplyItem {
  rpid: number;
  oid: number;
  type: number;
  root: number;
  parent: number;
  dialog: number;
  like: number;
  ctime: number;
  member: ReplyMember;
  content: ReplyContent;
  replies: ReplyItem[] | null;
  rcount: number;
  is_up_top?: boolean;
}

/**
 * 评论游标
 */
export interface ReplyCursor {
  all_count: number;
  is_end: boolean;
  next: number;
  pagination_reply?: {
    next_offset?: string;
  };
}

/**
 * 评论 - 主楼列表（web端，WBI 签名）
 * GET https://api.bilibili.com/x/v2/reply/wbi/main
 */
export interface ReplyMainResponse {
  code: number;
  message: string;
  ttl: number;
  data: {
    cursor: ReplyCursor;
    replies: ReplyItem[] | null;
    top?: {
      upper?: ReplyItem;
      admin?: ReplyItem;
      vote?: ReplyItem;
    } | null;
    top_replies?: ReplyItem[] | null;
    upper?: {
      mid: number;
    } | null;
  };
}

export interface ReplyMainParams {
  /** 评论区类型，视频为 1 */
  type?: number;
  /** 评论区 id，视频为 aid */
  oid: number;
  /** 排序方式：2 时间 / 3 热度 */
  mode?: 2 | 3;
  /** 翻页偏移，首次不传 */
  offset?: string;
}

/**
 * 获取视频评论列表
 * 注：仅用于分页拉取，首页不传 offset
 */
export function getReplyMain({ type = 1, oid, mode = 3, offset }: ReplyMainParams) {
  return apiRequest.get<ReplyMainResponse>("/x/v2/reply/wbi/main", {
    params: {
      type,
      oid,
      mode,
      pagination_str: JSON.stringify({ offset: offset || "" }),
      plat: 1,
      web_location: 333.940381,
    },
    useWbi: true,
  });
}
