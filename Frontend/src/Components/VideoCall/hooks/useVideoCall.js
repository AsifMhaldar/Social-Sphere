import { useEffect, useRef, useState } from "react";
import { getSocket } from "../../../utils/socket";
import useRingtone from "./useRingtone";

export default function useVideoCall({
  friend,
  callType,
  incomingOffer,
  isOpen,
  onClose,
}) {
  const localVideoRef = useRef(null);
  const remoteVideoRef = useRef(null);
  const peerConnection = useRef(null);
  const localStream = useRef(null);
  const pendingCandidates = useRef([]);

  const [callAccepted, setCallAccepted] = useState(false);
  const [isRinging, setIsRinging] = useState(false);
  const [callFailed, setCallFailed] = useState(false);
  const [connectionState, setConnectionState] = useState("new");

  const { playRingtone, stopRingtone } = useRingtone();

  const servers = {
    iceServers: [
      { urls: "stun:stun.l.google.com:19302" },
      { urls: "stun:stun1.l.google.com:19302" },
      { urls: "stun:stun2.l.google.com:19302" },
      {
        urls: "turn:numb.viagenie.ca",
        credential: "muazkh",
        username: "webrtc@live.com",
      },
    ],
    iceCandidatePoolSize: 10,
  };

  // =================================
  // INITIAL SETUP
  // =================================
  useEffect(() => {
    if (!isOpen) return;

    // Reset state
    setCallAccepted(false);
    setCallFailed(false);
    pendingCandidates.current = [];

    if (incomingOffer) {
      setIsRinging(true);
      playRingtone();
    } else {
      startOutgoingCall();
    }

    return () => cleanup();
  }, [isOpen]);

  // =================================
  // CREATE PEER CONNECTION
  // =================================
  const createPeerConnection = () => {
    const pc = new RTCPeerConnection(servers);

    // Handle connection state changes
    pc.onconnectionstatechange = () => {
      console.log("Connection state:", pc.connectionState);
      setConnectionState(pc.connectionState);

      if (pc.connectionState === "connected") {
        setCallAccepted(true);
        stopRingtone();
      }

      if (
        pc.connectionState === "failed" ||
        pc.connectionState === "disconnected"
      ) {
        handleCallFailure();
      }
    };

    // Handle ICE candidates
    pc.onicecandidate = (event) => {
      if (event.candidate) {
        getSocket()?.emit("iceCandidate", {
          toUserId: friend._id,
          candidate: event.candidate,
        });
      }
    };

    // Handle remote stream
    pc.ontrack = (event) => {
      if (remoteVideoRef.current) {
        remoteVideoRef.current.srcObject = event.streams[0];
      }
    };

    return pc;
  };

  // =================================
  // GET LOCAL STREAM
  // =================================
  const getLocalStream = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: callType === "video",
        audio: true,
      });

      if (localVideoRef.current) {
        localVideoRef.current.srcObject = stream;
      }

      return stream;
    } catch (err) {
      console.error("Error getting local stream:", err);
      setCallFailed(true);
      throw err;
    }
  };

  // =================================
  // START OUTGOING CALL
  // =================================
  const startOutgoingCall = async () => {
    try {
      // Get local stream
      localStream.current = await getLocalStream();

      // Create peer connection
      peerConnection.current = createPeerConnection();

      // Add tracks to peer connection
      localStream.current.getTracks().forEach((track) => {
        peerConnection.current.addTrack(track, localStream.current);
      });

      // Create and set local description
      const offer = await peerConnection.current.createOffer();
      await peerConnection.current.setLocalDescription(offer);

      // Send offer to receiver
      getSocket()?.emit("callUser", {
        toUserId: friend._id,
        offer,
        callType,
      });

      setIsRinging(true);
      setCallFailed(false);

      // Call timeout (30 seconds)
      setTimeout(() => {
        if (!callAccepted && !callFailed) {
          handleCallFailure("Call timed out");
        }
      }, 30000);
    } catch (err) {
      console.error("Outgoing call error:", err);
      handleCallFailure(err.message);
    }
  };

  // =================================
  // ACCEPT CALL
  // =================================
  const acceptCall = async () => {
    try {
      stopRingtone();

      // Get local stream
      localStream.current = await getLocalStream();

      // Create peer connection
      peerConnection.current = createPeerConnection();

      // Add tracks
      localStream.current.getTracks().forEach((track) => {
        peerConnection.current.addTrack(track, localStream.current);
      });

      // Set remote description from incoming offer
      await peerConnection.current.setRemoteDescription(
        new RTCSessionDescription(incomingOffer)
      );

      // Add any pending ICE candidates
      for (const candidate of pendingCandidates.current) {
        try {
          await peerConnection.current.addIceCandidate(candidate);
        } catch (e) {
          console.log("Error adding pending candidate:", e);
        }
      }
      pendingCandidates.current = [];

      // Create and set answer
      const answer = await peerConnection.current.createAnswer();
      await peerConnection.current.setLocalDescription(answer);

      // Send answer to caller
      getSocket()?.emit("answerCall", {
        toUserId: friend._id,
        answer,
      });

      setCallAccepted(true);
    } catch (err) {
      console.error("Accept call error:", err);
      handleCallFailure(err.message);
    }
  };

  // =================================
  // SOCKET EVENTS
  // =================================
  useEffect(() => {
    const socket = getSocket();
    if (!socket) return;

    socket.on("callAnswered", async ({ answer }) => {
      try {
        if (!peerConnection.current) return;

        await peerConnection.current.setRemoteDescription(
          new RTCSessionDescription(answer)
        );

        // Add any pending candidates
        for (const candidate of pendingCandidates.current) {
          try {
            await peerConnection.current.addIceCandidate(candidate);
          } catch (e) {
            console.log("Error adding candidate:", e);
          }
        }
        pendingCandidates.current = [];
      } catch (err) {
        console.error("Answer error:", err);
      }
    });

    socket.on("iceCandidate", async (data) => {
      try {
        const candidate = data?.candidate;
        if (!candidate || !peerConnection.current) return;

        const iceCandidate = new RTCIceCandidate(candidate);

        if (peerConnection.current.remoteDescription) {
          await peerConnection.current.addIceCandidate(iceCandidate);
        } else {
          pendingCandidates.current.push(iceCandidate);
        }
      } catch (err) {
        console.log("Error adding ICE candidate:", err);
      }
    });

    socket.on("callEnded", () => {
      handleCallEnd();
    });

    socket.on("callRejected", () => {
      setCallFailed(true);
      stopRingtone();
      setTimeout(() => {
        cleanup();
        onClose();
      }, 2000);
    });

    socket.on("callFailed", ({ reason }) => {
      setCallFailed(true);
      stopRingtone();
      setTimeout(() => {
        cleanup();
        onClose();
      }, 2000);
    });

    return () => {
      socket.off("callAnswered");
      socket.off("iceCandidate");
      socket.off("callEnded");
      socket.off("callRejected");
      socket.off("callFailed");
    };
  }, []);

  // =================================
  // HANDLE CALL FAILURE
  // =================================
  const handleCallFailure = (message = "Call failed") => {
    console.log("Call failed:", message);
    setCallFailed(true);
    stopRingtone();

    setTimeout(() => {
      endCall();
    }, 2000);
  };

  // =================================
  // HANDLE CALL END
  // =================================
  const handleCallEnd = () => {
    stopRingtone();
    cleanup();
    onClose();
  };

  // =================================
  // CLEANUP
  // =================================
  const cleanup = () => {
    stopRingtone();

    if (peerConnection.current) {
      peerConnection.current.close();
      peerConnection.current = null;
    }

    if (localStream.current) {
      localStream.current.getTracks().forEach((track) => {
        track.stop();
      });
      localStream.current = null;
    }

    if (localVideoRef.current) {
      localVideoRef.current.srcObject = null;
    }

    if (remoteVideoRef.current) {
      remoteVideoRef.current.srcObject = null;
    }

    pendingCandidates.current = [];
  };

  // =================================
  // END CALL
  // =================================
  const endCall = () => {
    getSocket()?.emit("endCall", {
      toUserId: friend._id,
    });

    cleanup();
    onClose();
  };

  return {
    localVideoRef,
    remoteVideoRef,
    callAccepted,
    isRinging,
    callFailed,
    connectionState,
    acceptCall,
    endCall,
  };
}
