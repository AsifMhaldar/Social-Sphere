import { useNavigate } from "react-router-dom";
import Avatar from "./Avatar";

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
  const navigate = useNavigate();

  return (
    <div
      className={`
        fixed md:relative z-40 h-full w-full md:w-[340px] bg-white shadow-2xl
        transition-transform duration-300 ease-in-out
        ${isMobile ? (sidebarOpen ? "translate-x-0" : "-translate-x-full") : "translate-x-0"}
        border-r border-gray-200 flex flex-col
      `}
    >
      {/* Profile Header */}
      <div className="relative bg-gradient-to-br from-indigo-600 via-purple-600 to-fuchsia-600 px-5 py-6 overflow-hidden">
        <div className="absolute -top-10 -right-10 w-40 h-40 bg-white/10 rounded-full blur-2xl" />
        <div className="absolute -bottom-14 -left-6 w-44 h-44 bg-black/10 rounded-full blur-2xl" />
        {/* Back to feed */}
        <button
          onClick={() => navigate("/")}
          title="Back to feed"
          className="absolute top-3 right-3 w-8 h-8 flex items-center justify-center rounded-full bg-white/15 hover:bg-white/25 text-white transition-colors z-10"
        >
          <svg
            className="w-4 h-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M6 18L18 6M6 6l12 12"
            />
          </svg>
        </button>
        <div className="relative flex items-center gap-3">
          <Avatar
            user={user}
            online
            showStatus
            size="w-14 h-14"
            textClass="text-2xl"
          />
          <div className="min-w-0">
            <h2 className="text-lg font-bold text-white truncate">
              {user?.firstName} {user?.lastName}
            </h2>
            <p className="text-xs text-indigo-100 truncate">{user?.email}</p>
          </div>
        </div>
      </div>

      {/* Search Bar */}
      <div className="p-4 border-b border-gray-100">
        <div className="relative">
          <svg
            className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400"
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
          <input
            type="text"
            placeholder="Search users..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-11 pr-4 py-2.5 bg-gray-100 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all"
          />
        </div>
      </div>

      {/* Tabs */}
      <div className="flex p-3 gap-2 border-b border-gray-100">
        <button
          onClick={() => setActiveTab("inbox")}
          className={`flex-1 py-2 px-3 rounded-full font-semibold text-sm transition-all ${
            activeTab === "inbox"
              ? "bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-md"
              : "text-gray-600 hover:bg-gray-100"
          }`}
        >
          Chats
        </button>
        <button
          onClick={() => setActiveTab("users")}
          className={`flex-1 py-2 px-3 rounded-full font-semibold text-sm transition-all ${
            activeTab === "users"
              ? "bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-md"
              : "text-gray-600 hover:bg-gray-100"
          }`}
        >
          Users
        </button>
      </div>

      {/* List */}
      <div className="flex-1 overflow-y-auto">
        {activeTab === "inbox" ? (
          conversations.length > 0 ? (
            conversations.map((conv) => {
              const friend = conv.members.find((m) => m._id !== user._id);
              const isSelected = selectedUserId === friend?._id;
              const unread = unreadCounts[conv._id] || 0;

              return (
                <div
                  key={conv._id}
                  onClick={(e) => openChatWithUser(friend, e)}
                  className={`flex items-center gap-3 px-4 py-3.5 cursor-pointer transition-all group ${
                    isSelected && !isMobile
                      ? "bg-gradient-to-r from-indigo-50 to-purple-50 border-l-4 border-indigo-600"
                      : "hover:bg-gray-50 border-l-4 border-transparent"
                  }`}
                >
                  <Avatar
                    user={friend}
                    online={isUserOnline(friend?._id)}
                    showStatus
                    size="w-12 h-12"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-center gap-2">
                      <p
                        className={`font-semibold text-gray-800 truncate ${
                          unread > 0 ? "text-gray-900" : ""
                        }`}
                      >
                        {friend?.firstName} {friend?.lastName}
                      </p>
                      <p className="text-[11px] text-gray-400 shrink-0">
                        {conv.updatedAt ? formatMessageTime(conv.updatedAt) : ""}
                      </p>
                    </div>
                    <div className="flex justify-between items-center gap-2 mt-0.5">
                      <p
                        className={`text-sm truncate ${
                          unread > 0
                            ? "text-gray-800 font-medium"
                            : "text-gray-500"
                        }`}
                      >
                        {conv.lastMessage || "No messages yet"}
                      </p>
                      {unread > 0 && (
                        <span className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white text-[11px] px-2 py-0.5 rounded-full shrink-0 shadow-sm">
                          {unread}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
              <div className="w-16 h-16 bg-gradient-to-br from-indigo-100 to-purple-100 rounded-full flex items-center justify-center mb-3">
                <svg
                  className="w-8 h-8 text-indigo-400"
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
              <p className="text-gray-500 font-medium">No conversations yet</p>
              <p className="text-sm text-gray-400 mt-1">
                Start chatting with someone
              </p>
            </div>
          )
        ) : filteredUsers.length > 0 ? (
          filteredUsers.map((u) => (
            <div
              key={u._id}
              className="flex items-center gap-3 px-4 py-3 hover:bg-gray-50 transition-colors border-b border-gray-50"
            >
              <div
                className="flex-1 flex items-center gap-3 cursor-pointer min-w-0"
                onClick={(e) => openChatWithUser(u, e)}
              >
                <Avatar
                  user={u}
                  online={isUserOnline(u._id)}
                  showStatus
                  size="w-11 h-11"
                />
                <div className="min-w-0">
                  <p className="font-semibold text-gray-800 truncate">
                    {u.firstName} {u.lastName}
                  </p>
                  <p className="text-sm text-gray-500 truncate">{u.email}</p>
                </div>
              </div>
              <button
                onClick={(e) => openChatWithUser(u, e)}
                className="px-3 py-1.5 text-sm bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-full hover:from-indigo-700 hover:to-purple-700 transition-all shadow-sm shrink-0"
              >
                Chat
              </button>
            </div>
          ))
        ) : (
          <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
            <div className="w-16 h-16 bg-gradient-to-br from-indigo-100 to-purple-100 rounded-full flex items-center justify-center mb-3">
              <svg
                className="w-8 h-8 text-indigo-400"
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
            <p className="text-gray-500 font-medium">No users found</p>
          </div>
        )}
      </div>
    </div>
  );
}
