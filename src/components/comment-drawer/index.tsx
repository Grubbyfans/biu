import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { addToast, Button, Drawer, DrawerBody, DrawerContent, DrawerHeader, Spinner } from "@heroui/react";
import { RiCloseLine, RiRefreshLine } from "@remixicon/react";

import { formatNumber } from "@/common/utils/number";
import Empty from "@/components/empty";
import IconButton from "@/components/icon-button";
import { getReplyMain, type ReplyItem } from "@/service/reply-wbi-main";
import { useModalStore } from "@/store/modal";
import { usePlayList } from "@/store/play-list";
import { useUser } from "@/store/user";

import CommentItem from "./comment-item";

type SortMode = 2 | 3;

const mergeUnique = (prev: ReplyItem[], next: ReplyItem[]) => {
  const seen = new Set(prev.map(item => item.rpid));
  const result = [...prev];
  for (const item of next) {
    if (seen.has(item.rpid)) continue;
    seen.add(item.rpid);
    result.push(item);
  }
  return result;
};

const CommentDrawer = () => {
  const isOpen = useModalStore(s => s.isCommentDrawerOpen);
  const setOpen = useModalStore(s => s.setCommentDrawerOpen);
  const setLoginModalOpen = useModalStore(s => s.setLoginModalOpen);
  const user = useUser(s => s.user);
  const isLogin = Boolean(user?.isLogin);
  const playId = usePlayList(s => s.playId);
  const list = usePlayList(s => s.list);
  const playItem = useMemo(() => list.find(item => item.id === playId), [list, playId]);
  const oid = playItem?.type === "mv" && playItem?.aid ? Number(playItem.aid) : undefined;

  const [mode, setMode] = useState<SortMode>(3);
  const [comments, setComments] = useState<ReplyItem[]>([]);
  const [topComments, setTopComments] = useState<ReplyItem[]>([]);
  const [total, setTotal] = useState(0);
  const [nextOffset, setNextOffset] = useState("");
  const [isEnd, setIsEnd] = useState(true);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const requestIdRef = useRef(0);

  useEffect(() => {
    // 关闭状态不发起任何请求，只清空已加载的数据
    if (!isOpen) {
      requestIdRef.current += 1;
      setComments([]);
      setTopComments([]);
      setTotal(0);
      setNextOffset("");
      setIsEnd(true);
      setError("");
      setLoading(false);
      setLoadingMore(false);
      return;
    }

    if (!oid) {
      setError("当前播放内容不支持查看评论");
      return;
    }

    const requestId = ++requestIdRef.current;
    setComments([]);
    setTopComments([]);
    setTotal(0);
    setNextOffset("");
    setIsEnd(true);
    setError("");
    setLoading(true);

    getReplyMain({ oid, mode })
      .then(res => {
        if (requestId !== requestIdRef.current) return;
        if (res?.code !== 0) {
          setError(res?.message || "获取评论失败");
          return;
        }

        const data = res.data;
        const top = data?.top_replies?.length
          ? data.top_replies
          : [data?.top?.upper, data?.top?.admin, data?.top?.vote].filter((item): item is ReplyItem => Boolean(item));
        const offset = data?.cursor?.pagination_reply?.next_offset ?? "";

        setComments(mergeUnique([], data?.replies ?? []));
        setTopComments(mergeUnique([], top));
        setTotal(data?.cursor?.all_count ?? 0);
        setNextOffset(offset);
        setIsEnd(Boolean(data?.cursor?.is_end) || !offset);
      })
      .catch(() => {
        if (requestId !== requestIdRef.current) return;
        setError("获取评论失败，请稍后重试");
      })
      .finally(() => {
        if (requestId !== requestIdRef.current) return;
        setLoading(false);
      });
  }, [isOpen, oid, mode, reloadKey, isLogin]);

  const loadMore = useCallback(async () => {
    if (!oid || loading || loadingMore || isEnd || !nextOffset) return;
    const requestId = requestIdRef.current;
    setLoadingMore(true);

    try {
      const res = await getReplyMain({ oid, mode, offset: nextOffset });
      if (requestId !== requestIdRef.current) return;
      if (res?.code !== 0) {
        addToast({ title: res?.message || "加载评论失败", color: "danger" });
        return;
      }

      const data = res.data;
      const offset = data?.cursor?.pagination_reply?.next_offset ?? "";
      setComments(prev => mergeUnique(prev, data?.replies ?? []));
      setNextOffset(offset);
      setIsEnd(Boolean(data?.cursor?.is_end) || !offset);
    } catch {
      if (requestId !== requestIdRef.current) return;
      addToast({ title: "加载评论失败", color: "danger" });
    } finally {
      if (requestId === requestIdRef.current) {
        setLoadingMore(false);
      }
    }
  }, [oid, mode, loading, loadingMore, isEnd, nextOffset]);

  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const showGuestTip = !isLogin && total > comments.length;

  useEffect(() => {
    const node = sentinelRef.current;
    if (!node || isEnd || loading || loadingMore) return;

    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        loadMore();
      }
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, [isEnd, loading, loadingMore, loadMore]);

  const topSet = useMemo(() => new Set(topComments.map(item => item.rpid)), [topComments]);
  const mainComments = useMemo(() => comments.filter(item => !topSet.has(item.rpid)), [comments, topSet]);
  const isEmpty = !topComments.length && !comments.length;

  return (
    <Drawer
      radius="md"
      shadow="md"
      backdrop="transparent"
      size="sm"
      hideCloseButton
      disableAnimation
      isOpen={isOpen}
      onOpenChange={setOpen}
      classNames={{
        backdrop: "z-200 window-no-drag",
        wrapper: "z-200 window-no-drag",
        base: "data-[placement=right]:mb-22 w-[420px] max-w-[92vw]",
      }}
    >
      <DrawerContent>
        <DrawerHeader className="border-divider/40 flex flex-row items-center justify-between space-x-2 border-b px-4 py-3">
          <h3 className="flex items-center gap-1">
            评论
            {total > 0 && <span className="text-default-500 text-sm font-normal">({formatNumber(total)})</span>}
          </h3>
          <div className="flex items-center gap-1">
            <Button
              size="sm"
              radius="md"
              variant={mode === 3 ? "flat" : "light"}
              color={mode === 3 ? "primary" : "default"}
              onPress={() => setMode(3)}
            >
              最热
            </Button>
            <Button
              size="sm"
              radius="md"
              variant={mode === 2 ? "flat" : "light"}
              color={mode === 2 ? "primary" : "default"}
              onPress={() => setMode(2)}
            >
              最新
            </Button>
            <IconButton tooltip="关闭" onPress={() => setOpen(false)}>
              <RiCloseLine size={18} />
            </IconButton>
          </div>
        </DrawerHeader>
        <DrawerBody className="px-0 py-2">
          {loading ? (
            <div className="flex h-40 items-center justify-center">
              <Spinner size="sm" />
            </div>
          ) : error ? (
            <div className="text-default-500 flex flex-col items-center justify-center space-y-3 py-20 text-sm">
              <span>{error}</span>
              {Boolean(oid) && (
                <Button
                  size="sm"
                  variant="flat"
                  startContent={<RiRefreshLine size={14} />}
                  onPress={() => setReloadKey(key => key + 1)}
                >
                  重试
                </Button>
              )}
            </div>
          ) : isEmpty ? (
            <Empty title="暂无评论" />
          ) : (
            <div className="px-3">
              {topComments.map(comment => (
                <CommentItem key={comment.rpid} pinned comment={comment} oid={oid!} upMid={playItem?.ownerMid} />
              ))}
              {mainComments.map(comment => (
                <CommentItem key={comment.rpid} comment={comment} oid={oid!} upMid={playItem?.ownerMid} />
              ))}
              {!isEnd ? (
                <div ref={sentinelRef} className="flex min-h-12 items-center justify-center py-3">
                  {loadingMore && <Spinner size="sm" />}
                </div>
              ) : showGuestTip ? (
                <div className="flex flex-col items-center gap-2 py-4">
                  <span className="text-default-500 text-center text-xs">
                    游客模式仅可预览部分评论，登录后可查看全部 {formatNumber(total)} 条评论
                  </span>
                  <Button
                    size="sm"
                    variant="flat"
                    color="primary"
                    onPress={() => {
                      setOpen(false);
                      setLoginModalOpen(true);
                    }}
                  >
                    去登录
                  </Button>
                </div>
              ) : (
                <div className="text-default-400 py-3 text-center text-xs">没有更多评论了</div>
              )}
            </div>
          )}
        </DrawerBody>
      </DrawerContent>
    </Drawer>
  );
};

export default CommentDrawer;
