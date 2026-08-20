import { useCallback, useEffect, useRef, useState } from "react";
import { useSelector } from "react-redux";
import { connectSocket, getSocket } from "../utils/socket";
import useRingtone from "../Components/VideoCall/hooks/useRingtone";
import CallModal from "../Components/VideoCall/CallModal";
import IncomingCallPopup from "../pages/messages/components/IncomingCallPopup";
import { getAllUsers, getUserConversations } from "../utils/chatApi";
import { CallContext } from "./callContext";

/**
 * Global call handling. Mounted at the app root so incoming calls
 * surface on every authenticated page (not just /messages).
 */
export function CallProvider({ children }) {
  const user = useSelector((state) => state.auth.user);
  const userId = user?._id;

  const [incomingCall, setIncomingCall] = useState(null);
  const [callTypeIncoming, setCallTypeIncoming] = useState(null);
  const [showCallModal, setShowCallModal] = useState(false);
  const [activeCall, setActiveCall] = useState(null);

  const usersRef = useRef([]);

  const { playRingtone, stopRingtone } = useRingtone();

  // ── Load users (for caller resolution) + connect socket when authenticated ──
  useEffect(() => {
    if (!userId) return;

    const load = async () => {
      try {
        const [usersRes, convRes] = await Promise.all([
          getAllUsers(),
          getUserConversations(userId),
        ]);
        const convUsers = convRes.data.flatMap((c) => c.members || []);
        usersRef.current = [...usersRes.data, ...convUsers];
      } catch (err) {
        console.error("CallProvider: failed to load users", err);
      }
    };
    load();

    connectSocket();
  }, [userId]);

  // ── Socket call listeners ──
  useEffect(() => {
    if (!userId) return;

    const socket = connectSocket();
    if (!socket) return;

    const onIncomingCall = ({ fromUserId, offer, callType }) => {
      const caller =
        usersRef.current.find((u) => u?._id === fromUserId) || {
          _id: fromUserId,
          firstName: "Unknown",
        };
      setIncomingCall({ fromUserId, offer, caller });
      setCallTypeIncoming(callType);
    };

    const onCallEnded = () => {
      setIncomingCall(null);
      setShowCallModal(false);
    };

    socket.on("incomingCall", onIncomingCall);
    socket.on("callEnded", onCallEnded);

    return () => {
      socket.off("incomingCall", onIncomingCall);
      socket.off("callEnded", onCallEnded);
    };
  }, [userId]);

  // ── Ringtone while the incoming popup is showing ──
  useEffect(() => {
    if (incomingCall) {
      playRingtone();
    } else {
      stopRingtone();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [incomingCall]);

  // ── Actions ──
  const startCall = useCallback((friend, type) => {
    if (!friend?._id) return;
    setActiveCall({ friend, callType: type, offer: null, autoAccept: false });
    setShowCallModal(true);
  }, []);

  const acceptCall = useCallback(() => {
    if (!incomingCall) return;

    const caller =
      incomingCall.caller ||
      (incomingCall.fromUserId
        ? { _id: incomingCall.fromUserId, firstName: "Unknown" }
        : null);

    if (!caller?._id) return;

    setActiveCall({
      friend: caller,
      callType: callTypeIncoming,
      offer: incomingCall.offer || null,
      autoAccept: true,
    });
    setShowCallModal(true);
    setIncomingCall(null);
  }, [incomingCall, callTypeIncoming]);

  const rejectCall = useCallback(() => {
    if (incomingCall?.fromUserId) {
      getSocket()?.emit("callRejected", { toUserId: incomingCall.fromUserId });
    }
    setIncomingCall(null);
  }, [incomingCall]);

  const closeCall = useCallback(() => {
    setShowCallModal(false);
    setIncomingCall(null);
    setActiveCall(null);
  }, []);

  return (
    <CallContext.Provider
      value={{
        incomingCall,
        callTypeIncoming,
        showCallModal,
        startCall,
        acceptCall,
        rejectCall,
        closeCall,
      }}
    >
      {children}

      {/* Incoming Call Popup */}
      {incomingCall && (
        <IncomingCallPopup
          callTypeIncoming={callTypeIncoming}
          caller={incomingCall.caller}
          acceptCall={acceptCall}
          rejectCall={rejectCall}
        />
      )}

      {/* Call Modal */}
      {showCallModal && activeCall?.friend && (
        <CallModal
          friend={activeCall.friend}
          callType={activeCall.callType}
          incomingOffer={activeCall.offer || null}
          autoAccept={activeCall.autoAccept}
          isOpen={showCallModal}
          onClose={closeCall}
        />
      )}
    </CallContext.Provider>
  );
}
