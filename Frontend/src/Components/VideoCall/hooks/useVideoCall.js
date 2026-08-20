import { useEffect, useRef, useState } from "react";
import { getSocket } from "../../../utils/socket";
import useRingtone from "./useRingtone";

export default function useVideoCall({
  friend,
  callType,
  incomingOffer,
  autoAccept,
  isOpen,
  onClose,
}) {
  const localVideoRef = useRef(null);
  const remoteVideoRef = useRef(null);
  const peerConnection = useRef(null);
  const localStream = useRef(null);
  const remoteStream = useRef(null);
  const cameraTrack = useRef(null);
  const screenTrack = useRef(null);
  const pendingCandidates = useRef([]);

  const [callAccepted, setCallAccepted] = useState(false);
  const [isRinging, setIsRinging] = useState(false);
  const [callFailed, setCallFailed] = useState(false);
  const [connectionState, setConnectionState] = useState("new");
  const [isMuted, setIsMuted] = useState(false);
  const [isCameraOff, setIsCameraOff] = useState(false);
  const [isFrontCamera, setIsFrontCamera] = useState(true);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [isSpeakerOn, setIsSpeakerOn] = useState(true);

  const { stopRingtone } = useRingtone();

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

      cameraTrack.current = stream.getVideoTracks()[0] || null;

      return stream;
    } catch (err) {
      console.error("Error getting local stream:", err);
      setCallFailed(true);
      throw err;
    }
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

    if (screenTrack.current) {
      screenTrack.current.onended = null;
      screenTrack.current.stop();
      screenTrack.current = null;
    }

    cameraTrack.current = null;
    remoteStream.current = null;

    if (localVideoRef.current) {
      localVideoRef.current.srcObject = null;
    }

    if (remoteVideoRef.current) {
      remoteVideoRef.current.srcObject = null;
    }

    pendingCandidates.current = [];

    setIsMuted(false);
    setIsCameraOff(false);
    setIsFrontCamera(true);
    setIsScreenSharing(false);
    setIsSpeakerOn(true);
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
  // END CALL
  // =================================
  const endCall = () => {
    getSocket()?.emit("endCall", {
      toUserId: friend._id,
    });

    cleanup();
    onClose();
  };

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
      remoteStream.current = event.streams[0];
      if (remoteVideoRef.current) {
        remoteVideoRef.current.srcObject = event.streams[0];
      }
    };

    return pc;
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
      // Already connecting/connected (e.g. auto-accept raced a manual click).
      if (peerConnection.current) return;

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
  // TOGGLE MUTE
  // =================================
  const toggleMute = () => {
    const next = !isMuted;
    (localStream.current?.getAudioTracks() || []).forEach((track) => {
      track.enabled = !next;
    });
    setIsMuted(next);
  };

  // =================================
  // TOGGLE CAMERA
  // =================================
  const toggleCamera = () => {
    const next = !isCameraOff;
    (localStream.current?.getVideoTracks() || []).forEach((track) => {
      track.enabled = !next;
    });
    setIsCameraOff(next);
  };

  // =================================
  // SWITCH CAMERA
  // =================================
  const switchCamera = async () => {
    if (isScreenSharing) return;

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: isFrontCamera ? "environment" : "user" },
        audio: false,
      });

      const newTrack = stream.getVideoTracks()[0];
      if (!newTrack) return;

      (localStream.current?.getVideoTracks() || []).forEach((track) => {
        localStream.current.removeTrack(track);
        track.stop();
      });

      localStream.current?.addTrack(newTrack);
      cameraTrack.current = newTrack;

      const sender = peerConnection.current
        ?.getSenders?.()
        .find((s) => s.track?.kind === "video");
      if (sender) await sender.replaceTrack(newTrack);

      if (localVideoRef.current) {
        localVideoRef.current.srcObject = localStream.current;
      }

      setIsFrontCamera(!isFrontCamera);
      setIsCameraOff(false);
    } catch (err) {
      console.error("Camera switch error:", err);
    }
  };

  // =================================
  // TOGGLE SCREEN SHARE
  // =================================
  const shareScreen = async () => {
    if (isScreenSharing) {
      stopScreenShare();
      return;
    }

    try {
      const displayStream = await navigator.mediaDevices.getDisplayMedia({
        video: true,
        audio: false,
      });

      screenTrack.current = displayStream.getVideoTracks()[0];
      if (!screenTrack.current) return;

      const sender = peerConnection.current
        ?.getSenders?.()
        .find((s) => s.track?.kind === "video");
      if (sender) await sender.replaceTrack(screenTrack.current);

      if (localVideoRef.current) {
        localVideoRef.current.srcObject = new MediaStream([
          screenTrack.current,
        ]);
      }

      screenTrack.current.onended = () => {
        screenTrack.current = null;
        setIsScreenSharing(false);
        revertToCameraTrack();
      };

      setIsScreenSharing(true);
    } catch (err) {
      console.error("Screen share error:", err);
    }
  };

  const stopScreenShare = () => {
    if (screenTrack.current) {
      screenTrack.current.onended = null;
      screenTrack.current.stop();
      screenTrack.current = null;
    }
    setIsScreenSharing(false);
    revertToCameraTrack();
  };

  const revertToCameraTrack = () => {
    const sender = peerConnection.current
      ?.getSenders?.()
      .find((s) => s.track?.kind === "video");
    if (sender && cameraTrack.current) {
      sender.replaceTrack(cameraTrack.current).catch(() => {});
    }
    if (localVideoRef.current) {
      localVideoRef.current.srcObject = localStream.current;
    }
  };

  // =================================
  // TOGGLE SPEAKER
  // =================================
  const toggleSpeaker = () => {
    const next = !isSpeakerOn;
    setIsSpeakerOn(next);

    if (remoteVideoRef.current?.setSinkId) {
      remoteVideoRef.current
        .setSinkId(next ? "default" : "default")
        .catch(() => {});
    }

    (remoteStream.current?.getAudioTracks() || []).forEach((track) => {
      track.enabled = next;
    });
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
      // If the popup was already accepted, connect immediately.
      if (autoAccept) acceptCall();
    } else {
      startOutgoingCall();
    }

    return () => cleanup();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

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

    socket.on("callFailed", () => {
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return {
    localVideoRef,
    remoteVideoRef,
    callAccepted,
    isRinging,
    callFailed,
    connectionState,
    isMuted,
    isCameraOff,
    isScreenSharing,
    isSpeakerOn,
    acceptCall,
    endCall,
    toggleMute,
    toggleCamera,
    switchCamera,
    shareScreen,
    toggleSpeaker,
  };
}
