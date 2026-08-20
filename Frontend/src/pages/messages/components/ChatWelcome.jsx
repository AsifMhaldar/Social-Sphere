export default function ChatWelcome({ isMobile, setSidebarOpen }) {
  return (
    <div className="flex-1 flex flex-col items-center justify-center px-6 relative overflow-hidden">
      {/* Decorative blobs */}
      <div className="absolute top-1/4 left-1/4 w-72 h-72 bg-gradient-to-br from-indigo-200/40 to-purple-200/40 rounded-full blur-3xl" />
      <div className="absolute bottom-1/4 right-1/4 w-72 h-72 bg-gradient-to-br from-fuchsia-200/30 to-indigo-200/40 rounded-full blur-3xl" />

      <div className="relative flex flex-col items-center text-center">
        <div className="relative mb-6">
          <div className="w-28 h-28 bg-gradient-to-br from-indigo-500 via-purple-500 to-fuchsia-500 rounded-full flex items-center justify-center shadow-2xl shadow-indigo-500/30">
            <svg
              className="w-14 h-14 text-white"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
              />
            </svg>
          </div>
          <span className="absolute -bottom-1 -right-1 w-7 h-7 bg-green-500 rounded-full border-4 border-white" />
        </div>

        <h3 className="text-2xl font-bold text-gray-800 mb-2">
          Your Messages
        </h3>
        <p className="text-gray-500 max-w-xs leading-relaxed mb-6">
          Select a conversation to start chatting, or pick a friend from the
          list to begin a new one.
        </p>

        {isMobile && (
          <button
            onClick={() => setSidebarOpen(true)}
            className="px-7 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-full font-semibold hover:from-indigo-700 hover:to-purple-700 active:scale-95 transition-all shadow-lg shadow-indigo-500/30"
          >
            View Conversations
          </button>
        )}
      </div>
    </div>
  );
}
