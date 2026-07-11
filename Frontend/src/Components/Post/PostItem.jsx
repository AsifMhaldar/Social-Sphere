import { useState } from "react";
import { Heart, MessageSquare, Share2 } from "lucide-react";
import { NavLink } from "react-router-dom";
import { useSelector } from "react-redux";
import CommentSection from "./CommentSection";
import ShareModal from "./ShareModal";

function timeAgo(date) {
  if (!date) return "";
  const seconds = Math.floor((Date.now() - date.getTime()) / 1000);
  if (seconds < 10) return "just now";
  if (seconds < 60) return `${seconds}s`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d`;
  return date.toLocaleDateString();
}

function generateAvatarDataUrl(name) {
  const initial = name?.[0]?.toUpperCase() || "U";
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='44' height='44'>
  <rect width='100%' height='100%' fill='%23f3f4f6'/>
  <text x='50%' y='50%' dy='.35em' text-anchor='middle'
  font-family='Inter' font-size='18' fill='%23374151'>${initial}</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export default function PostItem({ post, onLike }) {
  const currentUser = useSelector((s) => s.auth.user);

  const [comments, setComments] = useState([]);
  const [showComments, setShowComments] = useState(false);
  const [showShare, setShowShare] = useState(false);

  const username =
    post?.user?.firstName || post?.user?.username || "Unknown";

  const userId = post?.user?._id;
  const avatar = post?.user?.profilePic || generateAvatarDataUrl(username);

  const timeLabel = post?.createdAt ? timeAgo(new Date(post.createdAt)) : "";

  return (
    <article className="bg-white rounded-xl shadow-md overflow-hidden">
      {/* HEADER */}
      <div className="flex items-center gap-3 p-3">
        <img
          src={avatar}
          alt="avatar"
          className="w-10 h-10 rounded-full object-cover"
        />

        <div className="flex-1">
          {userId ? (
            <NavLink
              to={`/getUserProfile/${userId}`}
              className="font-semibold text-gray-900 hover:text-blue-600"
            >
              {username}
            </NavLink>
          ) : (
            <span className="font-semibold">{username}</span>
          )}
          <p className="text-xs text-gray-500">{timeLabel}</p>
        </div>
      </div>

      {/* MEDIA */}
      {post?.mediaUrl && (
        <div className="bg-black/5">
          {post.mediaType === "image" ? (
            <img
              src={post.mediaUrl}
              alt="post"
              className="w-full object-cover max-h-[70vh]"
            />
          ) : (
            <video
              src={post.mediaUrl}
              controls
              className="w-full object-contain max-h-[70vh]"
            />
          )}
        </div>
      )}

      {/* ACTIONS */}
      <div className="p-3">
        <div className="flex items-center gap-4 mb-2">
          <button onClick={onLike} className="flex items-center gap-2 cursor-pointer">
            <Heart
              className={`w-5 h-5 ${
                post?.isLiked ? "text-red-500 fill-red-500" : "text-gray-700"
              }`}
            />
            <span>{post?.likesCount ?? 0}</span>
          </button>

          <button
            onClick={() => setShowComments(!showComments)}
            className="flex items-center gap-2 cursor-pointer"
          >
            <MessageSquare className="w-5 h-5 text-gray-600" />
            <span>{comments.length}</span>
          </button>

          <button onClick={() => setShowShare(true)} className="cursor-pointer">
            <Share2 className="w-5 h-5 text-gray-600" />
          </button>
        </div>

        {/* CAPTION */}
        <p className="text-sm mb-3">
          <span className="font-semibold mr-2">{username}</span>
          {post?.caption}
        </p>

        {/* COMMENTS SECTION */}
        <CommentSection
          postId={post._id}
          comments={comments}
          setComments={setComments}
          showComments={showComments}
          currentUser={currentUser}
        />
      </div>

      {/* SHARE MODAL */}
      <ShareModal
        isOpen={showShare}
        onClose={() => setShowShare(false)}
        post={post}
        currentUser={currentUser}
      />
    </article>
  );
}
