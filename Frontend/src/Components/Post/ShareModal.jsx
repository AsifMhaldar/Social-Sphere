import React, { useState, useEffect } from "react";
import API from "../../utils/axiosClient";
import { getSocket } from "../../utils/socket";

export default function ShareModal({ isOpen, onClose, post, currentUser }) {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [sendingTo, setSendingTo] = useState(null);

  useEffect(() => {
    if (isOpen) {
      API.get("/profile/getAllProfiles")
        .then((res) => {
          setUsers(
            res.data.filter((u) => u._id !== currentUser?._id)
          );
        })
        .catch((err) => {
          console.error("Failed to load profiles", err);
        });
    }
  }, [isOpen, currentUser]);

  const handleShare = async (receiverId) => {
    try {
      setSendingTo(receiverId);

      const convoRes = await API.post("/chat/conversation", {
        receiverId,
      });

      const msgRes = await API.post("/chat/message", {
        conversationId: convoRes.data._id,
        postId: post._id,
      });

      const receiverMember = convoRes.data.members?.find(
        (m) => m?.toString?.() !== currentUser?._id?.toString?.()
      );

      getSocket()?.emit("sendMessage", {
        conversationId: convoRes.data._id,
        receiverId: receiverMember || receiverId,
        text: "",
        messageId: msgRes.data._id,
        messageType: "post",
        postId: post._id,
        post,
      });

      setTimeout(() => {
        setSendingTo(null);
        onClose();
      }, 800);
    } catch (err) {
      console.error("Share failed", err);
      setSendingTo(null);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/40 flex items-end justify-center z-50">
      <div className="bg-white w-full max-w-md rounded-t-2xl p-4">
        <div className="flex justify-between items-center mb-3">
          <h3 className="font-semibold text-gray-900">Share</h3>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700 cursor-pointer">
            ✕
          </button>
        </div>

        <input
          placeholder="Search..."
          className="w-full border px-3 py-2 rounded-lg mb-3"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <div className="max-h-80 overflow-y-auto space-y-2">
          {users
            .filter((u) =>
              u.firstName?.toLowerCase().includes(search.toLowerCase())
            )
            .map((u) => (
              <div
                key={u._id}
                className="flex justify-between items-center p-2 hover:bg-gray-100 rounded-lg"
              >
                <span className="text-gray-850 font-medium">{u.firstName}</span>

                <button
                  disabled={sendingTo === u._id}
                  onClick={() => handleShare(u._id)}
                  className="bg-blue-500 text-white px-3 py-1 rounded-full text-sm disabled:opacity-50 cursor-pointer hover:bg-blue-600 transition"
                >
                  {sendingTo === u._id ? "Sending..." : "Send"}
                </button>
              </div>
            ))}
        </div>
      </div>
    </div>
  );
}
