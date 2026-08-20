import { useCallback, useEffect, useRef, useState } from "react";
import {
  searchUsers,
  followUser,
  unfollowUser,
  cancelFollowRequest,
} from "../../../utils/postApi";
import { connectSocket } from "../../../utils/socket";

export default function useSearch() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [busyId, setBusyId] = useState(null);
  const timerRef = useRef(null);

  const runSearch = useCallback(async (q) => {
    const trimmed = q.trim();
    if (!trimmed) {
      setResults([]);
      setLoading(false);
      setError(null);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await searchUsers(trimmed);
      setResults(res.data.users || []);
    } catch (err) {
      setError(
        err.response?.data?.message || err.message || "Failed to search users"
      );
      setResults([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => runSearch(query), 300);
    return () => clearTimeout(timerRef.current);
  }, [query, runSearch]);

  const handleFollowToggle = useCallback(
    async (user) => {
      if (!user || busyId) return;
      const wasFollowing = Boolean(user.isFollowing);
      const wasPending = Boolean(user.followRequestPending);
      setBusyId(user._id);

      const patch = {
        isFollowing: false,
        followRequestPending: !wasFollowing && !wasPending,
      };

      setResults((prev) =>
        prev.map((u) => (u._id === user._id ? { ...u, ...patch } : u))
      );

      try {
        if (wasFollowing) await unfollowUser(user._id);
        else if (wasPending) await cancelFollowRequest(user._id);
        else await followUser(user._id);
      } catch {
        setResults((prev) =>
          prev.map((u) =>
            u._id === user._id
              ? {
                  ...u,
                  isFollowing: wasFollowing,
                  followRequestPending: wasPending,
                }
              : u
          )
        );
      } finally {
        setBusyId(null);
      }
    },
    [busyId]
  );

  useEffect(() => {
    const socket = connectSocket();
    if (!socket) return;

    const onResolved = ({ targetUserId, accepted }) => {
      const id = String(targetUserId);
      setResults((prev) =>
        prev.map((u) =>
          String(u._id) === id
            ? { ...u, isFollowing: Boolean(accepted), followRequestPending: false }
            : u
        )
      );
    };

    socket.on("followRequestResolved", onResolved);
    return () => socket.off("followRequestResolved", onResolved);
  }, []);

  return {
    query,
    setQuery,
    results,
    loading,
    error,
    busyId,
    handleFollowToggle,
  };
}
