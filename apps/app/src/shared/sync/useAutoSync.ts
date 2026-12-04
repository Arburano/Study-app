import { useEffect } from "react";
import { SYNC_INTERVAL_MS, useSync } from "./syncStore";

/** Синхронізація при запуску, щогодини і при поверненні мережі (поки застосунок відкритий). */
export function useAutoSync() {
  useEffect(() => {
    const { load, syncNow } = useSync.getState();
    void load().then(syncNow);
    const timer = setInterval(() => void syncNow(), SYNC_INTERVAL_MS);
    const onOnline = () => void syncNow();
    window.addEventListener("online", onOnline);
    return () => {
      clearInterval(timer);
      window.removeEventListener("online", onOnline);
    };
  }, []);
}
