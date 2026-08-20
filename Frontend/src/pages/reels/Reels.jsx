import { useState } from "react";
import { useSelector } from "react-redux";
import { Clapperboard } from "lucide-react";

import useReels from "./hooks/useReels";
import ReelItem from "./components/ReelItem";
import ReelCommentSheet from "./components/ReelCommentSheet";
import ShareModal from "../../Components/Post/ShareModal";
import Sidebar from "../home/components/Sidebar";
import BottomNav from "../home/components/BottomNav";
import { buildNavItems, buildBottomNavItems } from "../home/navItems";

export default function Reels() {
  const user = useSelector((s) => s.auth.user);
  const {
    reels,
    loading,
    loadingMore,
    hasMore,
    error,
    sentinelRef,
    handleLike,
    handleSave,
    handleFollow,
    refresh,
  } = useReels();

  const [commentReel, setCommentReel] = useState(null);
  const [shareReel, setShareReel] = useState(null);

  const navItems = buildNavItems(user?._id);
  const bottomNavItems = buildBottomNavItems(user?._id);

  return (
    <div className="min-h-screen bg-black text-gray-900 flex">
      <Sidebar user={user} navItems={navItems} />

      <main className="flex-1 lg:ml-72">
        <div className="h-screen overflow-y-auto snap-y snap-mandatory scrollbar-hide">
          {/* Reels label */}
          <div className="absolute top-3 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2 pointer-events-none">
            <Clapperboard className="w-5 h-5 text-white drop-shadow-lg" />
            <span className="text-white font-bold drop-shadow-lg">Reels</span>
          </div>

          {loading ? (
            <div className="h-screen flex items-center justify-center">
              <div className="animate-spin rounded-full h-12 w-12 border-4 border-white/20 border-t-white" />
            </div>
          ) : error ? (
            <div className="h-screen flex flex-col items-center justify-center gap-4 text-white px-8 text-center">
              <p>{error}</p>
              <button
                onClick={refresh}
                className="px-5 py-2 bg-white text-gray-900 rounded-full font-semibold cursor-pointer hover:bg-gray-200"
              >
                Retry
              </button>
            </div>
          ) : reels.length === 0 ? (
            <div className="h-screen flex flex-col items-center justify-center gap-4 text-white px-8 text-center">
              <Clapperboard className="w-16 h-16 text-white/40" />
              <h3 className="text-xl font-semibold">No reels yet</h3>
              <p className="text-white/70 text-sm max-w-xs">
                Upload a video from the Home feed and it will show up here.
              </p>
            </div>
          ) : (
            reels.map((reel) => (
              <ReelItem
                key={reel._id}
                reel={reel}
                currentUser={user}
                commentOpen={commentReel?._id === reel._id}
                onOpenComments={setCommentReel}
                onLike={handleLike}
                onSave={handleSave}
                onFollow={handleFollow}
                onShare={setShareReel}
              />
            ))
          )}

          {/* Infinite scroll sentinel */}
          {reels.length > 0 && (
            <div ref={sentinelRef} className="h-2">
              {loadingMore && hasMore && (
                <div className="flex justify-center py-4">
                  <div className="animate-spin rounded-full h-8 w-8 border-4 border-white/20 border-t-white" />
                </div>
              )}
            </div>
          )}
        </div>
      </main>

      <BottomNav bottomNavItems={bottomNavItems} />

      {commentReel && (
        <ReelCommentSheet
          reel={commentReel}
          currentUser={user}
          onClose={() => setCommentReel(null)}
        />
      )}

      {shareReel && (
        <ShareModal
          isOpen={Boolean(shareReel)}
          onClose={() => setShareReel(null)}
          post={shareReel}
          currentUser={user}
        />
      )}
    </div>
  );
}
