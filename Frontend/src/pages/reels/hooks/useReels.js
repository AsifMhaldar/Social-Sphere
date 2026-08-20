import { useCallback, useEffect, useRef, useState } from "react";
import {
  getReels,
  likePost,
  toggleSavePost,
  followUser,
  unfollowUser,
  cancelFollowRequest,
} from "../../../utils/postApi";
import { connectSocket } from "../../../utils/socket";

const PAGE_SIZE = 5;

export default function useReels() {
  const [reels, setReels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const [error, setError] = useState(null);
  const sentinelRef = useRef(null);
  const nextSkipRef = useRef(0);

  const fetchPage = useCallback(async (reset = false) => {
    if (reset) setLoading(true);
    else setLoadingMore(true);
    setError(null);
    try {
      const skip = reset ? 0 : nextSkipRef.current;
      const res = await getReels(skip, PAGE_SIZE);
      const { posts, hasMore: more, nextSkip: next } = res.data;
      nextSkipRef.current = next;
      setReels((prev) => {
        const existing = reset ? [] : prev;
        const seen = new Set(existing.map((r) => r._id));
        return [...existing, ...posts.filter((p) => !seen.has(p._id))];
      });
      setHasMore(more);
    } catch (err) {
      setError(
        err.response?.data?.message || err.message || "Failed to load reels"
      );
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, []);

  useEffect(() => {
    fetchPage(true);
  }, [fetchPage]);

  useEffect(() => {
    const el = sentinelRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !loadingMore) {
          fetchPage();
        }
      },
      { rootMargin: "300px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [hasMore, loadingMore, fetchPage]);

  const handleLike = useCallback(async (postId) => {
    setReels((prev) =>
      prev.map((r) =>
        r._id === postId
          ? {
              ...r,
              isLiked: !r.isLiked,
              likesCount: r.likesCount + (r.isLiked ? -1 : 1),
            }
          : r
      )
    );
    try {
      const res = await likePost(postId);
      setReels((prev) =>
        prev.map((r) =>
          r._id === postId
            ? { ...r, isLiked: res.data.liked, likesCount: res.data.likesCount }
            : r
        )
      );
    } catch {
      setReels((prev) =>
        prev.map((r) =>
          r._id === postId
            ? {
                ...r,
                isLiked: !r.isLiked,
                likesCount: r.likesCount + (r.isLiked ? -1 : 1),
              }
            : r
        )
      );
    }
  }, []);

  const handleSave = useCallback(async (postId) => {
    const before = (state) =>
      state.map((r) =>
        r._id === postId ? { ...r, isSaved: !r.isSaved } : r
      );
    setReels(before);
    try {
      const res = await toggleSavePost(postId);
      setReels((prev) =>
        prev.map((r) =>
          r._id === postId ? { ...r, isSaved: res.data.saved } : r
        )
      );
    } catch {
      setReels(before);
    }
  }, []);

  const handleFollow = useCallback(async (postId) => {
    const reel = reels.find((r) => r._id === postId);
    if (!reel?.user?._id) return;
    const wasFollowing = Boolean(reel.user.isFollowing);
    const wasPending = Boolean(reel.user.followRequestPending);

    const applyState = (following, pending) =>
      setReels((prev) =>
        prev.map((r) =>
          r._id === postId
            ? { ...r, user: { ...r.user, isFollowing: following, followRequestPending: pending } }
            : r
        )
      );

    if (wasFollowing) {
      applyState(false, false);
    } else if (wasPending) {
      applyState(false, false);
    } else {
      applyState(false, true);
    }

    try {
      if (wasFollowing) {
        await unfollowUser(reel.user._id);
      } else if (wasPending) {
        await cancelFollowRequest(reel.user._id);
      } else {
        await followUser(reel.user._id);
      }
    } catch {
      // revert to previous state
      setReels((prev) =>
        prev.map((r) =>
          r._id === postId
            ? { ...r, user: { ...r.user, isFollowing: wasFollowing, followRequestPending: wasPending } }
            : r
        )
      );
    }
  }, [reels]);

  // Live-update follow buttons when the target accepts/declines my request
  useEffect(() => {
    const socket = connectSocket();
    if (!socket) return;

    const onResolved = ({ targetUserId, accepted }) => {
      setReels((prev) =>
        prev.map((r) =>
          r.user?._id === targetUserId
            ? {
                ...r,
                user: {
                  ...r.user,
                  isFollowing: Boolean(accepted),
                  followRequestPending: false,
                },
              }
            : r
        )
      );
    };

    socket.on("followRequestResolved", onResolved);
    return () => socket.off("followRequestResolved", onResolved);
  }, []);

  return {
    reels,
    loading,
    loadingMore,
    hasMore,
    error,
    sentinelRef,
    handleLike,
    handleSave,
    handleFollow,
    refresh: () => fetchPage(true),
  };
}
