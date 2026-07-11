export default function ChatSidebar({
  user,
  isMobile,
  sidebarOpen,
  activeTab,
  setActiveTab,
  searchQuery,
  setSearchQuery,
  conversations,
  filteredUsers,
  selectedUserId,
  unreadCounts,
  isUserOnline,
  formatMessageTime,
  openChatWithUser,
}) {
  return (
    <div
      className={`
        fixed md:relative z-40 h-full w-full md:w-80 bg-white shadow-xl
        transition-transform duration-300 ease-in-out
        ${isMobile ? (sidebarOpen ? "translate-x-0" : "-translate-x-full") : "translate-x-0"}
      `}
    >
      {/* Profile Header */}
      <div className="bg-gradient-to-r from-indigo-600 to-purple-600 p-6">
        <div className="flex items-center gap-4">
          <div className="relative">
            <div className="w-14 h-14 rounded-full bg-white text-indigo-600 flex items-center justify-center text-2xl font-bold shadow-lg">
              {user?.firstName?.charAt(0)}
            </div>
            <span className="absolute bottom-0 right-0 w-4 h-4 bg-green-500 rounded-full border-2 border-white" />
          </div>
          <div className="text-white">
            <h2 className="text-xl font-bold">
              {user?.firstName} {user?.lastName}
            </h2>
            <p className="text-sm text-indigo-100">{user?.email}</p>
          </div>
        </div>
      </div>

      {/* Search Bar */}
      <div className="p-4 border-b border-gray-200">
        <div className="relative">
          <input
            type="text"
            placeholder="Search users..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-gray-100 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all"
          />
          <svg
            className="absolute left-3 top-3 w-4 h-4 text-gray-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex p-2 gap-2 border-b border-gray-200">
        <button
          onClick={() => setActiveTab("inbox")}
          className={`flex-1 py-2.5 px-3 rounded-lg font-semibold text-sm transition-all ${
            activeTab === "inbox"
              ? "bg-indigo-600 text-white shadow-md"
              : "text-gray-600 hover:bg-gray-100"
          }`}
        >
          Chats
        </button>
        <button
          onClick={() => setActiveTab("users")}
          className={`flex-1 py-2.5 px-3 rounded-lg font-semibold text-sm transition-all ${
            activeTab === "users"
              ? "bg-indigo-600 text-white shadow-md"
              : "text-gray-600 hover:bg-gray-100"
          }`}
        >
          Users
        </button>
      </div>

      {/* List */}
      <div className="h-[calc(100vh-200px)] overflow-y-auto">
        {activeTab === "inbox" ? (
          conversations.length > 0 ? (
            conversations.map((conv) => {
              const friend = conv.members.find((m) => m._id !== user._id);
              const isSelected = selectedUserId === friend?._id;

              return (
                <div
                  key={conv._id}
                  onClick={(e) => openChatWithUser(friend, e)}
                  className={`flex items-center gap-3 p-4 cursor-pointer transition-all ${
                    isSelected && !isMobile
                      ? "bg-indigo-50 border-l-4 border-indigo-600"
                      : "hover:bg-gray-50 border-l-4 border-transparent"
                  }`}
                >
                  <div className="relative">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-r from-indigo-400 to-purple-400 text-white flex items-center justify-center font-semibold shadow-md">
                      {friend?.firstName?.charAt(0)}
                    </div>
                    {isUserOnline(friend?._id) && (
                      <span className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-green-500 rounded-full border-2 border-white" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-center">
                      <p className="font-semibold text-gray-800">
                        {friend?.firstName}
                      </p>
                      <p className="text-xs text-gray-400">
                        {conv.updatedAt ? formatMessageTime(conv.updatedAt) : ""}
                      </p>
                    </div>
                    <div className="flex justify-between items-center">
                      <p className="text-sm text-gray-500 truncate">
                        {conv.lastMessage || "No messages yet"}
                      </p>
                      {unreadCounts[conv._id] > 0 && (
                        <span className="bg-indigo-600 text-white text-xs px-2 py-0.5 rounded-full">
                          {unreadCounts[conv._id]}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-3">
                <svg
                  className="w-8 h-8 text-gray-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                  />
                </svg>
              </div>
              <p className="text-gray-500">No conversations yet</p>
              <p className="text-sm text-gray-400 mt-1">
                Start chatting with someone
              </p>
            </div>
          )
        ) : filteredUsers.length > 0 ? (
          filteredUsers.map((u) => (
            <div
              key={u._id}
              className="flex items-center gap-3 p-4 cursor-pointer hover:bg-gray-50 transition-colors border-b border-gray-100"
            >
              <div
                className="flex-1 flex items-center gap-3"
                onClick={(e) => openChatWithUser(u, e)}
              >
                <div className="relative">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-r from-indigo-400 to-purple-400 text-white flex items-center justify-center font-semibold shadow-md">
                    {u.firstName?.charAt(0)}
                  </div>
                  {isUserOnline(u._id) && (
                    <span className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-green-500 rounded-full border-2 border-white" />
                  )}
                </div>
                <div className="flex-1">
                  <p className="font-semibold text-gray-800">
                    {u.firstName} {u.lastName}
                  </p>
                  <p className="text-sm text-gray-500">{u.email}</p>
                </div>
              </div>
              <button
                onClick={(e) => openChatWithUser(u, e)}
                className="px-3 py-1.5 text-sm bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
              >
                Chat
              </button>
            </div>
          ))
        ) : (
          <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-3">
              <svg
                className="w-8 h-8 text-gray-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"
                />
              </svg>
            </div>
            <p className="text-gray-500">No users found</p>
          </div>
        )}
      </div>
    </div>
  );
}
