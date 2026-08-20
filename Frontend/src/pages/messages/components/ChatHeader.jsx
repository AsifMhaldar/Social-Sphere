import Avatar from "./Avatar";

export default function ChatHeader({
  isMobile,
  goBackToSidebar,
  currentChatFriend,
  typingUser,
  isUserOnline,
  isBlocked,
  onToggleBlock,
  startCall,
}) {
  const online = isUserOnline(currentChatFriend?._id);
  const isTyping = typingUser === currentChatFriend?._id;

  return (
    <div className="bg-white/80 backdrop-blur border-b border-gray-200 px-4 sm:px-6 py-3 shadow-sm">
      <div className="flex items-center gap-3">
        {/* Back button — mobile only */}
        {isMobile && (
          <button
            onClick={goBackToSidebar}
            className="w-9 h-9 bg-gray-100 rounded-full flex items-center justify-center hover:bg-gray-200 transition-colors"
          >
            <svg
              className="w-5 h-5 text-gray-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 19l-7-7 7-7"
              />
            </svg>
          </button>
        )}

        <Avatar
          user={currentChatFriend}
          online={online}
          showStatus
          size="w-11 h-11"
        />

        <div className="flex-1 min-w-0">
          <h2 className="font-bold text-gray-800 truncate">
            {currentChatFriend?.firstName} {currentChatFriend?.lastName}
          </h2>
          <p className="text-xs">
            {isTyping ? (
              <span className="text-indigo-600 font-medium flex items-center gap-1">
                <span className="typing-dot" />
                <span className="typing-dot" />
                <span className="typing-dot" />
                Typing...
              </span>
            ) : online ? (
              <span className="text-green-600 font-medium">● Online</span>
            ) : (
              <span className="text-gray-400">○ Offline</span>
            )}
          </p>
        </div>

        {/* Call + block buttons */}
        <div className="flex gap-2">
          {!isBlocked && (
            <>
              <button
                onClick={() => startCall("audio")}
                title="Audio Call"
                className="w-10 h-10 flex items-center justify-center text-gray-600 hover:text-indigo-600 hover:bg-indigo-50 rounded-full transition-all"
              >
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
                  />
                </svg>
              </button>
              <button
                onClick={() => startCall("video")}
                title="Video Call"
                className="w-10 h-10 flex items-center justify-center text-gray-600 hover:text-indigo-600 hover:bg-indigo-50 rounded-full transition-all"
              >
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"
                  />
                </svg>
              </button>
            </>
          )}
          <button
            onClick={onToggleBlock}
            title={isBlocked ? "Unblock user" : "Block user"}
            className={`w-10 h-10 flex items-center justify-center rounded-full transition-all ${
              isBlocked
                ? "bg-red-100 text-red-600"
                : "text-gray-600 hover:text-red-600 hover:bg-red-50"
            }`}
          >
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636"
              />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}
