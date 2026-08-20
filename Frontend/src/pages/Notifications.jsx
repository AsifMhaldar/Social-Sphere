import { useCallback, useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { Bell, UserPlus, UserCheck } from "lucide-react";

import { getNotifications, acceptFollowRequest, declineFollowRequest } from "../utils/postApi";
import { useNotifications } from "../context/notificationContext";
import Sidebar from "./home/components/Sidebar";
import BottomNav from "./home/components/BottomNav";
import { buildNavItems, buildBottomNavItems } from "./home/navItems";

function timeAgo(date) {
  if (!date) return "";
  const seconds = Math.floor((Date.now() - new Date(date).getTime()) / 1000);
  if (seconds < 60) return "just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(date).toLocaleDateString();
}

export default function Notifications() {
  const user = useSelector((s) => s.auth.user);
  const navigate = useNavigate();
  const { setPendingCount, refresh: refreshBadge } = useNotifications();

  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [busyId, setBusyId] = useState(null);

  const fetchNotifications = useCallback(async () => {
    setError(null);
    try {
      const res = await getNotifications();
      setNotifications(res.data.notifications || []);
      setPendingCount(res.data.pendingCount ?? 0);
    } catch (err) {
      setError(
        err.response?.data?.message || err.message || "Failed to load notifications"
      );
    } finally {
      setLoading(false);
    }
  }, [setPendingCount]);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  const handleAccept = async (actorId) => {
    setBusyId(actorId);
    try {
      await acceptFollowRequest(actorId);
      setNotifications((prev) =>
        prev.map((n) =>
          n.actor?._id === actorId && n.type === "follow_request"
            ? { ...n, status: "accepted" }
            : n
        )
      );
      refreshBadge();
    } catch {
      // keep row as-is
    } finally {
      setBusyId(null);
    }
  };

  const handleDecline = async (actorId) => {
    setBusyId(actorId);
    try {
      await declineFollowRequest(actorId);
      setNotifications((prev) =>
        prev.map((n) =>
          n.actor?._id === actorId && n.type === "follow_request"
            ? { ...n, status: "declined" }
            : n
        )
      );
      refreshBadge();
    } catch {
      // keep row as-is
    } finally {
      setBusyId(null);
    }
  };

  const pendingRequests = notifications.filter(
    (n) => n.type === "follow_request" && n.status === "pending"
  );
  const activity = notifications.filter(
    (n) => !(n.type === "follow_request" && n.status === "pending")
  );

  const navItems = buildNavItems(user?._id);
  const bottomNavItems = buildBottomNavItems(user?._id);

  const goToProfile = (id) => navigate(`/getUserProfile/${id}`);

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 flex">
      <Sidebar user={user} navItems={navItems} />

      <main className="flex-1 lg:ml-72">
        <div className="max-w-2xl mx-auto px-4 py-6">
          <div className="flex items-center gap-2 mb-6">
            <Bell className="w-6 h-6 text-blue-600" />
            <h1 className="text-2xl font-bold">Notifications</h1>
          </div>

          {loading ? (
            <div className="flex justify-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-200 border-t-blue-600" />
            </div>
          ) : error ? (
            <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl">
              {error}
            </div>
          ) : notifications.length === 0 ? (
            <div className="bg-white rounded-xl p-12 text-center shadow-sm">
              <Bell className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-800 mb-2">
                No notifications yet
              </h3>
              <p className="text-gray-500">
                Follow requests and updates will appear here.
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              {pendingRequests.length > 0 && (
                <section>
                  <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">
                    Follow Requests
                  </h2>
                  <div className="bg-white rounded-xl shadow-sm divide-y divide-gray-100">
                    {pendingRequests.map((n) => (
                      <div key={n._id} className="flex items-center gap-3 p-4">
                        <button onClick={() => goToProfile(n.actor?._id)} className="shrink-0 cursor-pointer">
                          {n.actor?.profilePic ? (
                            <img
                              src={n.actor.profilePic}
                              alt={n.actor.firstName}
                              className="w-11 h-11 rounded-full object-cover border border-gray-200"
                            />
                          ) : (
                            <div className="w-11 h-11 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 text-white flex items-center justify-center font-bold">
                              {n.actor?.firstName?.[0] || "U"}
                            </div>
                          )}
                        </button>
                        <div className="flex-1 min-w-0">
                          <button
                            onClick={() => goToProfile(n.actor?._id)}
                            className="font-semibold text-gray-900 hover:text-blue-600 cursor-pointer"
                          >
                            {n.actor?.firstName || "Unknown"}
                          </button>{" "}
                          <span className="text-gray-600 text-sm">
                            wants to follow you
                          </span>
                          <p className="text-xs text-gray-400">
                            {timeAgo(n.createdAt)}
                          </p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            disabled={busyId === n.actor?._id}
                            onClick={() => handleAccept(n.actor?._id)}
                            className="px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-full text-sm font-semibold disabled:opacity-50 cursor-pointer transition"
                          >
                            Accept
                          </button>
                          <button
                            disabled={busyId === n.actor?._id}
                            onClick={() => handleDecline(n.actor?._id)}
                            className="px-4 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-full text-sm font-semibold disabled:opacity-50 cursor-pointer transition"
                          >
                            Decline
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {activity.length > 0 && (
                <section>
                  <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">
                    Activity
                  </h2>
                  <div className="bg-white rounded-xl shadow-sm divide-y divide-gray-100">
                    {activity.map((n) => (
                      <div key={n._id} className="flex items-center gap-3 p-4">
                        <div className="w-9 h-9 rounded-full bg-green-100 flex items-center justify-center shrink-0">
                          <UserCheck className="w-5 h-5 text-green-600" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <span className="text-sm text-gray-700">
                            <button
                              onClick={() => goToProfile(n.actor?._id)}
                              className="font-semibold text-gray-900 hover:text-blue-600 cursor-pointer"
                            >
                              {n.actor?.firstName || "Someone"}
                            </button>{" "}
                            {n.type === "follow_accepted"
                              ? "accepted your follow request"
                              : n.status === "accepted"
                              ? "accepted your follow request"
                              : n.status === "declined"
                              ? "declined your follow request"
                              : "followed you"}
                          </span>
                          <p className="text-xs text-gray-400 mt-0.5">
                            {timeAgo(n.createdAt)}
                          </p>
                        </div>
                        {n.type === "follow_request" &&
                          n.status === "accepted" && (
                            <UserPlus className="w-5 h-5 text-green-600 shrink-0" />
                          )}
                      </div>
                    ))}
                  </div>
                </section>
              )}
            </div>
          )}
        </div>
      </main>

      <BottomNav bottomNavItems={bottomNavItems} />
    </div>
  );
}
