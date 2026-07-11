export default function ChatHeader({
  isMobile,
  goBackToSidebar,
  currentChatFriend,
  typingUser,
  isUserOnline,
  startCall,
}) {
  return (
    <div className="bg-white border-b border-gray-200 px-6 py-4 shadow-sm">
      <div className="flex items-center gap-4">
        {/* Back button — mobile only */}
        {isMobile && (
          <button
            onClick={goBackToSidebar}
            className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center hover:bg-gray-200 transition-colors"
          >
            <svg
              className="w-4 h-4 text-gray-600"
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

        {/* Avatar */}
        <div className="relative">
          <div className="w-10 h-10 rounded-full bg-gradient-to-r from-indigo-500 to-purple-500 text-white flex items-center justify-center font-semibold shadow-md">
            {currentChatFriend?.firstName?.charAt(0)}
          </div>
          {isUserOnline(currentChatFriend?._id) && (
            <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white" />
          )}
        </div>

        {/* Name & status */}
        <div className="flex-1">
          <h2 className="font-bold text-gray-800">
            {currentChatFriend?.firstName} {currentChatFriend?.lastName}
          </h2>
          <p className="text-xs text-gray-500">
            {typingUser === currentChatFriend?._id ? (
              <span className="text-indigo-600">Typing...</span>
            ) : isUserOnline(currentChatFriend?._id) ? (
              <span className="text-green-600">● Online</span>
            ) : (
              <span className="text-gray-400">○ Offline</span>
            )}
          </p>
        </div>

        {/* Call buttons */}
        <div className="flex gap-3">
          <button
            onClick={() => startCall("audio")}
            className="p-2 text-gray-600 hover:text-indigo-600 hover:bg-gray-100 rounded-full transition-all"
            title="Audio Call"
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
            className="p-2 text-gray-600 hover:text-indigo-600 hover:bg-gray-100 rounded-full transition-all"
            title="Video Call"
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
        </div>
      </div>
    </div>
  );
}
