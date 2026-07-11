import { useState } from "react";
import { useSelector } from "react-redux";
import CallModal from "../../Components/VideoCall/CallModal.jsx";

import { useResponsive }    from "./hooks/useResponsive";
import { useMessagesData }  from "./hooks/useMessagesData";
import { useChat }          from "./hooks/useChat";

import ChatSidebar       from "./components/ChatSidebar";
import ChatHeader        from "./components/ChatHeader";
import MessageList       from "./components/MessageList";
import MessageInput      from "./components/MessageInput";
import ChatWelcome       from "./components/ChatWelcome";
import IncomingCallPopup from "./components/IncomingCallPopup";

export default function Messages() {
  const user = useSelector((state) => state.auth.user);

  // ── UI state ──────────────────────────────────────────────
  const [activeTab, setActiveTab]       = useState("inbox");
  const [searchQuery, setSearchQuery]   = useState("");
  const [selectedCallType, setSelectedCallType] = useState(null);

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
    incomingCall,
    setIncomingCall,
    callTypeIncoming,
    setCallTypeIncoming,
    showCallModal,
    setShowCallModal,
  } = useMessagesData(user?._id);

  const {
    currentChat,
    selectedUserId,
    currentChatFriend,
    isUserOnline,
    formatMessageTime,
    openChatWithUser,
    handleSend,
    handleTyping,
    startCall,
    acceptCall,
    rejectCall,
  } = useChat({
    userId:            user?._id,
    isMobile,
    setSidebarOpen,
    setMessages,
    setUnreadCounts,
    setSelectedCallType,
    setShowCallModal,
    setIncomingCall,
    callTypeIncoming,
    incomingCall,
    onlineUsers,
  });

  // ── Derived ───────────────────────────────────────────────
  const filteredUsers = users.filter(
    (u) =>
      u.firstName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.email?.toLowerCase().includes(searchQuery.toLowerCase())
  );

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
      <div className={`flex-1 flex flex-col bg-gray-50 ${isMobile && sidebarOpen ? "hidden" : "flex"}`}>
        {currentChat ? (
          <>
            <ChatHeader
              isMobile={isMobile}
              goBackToSidebar={() => setSidebarOpen(true)}
              currentChatFriend={currentChatFriend}
              typingUser={typingUser}
              isUserOnline={isUserOnline}
              startCall={startCall}
            />
            <MessageList
              messages={messages}
              userId={user._id}
              formatMessageTime={formatMessageTime}
            />
            <MessageInput
              handleSend={handleSend}
              handleTyping={handleTyping}
            />
          </>
        ) : (
          <ChatWelcome isMobile={isMobile} setSidebarOpen={setSidebarOpen} />
        )}
      </div>

      {/* Incoming Call Popup */}
      {incomingCall && (
        <IncomingCallPopup
          callTypeIncoming={callTypeIncoming}
          acceptCall={acceptCall}
          rejectCall={rejectCall}
        />
      )}

      {/* Call Modal */}
      {showCallModal && (
        <CallModal
          user={user}
          friend={incomingCall ? incomingCall.fromUserId : currentChatFriend}
          callType={incomingCall ? callTypeIncoming : selectedCallType}
          incomingOffer={incomingCall?.offer || null}
          isOpen={showCallModal}
          onClose={() => {
            setShowCallModal(false);
            setIncomingCall(null);
          }}
        />
      )}
    </div>
  );
}
