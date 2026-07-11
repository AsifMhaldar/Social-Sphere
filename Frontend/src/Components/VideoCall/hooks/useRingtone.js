import { useRef, useEffect } from "react";

export default function useRingtone() {
  const ringtoneRef = useRef(null);

  useEffect(() => {
    // Instantiate Audio on demand (only once)
    ringtoneRef.current = new Audio(
      "https://actions.google.com/sounds/v1/alarms/phone_alerts_and_rings.ogg"
    );
    ringtoneRef.current.loop = true;

    return () => {
      if (ringtoneRef.current) {
        ringtoneRef.current.pause();
        ringtoneRef.current = null;
      }
    };
  }, []);

  const playRingtone = () => {
    if (ringtoneRef.current) {
      ringtoneRef.current
        .play()
        .catch((e) => console.log("Ringtone play failed:", e));
    }
  };

  const stopRingtone = () => {
    if (ringtoneRef.current) {
      ringtoneRef.current.pause();
      ringtoneRef.current.currentTime = 0;
    }
  };

  return { playRingtone, stopRingtone };
}
