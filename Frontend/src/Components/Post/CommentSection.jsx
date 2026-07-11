import React, { useState, useEffect } from "react";
import API from "../../utils/axiosClient";

export default function CommentSection({
  postId,
  comments,
  setComments,
  showComments,
  currentUser,
}) {
  const [commentText, setCommentText] = useState("");
  const [loadingComments, setLoadingComments] = useState(false);

  const fetchComments = async () => {
    try {
      setLoadingComments(true);
      const res = await API.get(`/comments/${postId}`);
      setComments(res.data);
    } catch (err) {
      console.error("Failed to fetch comments");
    } finally {
      setLoadingComments(false);
    }
  };

  const handleCommentSubmit = async () => {
    if (!commentText.trim()) return;

    try {
      const res = await API.post(`/comments/${postId}`, {
        text: commentText.trim(),
      });
      setComments((prev) => [res.data, ...prev]);
      setCommentText("");
    } catch (err) {
      console.error("Comment failed");
    }
  };

  const handleDeleteComment = async (commentId) => {
    try {
      await API.delete(`/comments/${commentId}`);
      setComments((prev) => prev.filter((c) => c._id !== commentId));
    } catch (err) {
      console.error("Delete failed");
    }
  };

  useEffect(() => {
    if (showComments) {
      fetchComments();
    }
  }, [showComments]);

  if (!showComments) return null;

  return (
    <div className="border-t pt-3 space-y-3">
      {loadingComments ? (
        <p className="text-xs text-gray-400">Loading comments...</p>
      ) : comments.length === 0 ? (
        <p className="text-xs text-gray-400">No comments yet</p>
      ) : (
        comments.map((c) => (
          <div
            key={c._id}
            className="flex justify-between items-center text-sm group"
          >
            <div>
              <strong>{c.user?.firstName}</strong> {c.text}
            </div>

            {c.user?._id === currentUser?._id && (
              <button
                onClick={() => handleDeleteComment(c._id)}
                className="text-red-500 text-xs opacity-0 group-hover:opacity-100 transition cursor-pointer"
              >
                Delete
              </button>
            )}
          </div>
        ))
      )}

      <div className="flex gap-2 mt-3">
        <input
          value={commentText}
          onChange={(e) => setCommentText(e.target.value)}
          className="flex-1 rounded-lg border border-gray-200 px-3 py-2 text-sm"
          placeholder="Add a comment..."
        />
        <button
          onClick={handleCommentSubmit}
          className="text-sm text-blue-600 font-medium cursor-pointer"
        >
          Post
        </button>
      </div>
    </div>
  );
}
