import { useEffect, useState } from "react";
import { getQueue, saveQueue, clearQueue } from "../utils/offlineQueue";
import { api } from "../api/client";
import type { OfflineScan } from "../types/offline.types";

export const useOfflineSync = () => {
  const [queue, setQueue] = useState<OfflineScan[]>(getQueue());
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

  // sync when back online
  useEffect(() => {
    if (isOnline && queue.length > 0) {
      syncQueue();
    }
  }, [isOnline]);

  const addScan = (scan: OfflineScan) => {
    const updated = [...queue, scan];
    setQueue(updated);
    saveQueue(updated);
  };

  const syncQueue = async () => {
    const pending = queue.filter((q) => q.status === "PENDING");
    if (pending.length === 0) return;

    try {
      const res = await api.post("/batch-check-in", { scans: pending });

      const resultMap = new Map<string, string>(
        (res.data.results as { qrToken: string; status: string }[]).map((r) => [r.qrToken, r.status])
      );

      const updated = queue.map((q) => ({
        ...q,
        status: q.status === "PENDING"
          ? (resultMap.get(q.qrToken) ?? "INVALID") as OfflineScan["status"]
          : q.status,
      }));

      setQueue(updated);
      saveQueue(updated);
    } catch (err) {
      console.error("Sync failed", err);
    }
  };

  const dismissSynced = () => {
    const pending = queue.filter((q) => q.status === "PENDING");
    if (pending.length === 0) {
      clearQueue();
      setQueue([]);
    } else {
      saveQueue(pending);
      setQueue(pending);
    }
  };

  return {
    queue,
    isOnline,
    addScan,
    dismissSynced,
  };
};
