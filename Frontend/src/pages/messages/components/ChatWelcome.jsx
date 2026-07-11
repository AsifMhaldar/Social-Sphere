export default function ChatWelcome({ isMobile, setSidebarOpen }) {
  return (
    <div className="flex-1 flex flex-col items-center justify-center text-gray-400">
      <div className="w-24 h-24 bg-gradient-to-r from-indigo-100 to-purple-100 rounded-full flex items-center justify-center mb-4">
        <svg
          className="w-12 h-12 text-indigo-400"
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
      <h3 className="text-xl font-semibold text-gray-600 mb-2">
        Your Messages
      </h3>
      <p className="text-gray-400 mb-4">
        Select a conversation to start chatting
      </p>
      {isMobile && (
        <button
          onClick={() => setSidebarOpen(true)}
          className="px-6 py-2.5 bg-indigo-600 text-white rounded-lg font-semibold hover:bg-indigo-700 transition-colors shadow-md"
        >
          View Conversations
        </button>
      )}
    </div>
  );
}
