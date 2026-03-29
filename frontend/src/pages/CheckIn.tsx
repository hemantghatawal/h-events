import { useState, useEffect } from "react";
import { useOfflineSync } from "../hooks/useOfflineSync";
import { useCheckIn } from "../hooks/useCheckIn";
import { getStations } from "../api/stations.api";
import type { Station } from "../api/stations.api";
import type { OfflineScan } from "../types/offline.types";
import { Layout } from "../components/Layout";
import { PageWrapper } from "../components/PageWrapper";

const statusColor: Record<string, string> = {
  success: "var(--color-success)",
  error: "var(--color-danger)",
  DUPLICATE: "var(--color-warning)",
  PENDING: "var(--color-secondary)",
};

// full-screen flash color per result
const flashColor: Record<string, string> = {
  success: "#16a34a",
  error: "#dc2626",
};

type ScanLogItem = {
  id: string;
  qrToken: string;
  scannedAt: string;
  status: string;
  message: string;
};

export const CheckIn = () => {
  const [input, setInput] = useState("");
  const { queue, isOnline, addScan, dismissSynced } = useOfflineSync();
  const { loading, recent, handleCheckIn } = useCheckIn();
  const [stations, setStations] = useState<Station[]>([]);
  const [stationId, setStationId] = useState("");
  const [flash, setFlash] = useState<string | null>(null);

  useEffect(() => {
    getStations().then((s) => {
      setStations(s);
      if (s.length > 0 && s[0]) setStationId(s[0].id);
    }).catch(console.error);
  }, []);

  const triggerFlash = (color: string) => {
    setFlash(color);
  };

  const handleScan = async () => {
    if (!input.trim() || !stationId) return;
    const token = input.trim();
    setInput("");

    if (!isOnline) {
      const scan: OfflineScan = {
        id: Date.now().toString(),
        qrToken: token,
        scannedAt: new Date().toISOString(),
        status: "PENDING",
      };
      addScan(scan);
      triggerFlash(flashColor["error"]!);
      return;
    }

    const result = await handleCheckIn(token, stationId);
    triggerFlash(result === "success" ? flashColor["success"]! : flashColor["error"]!);
  };

  // clear flash after timeout
  useEffect(() => {
    if (!flash) return;
    const t = setTimeout(() => setFlash(null), 700);
    return () => clearTimeout(t);
  }, [flash]);

  const liveScans: ScanLogItem[] = recent.map((r) => ({
    id: r.qrToken + r.message,
    qrToken: r.qrToken,
    scannedAt: new Date().toISOString(),
    status: r.status,
    message: r.message,
  }));

  const offlineScans: ScanLogItem[] = (queue as OfflineScan[]).map((q) => ({
    id: q.id,
    qrToken: q.qrToken,
    scannedAt: q.scannedAt,
    status: q.status,
    message: "Queued offline",
  }));

  const allScans = [...liveScans, ...offlineScans].slice(0, 10);

  return (
    <>
      {/* Full-screen flash overlay */}
      {flash && (
        <div
          className="fixed inset-0 z-50 pointer-events-none transition-opacity duration-300"
          style={{ backgroundColor: flash, opacity: 0.35 }}
        />
      )}

      <Layout>
        <PageWrapper>
          <div className="max-w-lg mx-auto space-y-4 px-2 sm:px-0">

            {/* Status bar */}
            <div
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl border text-sm font-medium"
              style={{
                background: isOnline
                  ? "color-mix(in srgb, var(--color-success) 10%, var(--color-surface))"
                  : "color-mix(in srgb, var(--color-danger) 10%, var(--color-surface))",
                borderColor: isOnline
                  ? "color-mix(in srgb, var(--color-success) 30%, transparent)"
                  : "color-mix(in srgb, var(--color-danger) 30%, transparent)",
                color: isOnline ? "var(--color-success)" : "var(--color-danger)",
              }}
            >
              <span className="w-2 h-2 rounded-full flex-shrink-0"
                style={{ background: isOnline ? "var(--color-success)" : "var(--color-danger)" }} />
              {isOnline
                ? "Online — scans sync instantly"
                : `Offline — ${(queue as OfflineScan[]).filter((q) => q.status === "PENDING").length} pending`}
            </div>

            {/* Input card */}
            <div
              className="rounded-2xl border p-4 space-y-3"
              style={{ background: "var(--color-surface)", borderColor: "var(--color-border)" }}
            >
              <label className="text-xs font-semibold uppercase tracking-wider"
                style={{ color: "var(--color-secondary)" }}>
                Station
              </label>
              <select
                value={stationId}
                onChange={(e) => setStationId(e.target.value)}
                className="w-full rounded-lg px-3 py-2.5 text-sm outline-none"
                style={{ background: "var(--color-surface-raised)", border: "1px solid var(--color-border)", color: "var(--color-text)" }}
              >
                {stations.length === 0 && <option value="">Loading stations...</option>}
                {stations.map((s) => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>

              <label className="text-xs font-semibold uppercase tracking-wider"
                style={{ color: "var(--color-secondary)" }}>
                QR Token
              </label>
              <div className="flex gap-2">
                <input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleScan()}
                  autoFocus
                  disabled={loading}
                  className="flex-1 min-w-0 rounded-lg px-3 py-3 text-base outline-none transition-colors disabled:opacity-60"
                  style={{
                    background: "var(--color-surface-raised)",
                    border: "1px solid var(--color-border)",
                    color: "var(--color-text)",
                  }}
                  placeholder="Scan or type token..."
                />
                <button
                  onClick={handleScan}
                  disabled={!input.trim() || loading || !stationId}
                  className="px-5 py-3 rounded-lg text-base font-semibold transition-opacity disabled:opacity-40 flex-shrink-0"
                  style={{ background: "var(--color-primary)", color: "var(--color-primary-text)" }}
                >
                  {loading ? "..." : "Check In"}
                </button>
              </div>
            </div>

            {/* Scan log */}
            <div
              className="rounded-2xl border overflow-hidden"
              style={{ background: "var(--color-surface)", borderColor: "var(--color-border)" }}
            >
              <div className="px-4 py-3 border-b flex items-center gap-2"
                style={{ borderColor: "var(--color-border)", background: "var(--color-surface-raised)" }}>
                <span className="text-xs font-semibold uppercase tracking-wider"
                  style={{ color: "var(--color-secondary)" }}>
                  Recent Scans
                </span>
                {allScans.length > 0 && (
                  <span className="text-xs px-2 py-0.5 rounded-full font-semibold"
                    style={{ background: "color-mix(in srgb, var(--color-primary) 20%, transparent)", color: "var(--color-primary)" }}>
                    {allScans.length}
                  </span>
                )}
                {(queue as OfflineScan[]).some((q) => q.status !== "PENDING") && (
                  <button
                    onClick={dismissSynced}
                    className="ml-auto text-xs px-2 py-1 rounded-lg border"
                    style={{ borderColor: "var(--color-border)", color: "var(--color-secondary)" }}
                  >
                    Clear synced
                  </button>
                )}
              </div>

              {allScans.length === 0 ? (
                <p className="text-sm text-center py-8" style={{ color: "var(--color-secondary)" }}>
                  No scans yet
                </p>
              ) : (
                <div className="divide-y" style={{ borderColor: "var(--color-border)" }}>
                  {allScans.map((s) => (
                    <div key={s.id} className="flex items-center justify-between px-4 py-3 text-sm gap-3">
                      <div className="min-w-0">
                        <span className="font-mono font-medium block truncate" style={{ color: "var(--color-text)" }}>
                          {s.qrToken}
                        </span>
                        <span className="text-xs mt-0.5 block truncate" style={{ color: "var(--color-secondary)" }}>
                          {s.message}
                        </span>
                      </div>
                      <span
                        className="text-xs font-semibold px-2 py-1 rounded-full flex-shrink-0"
                        style={{
                          color: statusColor[s.status] ?? "var(--color-secondary)",
                          background: `color-mix(in srgb, ${statusColor[s.status] ?? "var(--color-secondary)"} 15%, transparent)`,
                        }}
                      >
                        {s.status.toUpperCase()}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>
        </PageWrapper>
      </Layout>
    </>
  );
};
