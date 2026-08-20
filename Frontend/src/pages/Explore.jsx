import { useState } from "react";
import { useSelector } from "react-redux";
import { Compass, Play, X } from "lucide-react";

import useExplore from "./explore/hooks/useExplore";
import Sidebar from "./home/components/Sidebar";
import BottomNav from "./home/components/BottomNav";
import { buildNavItems, buildBottomNavItems } from "./home/navItems";
import PostItem from "../Components/Post/PostItem";

const TYPES = [
  { key: "all", label: "Posts" },
  { key: "video", label: "Reels" },
];

function ExploreCell({ post, onOpen }) {
  return (
    <button
      onClick={() => onOpen(post._id)}
      className="relative aspect-square overflow-hidden group cursor-pointer bg-gray-100"
    >
      {post.mediaType === "video" ? (
        <>
          <video
            src={post.mediaUrl}
            preload="metadata"
            muted
            playsInline
            className="w-full h-full object-cover"
          />
          <span className="absolute top-2 right-2 p-1 bg-black/50 rounded-full">
            <Play className="w-4 h-4 text-white fill-white" />
          </span>
        </>
      ) : (
        <img
          src={post.mediaUrl}
          alt="explore"
          loading="lazy"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
      )}
    </button>
  );
}

export default function Explore() {
  const user = useSelector((s) => s.auth.user);
  const {
    posts,
    loading,
    loadingMore,
    hasMore,
    error,
    sentinelRef,
    type,
    selectType,
    handleLike,
  } = useExplore();
  const [selectedId, setSelectedId] = useState(null);

  const navItems = buildNavItems(user?._id);
  const bottomNavItems = buildBottomNavItems(user?._id);

  const selectedPost = posts.find((p) => p._id === selectedId) || null;

  const handleSelectType = (key) => {
    setSelectedId(null);
    selectType(key);
  };

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 flex">
      <Sidebar user={user} navItems={navItems} />

      <main className="flex-1 lg:ml-72">
        <div className="max-w-4xl mx-auto px-4 py-6 pb-20">
          <div className="flex items-center gap-2 mb-6">
            <Compass className="w-6 h-6 text-blue-600" />
            <h1 className="text-2xl font-bold">Explore</h1>
          </div>

          <div className="flex gap-2 mb-4 border-b border-gray-200">
            {TYPES.map((t) => (
              <button
                key={t.key}
                onClick={() => handleSelectType(t.key)}
                className={`px-4 py-2 text-sm font-semibold border-b-2 -mb-px cursor-pointer transition-colors ${
                  type === t.key
                    ? "border-blue-600 text-blue-600"
                    : "border-transparent text-gray-500 hover:text-gray-800"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="flex justify-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-200 border-t-blue-600" />
            </div>
          ) : error ? (
            <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl">
              {error}
            </div>
          ) : posts.length === 0 ? (
            <div className="bg-white rounded-xl p-12 text-center shadow-sm">
              <Compass className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-800 mb-2">
                Nothing here yet
              </h3>
              <p className="text-gray-500">
                {type === "video"
                  ? "No reels yet — be the first to post one."
                  : "No posts yet — be the first to share something."}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-1">
              {posts.map((post) => (
                <ExploreCell key={post._id} post={post} onOpen={setSelectedId} />
              ))}
            </div>
          )}

          {loadingMore && (
            <div className="flex justify-center py-6">
              <div className="animate-spin rounded-full h-8 w-8 border-4 border-blue-200 border-t-blue-600" />
            </div>
          )}

          {hasMore && <div ref={sentinelRef} className="h-10" />}
        </div>
      </main>

      {selectedPost && (
        <div
          className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
          onClick={() => setSelectedId(null)}
        >
          <div
            className="relative w-full max-w-lg max-h-[90vh] overflow-y-auto bg-white rounded-2xl shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setSelectedId(null)}
              className="absolute top-3 right-3 z-10 p-2 bg-black/50 rounded-full text-white hover:bg-black/70 cursor-pointer"
              title="Close"
            >
              <X className="w-5 h-5" />
            </button>
            <PostItem post={selectedPost} onLike={() => handleLike(selectedPost._id)} />
          </div>
        </div>
      )}

      <BottomNav bottomNavItems={bottomNavItems} />
    </div>
  );
}
