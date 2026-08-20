import { useState } from "react";
import CommentSection from "../../../Components/Post/CommentSection";

export default function ReelCommentSheet({ reel, currentUser, onClose }) {
  const [comments, setComments] = useState([]);

  return (
    <div
      className="fixed inset-0 bg-black/60 flex items-end justify-center z-50"
      onClick={onClose}
    >
      <div
        className="bg-white w-full max-w-md rounded-t-2xl max-h-[70vh] overflow-y-auto p-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-center mb-3">
          <h3 className="font-semibold text-gray-900">
            Comments ({reel?.likes?.length ?? 0})
          </h3>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 cursor-pointer"
          >
            ✕
          </button>
        </div>

        <CommentSection
          postId={reel._id}
          comments={comments}
          setComments={setComments}
          showComments
          currentUser={currentUser}
        />
      </div>
    </div>
  );
}
