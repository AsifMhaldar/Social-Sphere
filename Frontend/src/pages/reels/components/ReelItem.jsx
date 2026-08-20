import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Heart,
  MessageCircle,
  Send,
  Bookmark,
  Volume2,
  VolumeX,
  Music2,
} from "lucide-react";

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

export default function ReelItem({
  reel,
  currentUser,
  commentOpen,
  onOpenComments,
  onLike,
  onSave,
  onFollow,
  onShare,
}) {
  const containerRef = useRef(null);
  const videoRef = useRef(null);
  const lastTapRef = useRef(0);
  const [muted, setMuted] = useState(true);
  const [playing, setPlaying] = useState(false);
  const [showBurst, setShowBurst] = useState(false);
  const [followPending, setFollowPending] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setPlaying(true);
            videoRef.current?.play().catch(() => {});
          } else {
            setPlaying(false);
            videoRef.current?.pause();
          }
        });
      },
      { threshold: [0.6] }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (commentOpen) {
      videoRef.current?.pause();
    } else if (playing) {
      videoRef.current?.play().catch(() => {});
    }
  }, [commentOpen, playing]);

  useEffect(() => {
    if (!showBurst) return;
    const t = setTimeout(() => setShowBurst(false), 700);
    return () => clearTimeout(t);
  }, [showBurst]);

  const handleContainerTap = () => {
    const now = Date.now();
    if (now - lastTapRef.current < 300) {
      lastTapRef.current = 0;
      if (!reel.isLiked) onLike(reel._id);
      setShowBurst(true);
    } else {
      lastTapRef.current = now;
    }
  };

  const handleFollowClick = async (e) => {
    e.stopPropagation();
    if (followPending) return;
    setFollowPending(true);
    await onFollow(reel._id);
    setFollowPending(false);
  };

  const isOwn = currentUser?._id === reel.user?._id;

  return (
    <div
      ref={containerRef}
      onClick={handleContainerTap}
      className="relative h-screen w-full snap-start overflow-hidden bg-black select-none"
    >
      <video
        ref={videoRef}
        src={reel.mediaUrl}
        loop
        playsInline
        muted={muted}
        preload="metadata"
        className="absolute inset-0 w-full h-full object-cover"
      />

      {/* Bottom gradient overlay */}
      <div className="absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-black/70 via-black/30 to-transparent pointer-events-none" />

      {/* Double-tap heart burst */}
      {showBurst && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none animate-heart-burst">
          <Heart className="w-28 h-28 text-red-500 fill-red-500" />
        </div>
      )}

      {/* Right action rail */}
      <div className="absolute right-3 bottom-24 flex flex-col items-center gap-6 z-10">
        <button
          onClick={(e) => {
            e.stopPropagation();
            onLike(reel._id);
          }}
          className="flex flex-col items-center gap-1 cursor-pointer"
        >
          <Heart
            className={`w-8 h-8 drop-shadow-lg transition ${
              reel.isLiked ? "text-red-500 fill-red-500" : "text-white"
            }`}
          />
          <span className="text-white text-xs font-medium drop-shadow-lg">
            {reel.likesCount ?? 0}
          </span>
        </button>

        <button
          onClick={(e) => {
            e.stopPropagation();
            onOpenComments(reel);
          }}
          className="flex flex-col items-center gap-1 cursor-pointer"
        >
          <MessageCircle className="w-8 h-8 text-white drop-shadow-lg" />
          <span className="text-white text-xs drop-shadow-lg">Comments</span>
        </button>

        <button
          onClick={(e) => {
            e.stopPropagation();
            onShare(reel);
          }}
          className="flex flex-col items-center gap-1 cursor-pointer"
        >
          <Send className="w-8 h-8 text-white drop-shadow-lg" />
          <span className="text-white text-xs drop-shadow-lg">Share</span>
        </button>

        <button
          onClick={(e) => {
            e.stopPropagation();
            onSave(reel._id);
          }}
          className="flex flex-col items-center gap-1 cursor-pointer"
        >
          <Bookmark
            className={`w-8 h-8 drop-shadow-lg transition ${
              reel.isSaved ? "text-yellow-400 fill-yellow-400" : "text-white"
            }`}
          />
          <span className="text-white text-xs drop-shadow-lg">
            {reel.isSaved ? "Saved" : "Save"}
          </span>
        </button>

        <button
          onClick={(e) => {
            e.stopPropagation();
            setMuted((m) => !m);
          }}
          className="flex flex-col items-center gap-1 cursor-pointer"
        >
          {muted ? (
            <VolumeX className="w-8 h-8 text-white drop-shadow-lg" />
          ) : (
            <Volume2 className="w-8 h-8 text-white drop-shadow-lg" />
          )}
          <span className="text-white text-xs drop-shadow-lg">
            {muted ? "Muted" : "Sound"}
          </span>
        </button>
      </div>

      {/* Bottom-left info */}
      <div className="absolute left-3 right-16 bottom-10 z-10">
        <div className="flex items-center gap-3 mb-2">
          <button
            onClick={(e) => {
              e.stopPropagation();
              if (reel.user?._id)
                navigate(`/getUserProfile/${reel.user._id}`);
            }}
            className="cursor-pointer"
          >
            {reel.user?.avatar ? (
              <img
                src={reel.user.avatar}
                alt="avatar"
                className="w-10 h-10 rounded-full object-cover border-2 border-white"
              />
            ) : (
              <div className="w-10 h-10 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 text-white flex items-center justify-center font-bold text-lg border-2 border-white">
                {reel.user?.username?.[0] || "U"}
              </div>
            )}
          </button>

          <button
            onClick={(e) => {
              e.stopPropagation();
              if (reel.user?._id)
                navigate(`/getUserProfile/${reel.user._id}`);
            }}
            className="text-white font-semibold text-sm drop-shadow-lg cursor-pointer"
          >
            {reel.user?.username || "Unknown"}
          </button>

          {!isOwn && (
            <button
              onClick={handleFollowClick}
              disabled={followPending}
              className={`ml-1 px-4 py-1.5 rounded-full text-sm font-semibold transition cursor-pointer disabled:opacity-50 ${
                reel.user?.isFollowing || reel.user?.followRequestPending
                  ? "bg-white/20 text-white"
                  : "bg-white text-gray-900 hover:bg-gray-200"
              }`}
            >
              {followPending
                ? "..."
                : reel.user?.isFollowing
                ? "Following"
                : reel.user?.followRequestPending
                ? "Requested"
                : "Follow"}
            </button>
          )}
        </div>

        <p className="text-white text-sm drop-shadow-lg mb-1 flex items-center gap-1.5">
          <Music2 className="w-4 h-4 shrink-0" />
          <span className="truncate">
            {reel.caption || `${reel.user?.username || "User"}'s reel`}
          </span>
        </p>
        <p className="text-white/70 text-xs drop-shadow-lg">
          {timeAgo(reel.createdAt)}
        </p>
      </div>
    </div>
  );
}
