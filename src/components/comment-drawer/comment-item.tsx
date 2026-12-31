import { useState } from "react";

import { addToast, Button, Chip, Spinner } from "@heroui/react";
import { RiChat3Line, RiThumbUpLine } from "@remixicon/react";
import moment from "moment";

import type { ReplyContent, ReplyItem } from "@/service/reply-wbi-main";

import { formatNumber } from "@/common/utils/number";
import Image from "@/components/image";
import { getReplyReply } from "@/service/reply-reply";

const formatReplyTime = (seconds?: number) => {
  if (!seconds) return "";
  const target = moment.unix(seconds);
  const now = moment();
  if (target.isAfter(now.clone().subtract(1, "minute"))) return "刚刚";
  if (target.isAfter(now.clone().subtract(1, "hour"))) return `${now.diff(target, "minute")} 分钟前`;
  if (target.isAfter(now.clone().subtract(1, "day"))) return `${now.diff(target, "hour")} 小时前`;
  if (target.isSame(now, "year")) return target.format("MM-DD HH:mm");
  return target.format("YYYY-MM-DD");
};

const ReplyMessage = ({ content }: { content: ReplyContent }) => {
  const { message = "", emote, pictures } = content || {};
  const parts = emote ? message.split(/(\[[^\]]+\])/g) : null;

  return (
    <>
      <div className="text-sm leading-relaxed break-words whitespace-pre-wrap">
        {parts
          ? parts.map((part, index) => {
              const emoteItem = emote?.[part];
              if (emoteItem?.url) {
                return (
                  <img
                    key={index}
                    src={emoteItem.url}
                    alt={part}
                    className="mx-0.5 inline-block h-5 w-auto align-text-bottom"
                  />
                );
              }
              return <span key={index}>{part}</span>;
            })
          : message}
      </div>
      {Boolean(pictures?.length) && (
        <div className="mt-1.5 flex flex-wrap gap-1.5">
          {pictures?.map(pic => (
            <Image key={pic.img_src} removeWrapper src={pic.img_src} className="max-h-32 rounded-md object-cover" />
          ))}
        </div>
      )}
    </>
  );
};

