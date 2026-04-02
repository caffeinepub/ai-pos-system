import { clearPendingOp, getPendingOps } from "@/lib/db";
// Offline sync hook
import { useCallback, useEffect, useState } from "react";

export function useOnlineStatus() {
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  return isOnline;
}

export function useOfflineSync() {
  const isOnline = useOnlineStatus();
  const [isSyncing, setIsSyncing] = useState(false);
  const [pendingCount, setPendingCount] = useState(0);

  const checkPending = useCallback(async () => {
    const ops = await getPendingOps();
    setPendingCount(ops.length);
  }, []);

  useEffect(() => {
    checkPending();
  }, [checkPending]);

  useEffect(() => {
    if (isOnline && pendingCount > 0) {
      setIsSyncing(true);
      getPendingOps()
        .then(async (ops) => {
          for (const op of ops) {
            try {
              await clearPendingOp(op.id);
            } catch (e) {
              console.warn("Failed to sync op:", op.id, e);
            }
          }
          setPendingCount(0);
        })
        .finally(() => setIsSyncing(false));
    }
  }, [isOnline, pendingCount]);

  return { isOnline, isSyncing, pendingCount };
}
