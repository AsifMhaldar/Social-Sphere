import { useState, useEffect, useRef } from "react";

export default function useCallTimer(isActive) {
  const [callTimer, setCallTimer] = useState(0);
  const timerRef = useRef(null);

  useEffect(() => {
    if (isActive) {
      timerRef.current = setInterval(() => {
        setCallTimer((prev) => prev + 1);
      }, 1000);
    }

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [isActive]);

  return `${String(Math.floor(callTimer / 60)).padStart(2, "0")}:${String(
    callTimer % 60
  ).padStart(2, "0")}`;
}
