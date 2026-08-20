import { useCallback, useEffect, useRef, useState } from "react";
import { getExplorePosts, likePost } from "../../../utils/postApi";

const PAGE_SIZE = 30;

export default function useExplore() {
  const [type, setType] = useState("all");
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const [error, setError] = useState(null);
  const sentinelRef = useRef(null);
  const nextSkipRef = useRef(0);

  const fetchPage = useCallback(
    async (reset = false) => {
      if (reset) setLoading(true);
      else setLoadingMore(true);
      setError(null);
      try {
        const skip = reset ? 0 : nextSkipRef.current;
        const res = await getExplorePosts(skip, PAGE_SIZE, type);
        const { posts: newPosts, hasMore: more, nextSkip: next } = res.data;
        nextSkipRef.current = next;
        setPosts((prev) => {
          const existing = reset ? [] : prev;
          const seen = new Set(existing.map((p) => p._id));
          return [...existing, ...newPosts.filter((p) => !seen.has(p._id))];
        });
        setHasMore(more);
      } catch (err) {
        setError(
          err.response?.data?.message || err.message || "Failed to load explore"
        );
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    [type]
  );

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
      { rootMargin: "400px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [hasMore, loadingMore, fetchPage]);

  const selectType = useCallback((next) => {
    setType(next);
    nextSkipRef.current = 0;
  }, []);

  const handleLike = useCallback(async (postId) => {
    setPosts((prev) =>
      prev.map((p) =>
        p._id === postId
          ? { ...p, isLiked: !p.isLiked, likesCount: p.likesCount + (p.isLiked ? -1 : 1) }
          : p
      )
    );
    try {
      const res = await likePost(postId);
      setPosts((prev) =>
        prev.map((p) =>
          p._id === postId
            ? { ...p, isLiked: res.data.liked, likesCount: res.data.likesCount }
            : p
        )
      );
    } catch {
      setPosts((prev) =>
        prev.map((p) =>
          p._id === postId
            ? { ...p, isLiked: !p.isLiked, likesCount: p.likesCount + (p.isLiked ? -1 : 1) }
            : p
        )
      );
    }
  }, []);

  return {
    posts,
    loading,
    loadingMore,
    hasMore,
    error,
    sentinelRef,
    type,
    selectType,
    handleLike,
    refresh: () => fetchPage(true),
  };
}
