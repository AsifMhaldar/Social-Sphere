import { useEffect, useRef, useState } from "react";
import Avatar from "./Avatar";

// ── Message status tick indicator ──────────────────────────────
function MessageStatus({ status }) {
  switch (status) {
    case "sent":
      return <span className="text-[10px] text-white/80" title="Sent">✓</span>;
    case "delivered":
      return <span className="text-[10px] text-white/90" title="Delivered">✓✓</span>;
    case "seen":
      return <span className="text-[10px] text-sky-300 font-bold" title="Seen">✓✓</span>;
    case "failed":
      return <span className="text-[10px] text-red-300">! Failed</span>;
    case "uploading":
      return <span className="text-[10px] text-white/70">...</span>;
    default:
      return null;
  }
}

function formatDateLabel(ts) {
  const d = new Date(ts);
  const today = new Date();
  if (d.toDateString() === today.toDateString()) return "Today";
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);
  if (d.toDateString() === yesterday.toDateString()) return "Yesterday";
  return d.toLocaleDateString([], {
    weekday: "long",
    month: "short",
    day: "numeric",
  });
}

const QUICK_REACTIONS = ["👍", "❤️", "😂", "😮", "😢", "😡"];

// ── Voice message bubble ──────────────────────────────────────
function VoiceMessage({ url, duration, isOwn }) {
  const audioRef = useRef(null);
  const [playing, setPlaying] = useState(false);

  const toggle = () => {
    if (!audioRef.current) return;
    if (playing) {
      audioRef.current.pause();
    } else {
      audioRef.current.play();
    }
  };

  const btnClass = isOwn
    ? "bg-white/25 hover:bg-white/35 text-white"
    : "bg-indigo-100 hover:bg-indigo-200 text-indigo-600";
  const barClass = isOwn ? "bg-white/70" : "bg-indigo-300";
  const timeClass = isOwn ? "text-white/80" : "text-gray-500";

  return (
    <div className="flex items-center gap-2.5 min-w-[170px] max-w-[240px] py-0.5">
      <button
        onClick={toggle}
        className={`w-9 h-9 shrink-0 rounded-full flex items-center justify-center transition-colors ${btnClass}`}
      >
        {playing ? (
          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
            <path d="M6 5h4v14H6zM14 5h4v14h-4z" />
          </svg>
        ) : (
          <svg className="w-4 h-4 -ml-0.5" fill="currentColor" viewBox="0 0 24 24">
            <path d="M8 5v14l11-7z" />
          </svg>
        )}
      </button>

      <div className="flex-1 flex items-center">
        {playing ? (
          <span className="flex items-center gap-0.5 h-4">
            <span className={`w-0.5 h-full rounded-full animate-pulse ${barClass}`} />
            <span className={`w-0.5 h-3/4 rounded-full animate-pulse ${barClass}`} />
            <span className={`w-0.5 h-full rounded-full animate-pulse ${barClass}`} />
          </span>
        ) : (
          <span className={`h-1 w-full rounded-full ${isOwn ? "bg-white/40" : "bg-gray-200"}`} />
        )}
      </div>

      <span className={`text-[11px] shrink-0 ${timeClass}`}>
        {Math.max(1, Math.round(duration || 0))}s
      </span>

      <audio
        ref={audioRef}
        src={url}
        preload="metadata"
        className="hidden"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => setPlaying(false)}
      />
    </div>
  );
}

// ── Post share bubble ─────────────────────────────────────────
function PostMessage({ post, onOpenLightbox }) {
  if (!post) {
    return <p className="text-sm italic opacity-80">📌 Shared post</p>;
  }
  return (
    <div className="max-w-[260px]">
      {post.mediaType === "video" ? (
        <video
          src={post.mediaUrl}
          controls
          className="max-w-full rounded-xl max-h-64 border border-black/5"
        />
      ) : (
        <img
          src={post.mediaUrl}
          alt="post"
          className="max-w-full rounded-xl max-h-64 object-cover cursor-pointer border border-black/5"
          onClick={() => onOpenLightbox(post.mediaUrl)}
        />
      )}
      {post.caption && (
        <p className="text-xs mt-1.5 line-clamp-2 break-words">{post.caption}</p>
      )}
      <p className="text-[10px] mt-1 uppercase tracking-widest opacity-60">
        📌 Shared post
      </p>
    </div>
  );
}

