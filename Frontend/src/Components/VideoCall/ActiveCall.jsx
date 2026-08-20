import React from "react";
import {
  Mic,
  MicOff,
  Video,
  VideoOff,
  SwitchCamera,
  MonitorUp,
  Volume2,
  VolumeX,
  PhoneOff,
} from "lucide-react";

function ControlButton({ icon, onClick, active, danger, label }) {
  const Icon = icon;
  return (
    <button
      onClick={onClick}
      title={label}
      className={`flex items-center justify-center w-12 h-12 rounded-full transition-colors cursor-pointer ${
        danger
          ? "bg-red-600 hover:bg-red-700"
          : active
            ? "bg-white text-gray-900 hover:bg-gray-200"
            : "bg-gray-700 hover:bg-gray-600"
      }`}
    >
      <Icon className="w-5 h-5" />
    </button>
  );
}

export default function ActiveCall({
  callType,
  friend,
  formattedTime,
  localVideoRef,
  remoteVideoRef,
  isMuted,
  isCameraOff,
  isScreenSharing,
  isSpeakerOn,
  onToggleMute,
  onToggleCamera,
  onSwitchCamera,
  onToggleScreenShare,
  onToggleSpeaker,
  onEnd,
}) {
  const isVideo = callType === "video";

  return (
    <>
      {/* Timer */}
      <div className="text-center mb-4">
        <p className="text-2xl font-mono">{formattedTime}</p>
      </div>

      {/* Video Call UI */}
      {isVideo ? (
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
            className={`absolute bottom-4 right-4 w-48 h-36 rounded-lg border-2 border-white bg-gray-800 object-cover ${
              isCameraOff ? "hidden" : ""
            }`}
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

      {/* In-Call Controls */}
      <div className="flex items-center gap-4 mt-6">
        <ControlButton
          icon={isMuted ? MicOff : Mic}
          onClick={onToggleMute}
          active={isMuted}
          label={isMuted ? "Unmute" : "Mute"}
        />

        {isVideo && (
          <>
            <ControlButton
              icon={isCameraOff ? VideoOff : Video}
              onClick={onToggleCamera}
              active={isCameraOff}
              label={isCameraOff ? "Turn camera on" : "Turn camera off"}
            />

            <ControlButton
              icon={SwitchCamera}
              onClick={onSwitchCamera}
              label="Switch camera"
            />

            <ControlButton
              icon={MonitorUp}
              onClick={onToggleScreenShare}
              active={isScreenSharing}
              label={isScreenSharing ? "Stop sharing" : "Share screen"}
            />
          </>
        )}

        <ControlButton
          icon={isSpeakerOn ? Volume2 : VolumeX}
          onClick={onToggleSpeaker}
          active={!isSpeakerOn}
          label={isSpeakerOn ? "Mute speaker" : "Unmute speaker"}
        />

        <ControlButton
          icon={PhoneOff}
          onClick={onEnd}
          danger
          label="End call"
        />
      </div>
    </>
  );
}
