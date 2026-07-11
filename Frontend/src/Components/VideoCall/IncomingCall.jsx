import React from "react";

export default function IncomingCall({
  incomingOffer,
  friend,
  onAccept,
  onEnd,
}) {
  return (
    <div className="text-center mb-8">
      <h2 className="text-2xl mb-4">
        {incomingOffer ? "Incoming Call..." : "Calling..."}
      </h2>
      <p className="text-gray-400 mb-8">
        {friend.firstName} {friend.lastName}
      </p>

      {incomingOffer ? (
        <div className="flex gap-6 justify-center">
          <button
            onClick={onAccept}
            className="bg-green-600 hover:bg-green-700 px-8 py-3 rounded-full font-semibold transition-colors cursor-pointer"
          >
            Accept
          </button>
          <button
            onClick={onEnd}
            className="bg-red-600 hover:bg-red-700 px-8 py-3 rounded-full font-semibold transition-colors cursor-pointer"
          >
            Reject
          </button>
        </div>
      ) : (
        <button
          onClick={onEnd}
          className="bg-red-600 hover:bg-red-700 px-8 py-3 rounded-full font-semibold transition-colors cursor-pointer"
        >
          Cancel
        </button>
      )}
    </div>
  );
}
