import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { Search as SearchIcon } from "lucide-react";

import useSearch from "./hooks/useSearch";
import Sidebar from "../home/components/Sidebar";
import BottomNav from "../home/components/BottomNav";
import { buildNavItems, buildBottomNavItems } from "../home/navItems";
import FollowButton from "../../components/FollowButton";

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
          <p className="text-xs text-gray-500 truncate">
            {user.bio || "SocialSphere member"}
          </p>
        </div>
      </button>
      <FollowButton user={user} busy={busy} onClick={() => onFollow(user)} />
    </div>
  );
}

export default function Search() {
  const user = useSelector((s) => s.auth.user);
  const {
    query,
    setQuery,
    results,
    loading,
    error,
    busyId,
    handleFollowToggle,
  } = useSearch();

  const navItems = buildNavItems(user?._id);
  const bottomNavItems = buildBottomNavItems(user?._id);
  const trimmed = query.trim();

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 flex">
      <Sidebar user={user} navItems={navItems} />

      <main className="flex-1 lg:ml-72">
        <div className="max-w-2xl mx-auto px-4 py-6 pb-20">
          <div className="flex items-center gap-2 mb-6">
            <SearchIcon className="w-6 h-6 text-blue-600" />
            <h1 className="text-2xl font-bold">Search</h1>
          </div>

          <div className="relative mb-6">
            <SearchIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search people by name..."
              className="w-full pl-12 pr-4 py-3 bg-white border border-gray-200 rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {loading ? (
            <div className="flex justify-center py-12">
              <div className="animate-spin rounded-full h-10 w-10 border-4 border-blue-200 border-t-blue-600" />
            </div>
          ) : error ? (
            <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl">
              {error}
            </div>
          ) : !trimmed ? (
            <div className="bg-white rounded-xl p-10 text-center shadow-sm text-gray-500">
              Search for people by their first or last name.
            </div>
          ) : results.length === 0 ? (
            <div className="bg-white rounded-xl p-10 text-center shadow-sm">
              <p className="text-gray-600">
                No people found for "{trimmed}"
              </p>
            </div>
          ) : (
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
              {results.map((u) => (
                <UserRow
                  key={u._id}
                  user={u}
                  busy={busyId === u._id}
                  onFollow={handleFollowToggle}
                />
              ))}
            </div>
          )}
        </div>
      </main>

      <BottomNav bottomNavItems={bottomNavItems} />
    </div>
  );
}
