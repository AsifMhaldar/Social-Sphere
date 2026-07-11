import { useRef } from "react";

// ── Message status tick indicator ──────────────────────────────
function MessageStatus({ status }) {
  switch (status) {
    case "sent":
      return <span className="text-[11px] text-gray-400">✓</span>;
    case "delivered":
      return <span className="text-[11px] text-gray-500">✓✓</span>;
    case "seen":
      return <span className="text-[11px] text-blue-500">✓✓</span>;
    case "failed":
      return <span className="text-[11px] text-red-500">! Failed</span>;
    default:
      return null;
  }
}

export default function MessageList({ messages, userId, formatMessageTime }) {
  const messagesEndRef = useRef(null);

  return (
    <div className="flex-1 overflow-y-auto p-6 bg-gray-50">
      <div className="space-y-4">
        {messages.map((msg, index) => {
          const isOwnMessage =
            msg.sender === userId || msg.sender?._id === userId;
          const showStatus = isOwnMessage && index === messages.length - 1;

          return (
            <div
              key={msg._id || index}
              className={`flex ${isOwnMessage ? "justify-end" : "justify-start"}`}
            >
              <div className={`max-w-[70%] ${isOwnMessage ? "order-2" : ""}`}>
                <div
                  className={`relative rounded-2xl px-4 py-2 ${
                    isOwnMessage
                      ? "bg-indigo-600 text-white rounded-br-none"
                      : "bg-white text-gray-800 rounded-bl-none shadow-sm border border-gray-200"
                  }`}
                >
                  <p className="text-sm break-words pr-12">{msg.text}</p>

                  {/* Time & status */}
                  <div
                    className={`absolute bottom-1 right-2 flex items-center gap-1 text-[10px] ${
                      isOwnMessage ? "text-indigo-200" : "text-gray-400"
                    }`}
                  >
                    <span>{formatMessageTime(msg.createdAt)}</span>
                    {isOwnMessage && (
                      <MessageStatus status={msg.status || "sent"} />
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>
    </div>
  );
}
