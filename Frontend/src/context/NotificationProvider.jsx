import { useCallback, useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { connectSocket } from "../utils/socket";
import { getNotifications } from "../utils/postApi";
import { NotificationContext } from "./notificationContext";

export function NotificationProvider({ children }) {
  const userId = useSelector((s) => s.auth.user?._id);
  const [pendingCount, setPendingCount] = useState(0);

  const refresh = useCallback(async () => {
    try {
      const res = await getNotifications();
      setPendingCount(res.data.pendingCount ?? 0);
    } catch {
      // ignore — badge stays as-is on failure
    }
  }, []);

  useEffect(() => {
    if (!userId) return;
    getNotifications()
      .then((res) => setPendingCount(res.data.pendingCount ?? 0))
      .catch(() => {});

    const socket = connectSocket();
    if (!socket) return;

    const onNewNotification = () => refresh();
    socket.on("newNotification", onNewNotification);

    return () => socket.off("newNotification", onNewNotification);
  }, [userId, refresh]);

  return (
    <NotificationContext.Provider value={{ pendingCount, setPendingCount, refresh }}>
      {children}
    </NotificationContext.Provider>
  );
}