const SubReplyItem = ({ reply, upMid }: { reply: ReplyItem; upMid?: number }) => {
  const isUp = Boolean(upMid) && String(reply.member?.mid) === String(upMid);

  return (
    <div className="flex gap-2">
      <Image
        removeWrapper
        radius="full"
        src={reply.member?.avatar}
        width={20}
        height={20}
        params="40w_40h_1c.webp"
        className="mt-0.5 flex-none object-cover"
      />
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1">
          <span className="text-default-500 truncate text-xs font-medium">{reply.member?.uname || "未知用户"}</span>
          {isUp && (
            <Chip size="sm" color="primary" variant="flat" className="h-4 px-1 text-[10px]">
              UP
            </Chip>
          )}
        </div>
        <ReplyMessage content={reply.content} />
        <div className="text-default-400 mt-0.5 flex items-center gap-2 text-[11px]">
          <span>{formatReplyTime(reply.ctime)}</span>
          {reply.like > 0 && (
            <span className="flex items-center gap-0.5">
              <RiThumbUpLine size={11} />
              {formatNumber(reply.like)}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

interface Props {
  comment: ReplyItem;
  oid: number;
  upMid?: number;
  pinned?: boolean;
}

const CommentItem = ({ comment, oid, upMid, pinned }: Props) => {
  const [expanded, setExpanded] = useState(false);
  const [replies, setReplies] = useState<ReplyItem[]>([]);
  const [repliesLoading, setRepliesLoading] = useState(false);
  const [loadingMoreReplies, setLoadingMoreReplies] = useState(false);
  const [repliesLoaded, setRepliesLoaded] = useState(false);
  const [repliesEnd, setRepliesEnd] = useState(true);
  const [replyPage, setReplyPage] = useState(1);

  const previewReplies = comment.replies ?? [];
  const replyCount = comment.rcount || previewReplies.length;
  const isUp = Boolean(upMid) && String(comment.member?.mid) === String(upMid);

  const loadReplies = async (page: number) => {
    if (repliesLoading || loadingMoreReplies) return;

    if (page === 1) {
      setRepliesLoading(true);
    } else {
      setLoadingMoreReplies(true);
    }

    try {
      const res = await getReplyReply({ oid, root: comment.rpid, pn: page });
      if (res?.code !== 0) {
        addToast({ title: res?.message || "获取回复失败", color: "danger" });
        if (page === 1) {
          setRepliesLoaded(false);
          setExpanded(false);
        }
        return;
      }

      const data = res.data;
      const pageReplies = data?.replies ?? [];
      setReplies(prev => {
        if (page === 1) return pageReplies;
        const seen = new Set(prev.map(item => item.rpid));
        return [...prev, ...pageReplies.filter(item => !seen.has(item.rpid))];
      });

      const size = data?.page?.size || pageReplies.length || 10;
      const count = data?.page?.count ?? comment.rcount ?? 0;
      setReplyPage(page);
      setRepliesEnd(page * size >= count || pageReplies.length === 0);
    } catch {
      addToast({ title: "获取回复失败", color: "danger" });
      if (page === 1) {
        setRepliesLoaded(false);
        setExpanded(false);
      }
    } finally {
      setRepliesLoading(false);
      setLoadingMoreReplies(false);
    }
  };

  const handleToggleReplies = () => {
    if (expanded) {
      setExpanded(false);
      return;
    }
    setExpanded(true);
    if (!repliesLoaded) {
      setRepliesLoaded(true);
      void loadReplies(1);
    }
  };

  return (
    <div className="border-divider/40 border-b py-3 last:border-b-0">
      <div className="flex gap-2.5">
        <Image
          removeWrapper
          radius="full"
          src={comment.member?.avatar}
          width={36}
          height={36}
          params="72w_72h_1c.webp"
          className="mt-0.5 flex-none object-cover"
        />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1">
            {Boolean(pinned) && (
              <Chip size="sm" color="warning" variant="flat" className="h-4 px-1 text-[10px]">
                置顶
              </Chip>
            )}
            <span className="text-default-500 truncate text-sm font-medium">{comment.member?.uname || "未知用户"}</span>
            {isUp && (
              <Chip size="sm" color="primary" variant="flat" className="h-4 px-1 text-[10px]">
                UP
              </Chip>
            )}
          </div>
          <ReplyMessage content={comment.content} />
          <div className="mt-1.5 flex items-center justify-between text-xs">
            <span className="text-default-400">{formatReplyTime(comment.ctime)}</span>
            {comment.like > 0 && (
              <span className="text-default-400 flex items-center gap-1">
                <RiThumbUpLine size={13} />
                {formatNumber(comment.like)}
              </span>
            )}
          </div>

          {replyCount > 0 && (
            <div className="mt-2">
              {expanded ? (
                <div className="bg-default-100/60 space-y-2.5 rounded-md px-2.5 py-2">
                  {repliesLoading ? (
                    <div className="flex justify-center py-1">
                      <Spinner size="sm" />
                    </div>
                  ) : (
                    replies.map(reply => <SubReplyItem key={reply.rpid} reply={reply} upMid={upMid} />)
                  )}
                  {!repliesLoading && !repliesEnd && (
                    <Button
                      size="sm"
                      variant="light"
                      className="text-primary h-6 min-w-0 px-1 text-xs"
                      isDisabled={loadingMoreReplies}
                      onPress={() => loadReplies(replyPage + 1)}
                    >
                      {loadingMoreReplies ? "加载中..." : "加载更多回复"}
                    </Button>
                  )}
                  <div>
                    <Button
                      size="sm"
                      variant="light"
                      className="text-default-500 h-6 min-w-0 px-1 text-xs"
                      onPress={() => setExpanded(false)}
                    >
                      收起回复
                    </Button>
                  </div>
                </div>
              ) : (
                <>
                  {previewReplies.slice(0, 2).map(reply => (
                    <SubReplyItem key={reply.rpid} reply={reply} upMid={upMid} />
                  ))}
                  <Button
                    size="sm"
                    variant="light"
                    className="text-primary mt-1 h-6 min-w-0 justify-start px-0 text-xs"
                    startContent={<RiChat3Line size={13} />}
                    onPress={handleToggleReplies}
                  >
                    共 {formatNumber(replyCount)} 条回复
                  </Button>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CommentItem;
