import { useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { Users } from "lucide-react";

import useFriends from "./hooks/useFriends";
import Sidebar from "../home/components/Sidebar";
import BottomNav from "../home/components/BottomNav";
import { buildNavItems, buildBottomNavItems } from "../home/navItems";
import { useNotifications } from "../../context/notificationContext";
import FollowButton from "../../components/FollowButton";

const TABS = [
  { key: "followers", label: "Followers" },
  { key: "following", label: "Following" },
  { key: "suggested", label: "Suggested" },
];

const EMPTY_MESSAGES = {
  followers:
    "No followers yet — share your profile to grow your audience.",
  following:
    "You aren't following anyone yet — check back later.",
  suggested:
    "No suggestions right now. Check back later!",
};

function UserRow({ user, busy, onFollow }) {
  const navigate = useNavigate();
  const name = `${user.firstName || ""} ${user.lastName || ""}`.trim();

  return (
    <div className="flex items-center justify-between gap-3 p-4 border-b border-gray-100 hover:bg-gray-50">
      <button
        onClick={() => navigate(`/getUserProfile/${user._id}`)}
        className="flex items-center gap-3 flex-1 min-w-0 text-left cursor-pointer"
      >
        {user.profilePic ? (
          <img
            src={user.profilePic}
            className="w-11 h-11 rounded-full object-cover"
            alt="profile"
          />
        ) : (
          <div className="w-11 h-11 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full text-white flex items-center justify-center font-bold shrink-0">
            {(user.firstName?.[0] || "U").toUpperCase()}
          </div>
        )}
        <div className="min-w-0">
          <p className="text-sm font-semibold text-gray-900 truncate">
            {name || "Unknown"}
          </p>
          {user.bio ? (
            <p className="text-xs text-gray-500 truncate">{user.bio}</p>
          ) : (
            <p className="text-xs text-gray-400">View profile</p>
          )}
        </div>
      </button>
      <FollowButton
        user={user}
        busy={busy}
        onClick={() => onFollow(user)}
      />
    </div>
  );
}

export default function Friends() {
  const user = useSelector((s) => s.auth.user);
  const { pendingCount } = useNotifications();
  const {
    activeTab,
    selectTab,
    lists,
    loading,
    error,
    busyId,
    handleFollowToggle,
  } = useFriends();

  const navItems = buildNavItems(user?._id);
  const bottomNavItems = buildBottomNavItems(user?._id);

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 flex">
      <Sidebar user={user} navItems={navItems} />

      <main className="flex-1 lg:ml-72">
        <div className="max-w-2xl mx-auto px-4 py-6 pb-20">
          <div className="flex items-center gap-2 mb-6">
            <Users className="w-6 h-6 text-blue-600" />
            <h1 className="text-2xl font-bold">Friends</h1>
          </div>

          {pendingCount > 0 && (
            <Link
              to="/notifications"
              className="block mb-4 p-3 bg-blue-50 border border-blue-200 text-blue-700 rounded-xl hover:bg-blue-100 text-sm font-medium"
            >
              You have {pendingCount} follow request
              {pendingCount > 1 ? "s" : ""} pending — view
            </Link>
          )}

          <div className="flex gap-2 mb-4 border-b border-gray-200">
            {TABS.map((t) => (
              <button
                key={t.key}
                onClick={() => selectTab(t.key)}
                className={`px-4 py-2 text-sm font-semibold border-b-2 -mb-px cursor-pointer transition-colors ${
                  activeTab === t.key
                    ? "border-blue-600 text-blue-600"
                    : "border-transparent text-gray-500 hover:text-gray-800"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
            {loading ? (
              <div className="flex justify-center py-12">
                <div className="animate-spin rounded-full h-10 w-10 border-4 border-blue-200 border-t-blue-600" />
              </div>
            ) : error ? (
              <div className="p-6 text-center text-red-600">{error}</div>
            ) : lists[activeTab].length === 0 ? (
              <div className="p-10 text-center">
                <Users className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-600">{EMPTY_MESSAGES[activeTab]}</p>
              </div>
            ) : (
              lists[activeTab].map((u) => (
                <UserRow
                  key={u._id}
                  user={u}
                  busy={busyId === u._id}
                  onFollow={handleFollowToggle}
                />
              ))
            )}
          </div>
        </div>
      </main>

      <BottomNav bottomNavItems={bottomNavItems} />
    </div>
  );
}
