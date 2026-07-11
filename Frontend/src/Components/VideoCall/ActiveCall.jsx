import React from "react";

export default function ActiveCall({
  callType,
  friend,
  formattedTime,
  localVideoRef,
  remoteVideoRef,
  onEnd,
}) {
  return (
    <>
      {/* Timer */}
      <div className="text-center mb-4">
        <p className="text-2xl font-mono">{formattedTime}</p>
      </div>

      {/* Video Call UI */}
      {callType === "video" ? (
        <div className="relative w-full max-w-4xl mx-auto">
          {/* Remote Video */}
          <video
            ref={remoteVideoRef}
            autoPlay
            playsInline
            className="w-full h-auto rounded-lg bg-gray-900"
          />

          {/* Local Video (Picture-in-Picture) */}
          <video
            ref={localVideoRef}
            autoPlay
            playsInline
            muted
            className="absolute bottom-4 right-4 w-48 h-36 rounded-lg border-2 border-white bg-gray-800 object-cover"
          />
        </div>
      ) : (
        /* Audio Call UI */
        <div className="text-center mb-8">
          <div className="w-32 h-32 rounded-full bg-gradient-to-r from-indigo-500 to-purple-500 mx-auto mb-4 flex items-center justify-center">
            <span className="text-4xl font-bold">
              {friend.firstName?.charAt(0)}
            </span>
          </div>
          <p className="text-xl">
            {friend.firstName} {friend.lastName}
          </p>
          <p className="text-gray-400">Audio call in progress...</p>
        </div>
      )}

      {/* End Call Button */}
      <button
        onClick={onEnd}
        className="mt-6 bg-red-600 hover:bg-red-700 px-8 py-3 rounded-full font-semibold transition-colors cursor-pointer"
      >
        End Call
      </button>
    </>
  );
}
