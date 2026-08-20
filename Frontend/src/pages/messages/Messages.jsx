import { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useCall } from "../../context/callContext";
import { setUser } from "../../authSlice";
import { blockUser, unblockUser } from "../../utils/chatApi";

import { useResponsive }    from "./hooks/useResponsive";
import { useMessagesData }  from "./hooks/useMessagesData";
import { useChat }          from "./hooks/useChat";

import ChatSidebar       from "./components/ChatSidebar";
import ChatHeader        from "./components/ChatHeader";
import MessageList       from "./components/MessageList";
import MessageInput      from "./components/MessageInput";
import ChatWelcome       from "./components/ChatWelcome";

export default function Messages() {
  const user = useSelector((state) => state.auth.user);
  const dispatch = useDispatch();
  const { startCall } = useCall();

  // ── UI state ──────────────────────────────────────────────
  const [activeTab, setActiveTab]       = useState("inbox");
  const [searchQuery, setSearchQuery]   = useState("");
  const [currentChat, setCurrentChat]   = useState(null);

  // ── Hooks ─────────────────────────────────────────────────
  const { isMobile, sidebarOpen, setSidebarOpen } = useResponsive();

  const {
    users,
    conversations,
    messages,
    setMessages,
    onlineUsers,
    typingUser,
    unreadCounts,
    setUnreadCounts,
  } = useMessagesData(user?._id, currentChat?._id);

  const {
    selectedUserId,
    currentChatFriend,
    isUserOnline,
    formatMessageTime,
    blockedByOther,
    openChatWithUser,
    handleSend,
    handleSendImage,
    handleSendVoice,
    handleReaction,
    handleDelete,
    handleTyping,
  } = useChat({
    userId:            user?._id,
    isMobile,
    setSidebarOpen,
    setMessages,
    setUnreadCounts,
    onlineUsers,
    currentChat,
    setCurrentChat,
    messages,
  });

  // ── Derived ───────────────────────────────────────────────
  const filteredUsers = users.filter(
    (u) =>
      u.firstName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.email?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const isBlocked = user?.blocked?.some(
    (id) => String(id) === String(currentChatFriend?._id)
  );

  const isChatBlocked = isBlocked || blockedByOther;

  const handleToggleBlock = async () => {
    if (!currentChatFriend) return;
    try {
      const res = isBlocked
        ? await unblockUser(currentChatFriend._id)
        : await blockUser(currentChatFriend._id);
      dispatch(setUser({ ...user, blocked: res.data.blocked }));
    } catch (err) {
      console.error("Block toggle failed", err);
    }
  };

  // ── Render ────────────────────────────────────────────────
  return (
    <div className="flex h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50">

      {/* Left Sidebar */}
      <ChatSidebar
        user={user}
        isMobile={isMobile}
        sidebarOpen={sidebarOpen}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        conversations={conversations}
        filteredUsers={filteredUsers}
        selectedUserId={selectedUserId}
        unreadCounts={unreadCounts}
        isUserOnline={isUserOnline}
        formatMessageTime={formatMessageTime}
        openChatWithUser={openChatWithUser}
      />

      {/* Right Chat Area */}
      <div className={`flex-1 flex flex-col min-w-0 ${isMobile && sidebarOpen ? "hidden" : "flex"}`}>
        {currentChat ? (
          <>
            <ChatHeader
              isMobile={isMobile}
              goBackToSidebar={() => setSidebarOpen(true)}
              currentChatFriend={currentChatFriend}
              typingUser={typingUser}
              isUserOnline={isUserOnline}
              isBlocked={isChatBlocked}
              onToggleBlock={handleToggleBlock}
              startCall={(type) => startCall(currentChatFriend, type)}
            />
            {isBlocked && (
              <div className="bg-red-50 border-b border-red-200 px-4 py-2 text-sm text-red-700 flex items-center justify-between gap-3">
                <span className="font-medium">You have blocked this user.</span>
                <button
                  onClick={handleToggleBlock}
                  className="text-indigo-600 hover:text-indigo-800 font-semibold cursor-pointer"
                >
                  Unblock
                </button>
              </div>
            )}
            {blockedByOther && !isBlocked && (
              <div className="bg-gray-100 border-b border-gray-200 px-4 py-2 text-sm text-gray-600">
                You can't send messages to this user.
              </div>
            )}
            <MessageList
              user={user}
              messages={messages}
              userId={user._id}
              formatMessageTime={formatMessageTime}
              onReact={handleReaction}
              onDelete={handleDelete}
            />
            {isChatBlocked ? (
              <div className="px-4 py-4 text-center text-sm text-gray-500 bg-gray-50">
                {isBlocked
                  ? "You can't send messages to a user you've blocked."
                  : "This conversation is restricted."}
              </div>
            ) : (
              <MessageInput
                handleSend={handleSend}
                handleTyping={handleTyping}
                handleSendImage={handleSendImage}
                handleSendVoice={handleSendVoice}
              />
            )}
          </>
        ) : (
          <ChatWelcome isMobile={isMobile} setSidebarOpen={setSidebarOpen} />
        )}
      </div>
    </div>
  );
}
