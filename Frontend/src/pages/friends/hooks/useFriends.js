import { useCallback, useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { useSearchParams } from "react-router-dom";
import {
  getFollowers,
  getFollowing,
  getSuggested,
  followUser,
  unfollowUser,
  cancelFollowRequest,
} from "../../../utils/postApi";
import { connectSocket } from "../../../utils/socket";

const TABS = ["followers", "following", "suggested"];

export default function useFriends() {
  const [searchParams, setSearchParams] = useSearchParams();
  const currentUser = useSelector((s) => s.auth.user);
  const userId = currentUser?._id;

  const paramTab = searchParams.get("tab");
  const initialTab = TABS.includes(paramTab) ? paramTab : "followers";

  const [activeTab, setActiveTab] = useState(initialTab);
  const [lists, setLists] = useState({
    followers: [],
    following: [],
    suggested: [],
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [busyId, setBusyId] = useState(null);

  useEffect(() => {
    if (TABS.includes(paramTab) && paramTab !== activeTab) {
      setActiveTab(paramTab);
    }
  }, [paramTab, activeTab]);

  const fetchTab = useCallback(
    async (tab) => {
      if (!userId) return;
      setLoading(true);
      setError(null);
      try {
        let result = [];
        if (tab === "suggested") {
          result = (await getSuggested()).data.suggestedUsers || [];
        } else if (tab === "followers") {
          result = (await getFollowers(userId)).data.followers || [];
        } else {
          result = (await getFollowing(userId)).data.following || [];
        }
        setLists((prev) => ({ ...prev, [tab]: result }));
      } catch (err) {
        setError(
          err.response?.data?.message || err.message || `Failed to load ${tab}`
        );
      } finally {
        setLoading(false);
      }
    },
    [userId]
  );

  useEffect(() => {
    if (userId) fetchTab(activeTab);
  }, [activeTab, userId, fetchTab]);

  const selectTab = useCallback(
    (tab) => {
      if (!TABS.includes(tab)) return;
      setActiveTab(tab);
      setSearchParams({ tab }, { replace: true });
    },
    [setSearchParams]
  );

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

      const applyPatch = () =>
        setLists((prev) => ({
          ...prev,
          [activeTab]: prev[activeTab].map((u) =>
            u._id === user._id ? { ...u, ...patch } : u
          ),
        }));

      applyPatch();

      try {
        if (wasFollowing) await unfollowUser(user._id);
        else if (wasPending) await cancelFollowRequest(user._id);
        else await followUser(user._id);

        if (activeTab === "following" || activeTab === "suggested") {
          setLists((prev) => ({
            ...prev,
            [activeTab]: prev[activeTab].filter((u) => u._id !== user._id),
          }));
        }
      } catch {
        setLists((prev) => ({
          ...prev,
          [activeTab]: prev[activeTab].map((u) =>
            u._id === user._id
              ? {
                  ...u,
                  isFollowing: wasFollowing,
                  followRequestPending: wasPending,
                }
              : u
          ),
        }));
      } finally {
        setBusyId(null);
      }
    },
    [activeTab, busyId]
  );

  useEffect(() => {
    const socket = connectSocket();
    if (!socket) return;

    const onResolved = ({ targetUserId, accepted }) => {
      const id = String(targetUserId);
      setLists((prev) => ({
        followers: prev.followers.map((u) =>
          String(u._id) === id
            ? { ...u, isFollowing: Boolean(accepted), followRequestPending: false }
            : u
        ),
        following: prev.following.map((u) =>
          String(u._id) === id
            ? { ...u, isFollowing: Boolean(accepted), followRequestPending: false }
            : u
        ),
        suggested: prev.suggested.map((u) =>
          String(u._id) === id
            ? { ...u, isFollowing: Boolean(accepted), followRequestPending: false }
            : u
        ),
      }));
    };

    socket.on("followRequestResolved", onResolved);
    return () => socket.off("followRequestResolved", onResolved);
  }, []);

  return {
    activeTab,
    selectTab,
    lists,
    loading,
    error,
    busyId,
    handleFollowToggle,
    refresh: () => fetchTab(activeTab),
  };
}