// ── Message bubble ────────────────────────────────────────────
function MessageBubble({ msg, isOwn, userId, onReact, onDelete, onOpenLightbox, formatMessageTime }) {
  const [hovered, setHovered] = useState(false);

  const isMe = (uid) => (uid?._id || uid) === userId;
  const reactions = msg.reactions || [];

  const grouped = {};
  reactions.forEach((r) => {
    grouped[r.emoji] = (grouped[r.emoji] || 0) + 1;
  });

  const myEmoji = reactions.find((r) => isMe(r.user))?.emoji;

  const isDeleted = msg.messageType === "deleted" || msg.deleted;

  const timeEl = (
    <span
      className={`shrink-0 text-[10px] ${
        isOwn ? "text-indigo-200" : "text-gray-400"
      }`}
    >
      {formatMessageTime(msg.createdAt)}
    </span>
  );

  const statusEl = isOwn && (
    <MessageStatus status={msg.status || "sent"} />
  );

  let content = null;
  let footer = null;

  if (isDeleted) {
    content = (
      <p className="text-sm italic opacity-60">
        {isOwn ? "You deleted this message" : "This message was deleted"}
      </p>
    );
  } else if (msg.messageType === "image") {
    content = (
      <div className="relative">
        <img
          src={msg.imageUrl}
          alt="photo"
          className="max-w-[260px] max-h-72 w-full object-cover rounded-xl cursor-pointer"
          onClick={() => onOpenLightbox(msg.imageUrl)}
        />
        {msg.status === "uploading" && (
          <div className="absolute inset-0 bg-black/40 rounded-xl flex items-center justify-center text-white text-xs font-medium">
            Uploading...
          </div>
        )}
      </div>
    );
    footer = (
      <div
        className={`flex items-center justify-end gap-1 mt-1.5 ${
          isOwn ? "text-white/80" : "text-gray-400"
        }`}
      >
        {timeEl}
        {statusEl}
      </div>
    );
  } else if (msg.messageType === "voice") {
    content = <VoiceMessage url={msg.audioUrl} duration={msg.duration} isOwn={isOwn} />;
    footer = (
      <div
        className={`flex items-center justify-end gap-1 mt-1.5 ${
          isOwn ? "text-white/80" : "text-gray-400"
        }`}
      >
        {timeEl}
        {statusEl}
      </div>
    );
  } else if (msg.messageType === "post") {
    content = <PostMessage post={msg.post} onOpenLightbox={onOpenLightbox} />;
    footer = (
      <div
        className={`flex items-center justify-end gap-1 mt-1.5 ${
          isOwn ? "text-white/80" : "text-gray-400"
        }`}
      >
        {timeEl}
        {statusEl}
      </div>
    );
  } else {
    content = (
      <div className="flex items-end gap-1.5">
        <p className="text-sm leading-relaxed break-words whitespace-pre-wrap">
          {msg.text}
        </p>
        <div className="flex items-center gap-0.5 shrink-0 mb-0.5">
          {timeEl}
          {statusEl}
        </div>
      </div>
    );
  }

  return (
    <div className="relative" onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}>
      <div
        className={`relative px-3.5 py-2.5 ${
          isOwn
            ? "bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-2xl rounded-br-sm shadow-md shadow-indigo-500/20"
            : "bg-white text-gray-800 rounded-2xl rounded-bl-sm shadow-sm border border-gray-100"
        }`}
      >
        {content}
        {footer}
      </div>

      {/* Hover actions */}
      <div
        className={`absolute -top-7 ${isOwn ? "right-0" : "left-0"} z-10 flex items-center gap-0.5 bg-white rounded-full shadow-lg border border-gray-100 px-1.5 py-1 transition-all duration-150 ${
          hovered ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
      >
        {QUICK_REACTIONS.map((emoji) => (
          <button
            key={emoji}
            onClick={() => onReact(msg._id, emoji)}
            className={`text-base leading-none px-1 hover:scale-125 transition-transform ${
              myEmoji === emoji ? "bg-indigo-100 rounded-full" : ""
            }`}
          >
            {emoji}
          </button>
        ))}
        {isOwn && (
          <button
            onClick={() => onDelete(msg._id)}
            className="text-gray-400 hover:text-red-500 px-1 transition-colors"
            title="Delete"
          >
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        )}
      </div>

      {/* Reaction chips */}
      {Object.keys(grouped).length > 0 && (
        <div className="flex flex-wrap gap-1 mt-1">
          {Object.entries(grouped).map(([emoji, count]) => (
            <button
              key={emoji}
              onClick={() => onReact(msg._id, emoji)}
              className={`px-1.5 py-0.5 rounded-full text-xs border shadow-sm transition-colors ${
                myEmoji === emoji
                  ? "bg-indigo-100 border-indigo-300"
                  : "bg-white border-gray-200 hover:bg-gray-50"
              }`}
            >
              {emoji} {count > 1 ? count : ""}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default function MessageList({
  user,
  messages,
  userId,
  formatMessageTime,
  onReact,
  onDelete,
}) {
  const messagesEndRef = useRef(null);
  const [lightboxUrl, setLightboxUrl] = useState(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages]);

  const getSenderId = (m) => m.sender?._id || m.sender;

  return (
    <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-4 bg-gradient-to-b from-slate-50 to-indigo-50/40">
      <div className="max-w-3xl mx-auto space-y-1">
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
            <div className="w-14 h-14 bg-white rounded-full shadow-md border border-gray-100 flex items-center justify-center mb-3">
              <svg
                className="w-7 h-7 text-indigo-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
            </div>
            <p className="text-gray-500 font-medium">No messages yet</p>
            <p className="text-sm text-gray-400 mt-1">Say hello to start the conversation</p>
          </div>
        )}

        {messages.map((msg, index) => {
          const isOwnMessage = getSenderId(msg) === userId;
          const next = messages[index + 1];
          const nextSender = next && getSenderId(next);
          const isLastInGroup = !nextSender || nextSender !== getSenderId(msg);
          const showAvatar = isLastInGroup;

          const showDaySeparator =
            index === 0 ||
            new Date(messages[index - 1].createdAt).toDateString() !==
              new Date(msg.createdAt).toDateString();

          return (
            <div key={msg._id || index}>
              {/* Date separator */}
              {showDaySeparator && (
                <div className="flex justify-center my-4">
                  <span className="text-[11px] font-medium text-gray-500 bg-white px-3 py-1 rounded-full shadow-sm border border-gray-100">
                    {formatDateLabel(msg.createdAt)}
                  </span>
                </div>
              )}

              {/* Message row */}
              <div
                className={`flex items-end gap-2 my-1 ${
                  isOwnMessage ? "justify-end" : "justify-start"
                }`}
              >
                {!isOwnMessage && (
                  <div className="w-7 shrink-0">
                    {showAvatar ? (
                      <Avatar user={msg.sender} size="w-7 h-7" textClass="text-xs" />
                    ) : null}
                  </div>
                )}

                <div
                  className={`flex flex-col max-w-[70%] sm:max-w-[60%] ${
                    isOwnMessage ? "items-end" : "items-start"
                  }`}
                >
                  <MessageBubble
                    msg={msg}
                    isOwn={isOwnMessage}
                    userId={userId}
                    onReact={onReact}
                    onDelete={onDelete}
                    onOpenLightbox={setLightboxUrl}
                    formatMessageTime={formatMessageTime}
                  />
                </div>

                {isOwnMessage && (
                  <div className="w-7 shrink-0">
                    {showAvatar ? (
                      <Avatar user={user} size="w-7 h-7" textClass="text-xs" />
                    ) : null}
                  </div>
                )}
              </div>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      {/* Image lightbox */}
      {lightboxUrl && (
        <div
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4 cursor-pointer"
          onClick={() => setLightboxUrl(null)}
        >
          <img
            src={lightboxUrl}
            alt="preview"
            className="max-h-[90vh] max-w-full rounded-lg object-contain"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
}
