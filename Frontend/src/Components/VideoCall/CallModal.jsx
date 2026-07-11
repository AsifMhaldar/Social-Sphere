import React from "react";
import useVideoCall from "./hooks/useVideoCall";
import useCallTimer from "./hooks/useCallTimer";
import IncomingCall from "./IncomingCall";
import ActiveCall from "./ActiveCall";

export default function CallModal({
  user,
  friend,
  callType,
  incomingOffer,
  isOpen,
  onClose,
}) {
  const {
    localVideoRef,
    remoteVideoRef,
    callAccepted,
    isRinging,
    callFailed,
    acceptCall,
    endCall,
  } = useVideoCall({
    friend,
    callType,
    incomingOffer,
    isOpen,
    onClose,
  });

  const formattedTime = useCallTimer(callAccepted && !callFailed);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-90 flex flex-col items-center justify-center text-white z-50">
      {/* Call Failed Message */}
      {callFailed && (
        <div className="text-center mb-4">
          <p className="text-red-500 text-lg">Call Failed</p>
        </div>
      )}

      {/* Ringing/Calling State */}
      {isRinging && !callAccepted && !callFailed && (
        <IncomingCall
          incomingOffer={incomingOffer}
          friend={friend}
          onAccept={acceptCall}
          onEnd={endCall}
        />
      )}

      {/* Call Connected/Active State */}
      {callAccepted && !callFailed && (
        <ActiveCall
          callType={callType}
          friend={friend}
          formattedTime={formattedTime}
          localVideoRef={localVideoRef}
          remoteVideoRef={remoteVideoRef}
          onEnd={endCall}
        />
      )}
    </div>
  );
}
