import { Layout } from "../components/Layout";
import { PageWrapper } from "../components/PageWrapper";
import { SkeletonRow } from "../components/SkeletonRow";
import { useAttendees } from "../hooks/useAttendees";
import { exportAttendeesCSV } from "../api/export.api";
import { updateAttendeeStatus } from "../api/attendees.api";
import { useState } from "react";
import type { AttendeeStatus } from "../types/attendee.types";

const statusColor: Record<string, string> = {
  CONFIRMED: "var(--color-primary)",
  CANCELLED: "var(--color-danger)",
  WAITLISTED: "var(--color-warning)",
};

const tierColor: Record<string, string> = {
  VIP: "var(--color-warning)",
  GENERAL: "var(--color-secondary)",
  EARLY_BIRD: "var(--color-primary)",
};

const selectStyle = {
  background: "var(--color-surface-raised)",
  border: "1px solid var(--color-border)",
  color: "var(--color-text)",
};

export const Attendees = () => {
  const { data, loading, params, setParams, total, refresh } = useAttendees();
  const [exporting, setExporting] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const handleExport = async () => {
    setExporting(true);
    await exportAttendeesCSV({ search: params.search, status: params.status, tier: params.tier });
    setExporting(false);
  };

  const handleStatusChange = async (id: string, status: AttendeeStatus) => {
    setUpdatingId(id);
    try {
      await updateAttendeeStatus(id, status);
      refresh();
    } catch (e) {
      console.error(e);
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <Layout>
      <PageWrapper>
        <div className="space-y-4">

          {/* Filters */}
          <div
            className="flex flex-wrap gap-3 p-4 rounded-2xl border"
            style={{ background: "var(--color-surface)", borderColor: "var(--color-border)" }}
          >
            <input
              placeholder="Search name or email..."
              className="flex-1 min-w-[160px] rounded-lg px-3 py-2 text-sm outline-none"
              style={selectStyle}
              onChange={(e) => setParams((p) => ({ ...p, search: e.target.value, page: 1 }))}
            />
            <select
              className="rounded-lg px-3 py-2 text-sm outline-none"
              style={selectStyle}
              value={params.status ?? ""}
              onChange={(e) => setParams((p) => ({ ...p, status: (e.target.value as AttendeeStatus) || undefined, page: 1 }))}
            >
              <option value="">All Statuses</option>
              <option value="CONFIRMED">Confirmed</option>
              <option value="WAITLISTED">Waitlisted</option>
              <option value="CANCELLED">Cancelled</option>
            </select>
            <select
              className="rounded-lg px-3 py-2 text-sm outline-none"
              style={selectStyle}
              value={params.tier ?? ""}
              onChange={(e) => setParams((p) => ({ ...p, tier: e.target.value || undefined, page: 1 }))}
            >
              <option value="">All Tiers</option>
              <option value="VIP">VIP</option>
              <option value="GENERAL">General</option>
              <option value="EARLY_BIRD">Early Bird</option>
            </select>
            <span className="text-sm self-center" style={{ color: "var(--color-secondary)" }}>
              {total ?? 0} attendees
            </span>
            <button
              onClick={handleExport}
              disabled={exporting}
              className="text-xs px-3 py-2 rounded-lg border transition-colors disabled:opacity-50"
              style={{ borderColor: "var(--color-border)", color: "var(--color-text)", background: "var(--color-surface-raised)" }}
            >
              {exporting ? "Exporting..." : "Export CSV"}
            </button>
          </div>

          {/* Table */}
          <div
            className="rounded-2xl border overflow-hidden"
            style={{ background: "var(--color-surface)", borderColor: "var(--color-border)" }}
          >
            <table className="w-full text-sm">
              <thead>
                <tr style={{ background: "var(--color-surface-raised)", borderBottom: "1px solid var(--color-border)" }}>
                  {["Name", "Email", "Status", "Tier", "Checked In"].map((h) => (
                    <th key={h} className="p-3 text-left text-xs font-semibold uppercase tracking-wider"
                      style={{ color: "var(--color-secondary)" }}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  Array.from({ length: 5 }).map((_, i) => <SkeletonRow key={i} />)
                ) : (data ?? []).length === 0 ? (
                  <tr>
                    <td colSpan={5} className="text-center p-8" style={{ color: "var(--color-secondary)" }}>
                      No attendees found
                    </td>
                  </tr>
                ) : (
                  (data ?? []).map((a) => (
                    <tr
                      key={a.id}
                      className="transition-colors"
                      style={{ borderTop: "1px solid var(--color-border)" }}
                      onMouseEnter={(e) => (e.currentTarget.style.background = "var(--color-surface-raised)")}
                      onMouseLeave={(e) => (e.currentTarget.style.background = "")}
                    >
                      <td className="p-3 font-medium" style={{ color: "var(--color-text)" }}>{a.name}</td>
                      <td className="p-3" style={{ color: "var(--color-secondary)" }}>{a.email}</td>
                      <td className="p-3">
                        {/* Inline status update */}
                        <select
                          disabled={updatingId === a.id}
                          value={a.status}
                          onChange={(e) => handleStatusChange(a.id, e.target.value as AttendeeStatus)}
                          className="text-xs font-semibold px-2 py-1 rounded-full outline-none disabled:opacity-50"
                          style={{
                            color: statusColor[a.status] ?? "var(--color-secondary)",
                            background: `color-mix(in srgb, ${statusColor[a.status] ?? "var(--color-secondary)"} 15%, transparent)`,
                            border: "none",
                            cursor: "pointer",
                          }}
                        >
                          <option value="CONFIRMED">CONFIRMED</option>
                          <option value="WAITLISTED">WAITLISTED</option>
                          <option value="CANCELLED">CANCELLED</option>
                        </select>
                      </td>
                      <td className="p-3">
                        <span
                          className="text-xs font-semibold px-2 py-1 rounded-full"
                          style={{
                            color: tierColor[a.tier] ?? "var(--color-secondary)",
                            background: `color-mix(in srgb, ${tierColor[a.tier] ?? "var(--color-secondary)"} 15%, transparent)`,
                          }}
                        >
                          {a.tier}
                        </span>
                      </td>
                      <td className="p-3">
                        {a.checkIn ? (
                          <span className="text-xs font-semibold px-2 py-1 rounded-full"
                            style={{ color: "var(--color-success)", background: "color-mix(in srgb, var(--color-success) 15%, transparent)" }}>
                            YES
                          </span>
                        ) : (
                          <span className="text-xs" style={{ color: "var(--color-secondary)" }}>—</span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {!loading && (data ?? []).length > 0 && (
            <div className="flex justify-between items-center px-1">
              <span className="text-xs" style={{ color: "var(--color-secondary)" }}>
                Page {params.page}
              </span>
              <div className="flex gap-2">
                <button
                  disabled={params.page <= 1}
                  onClick={() => setParams((p) => ({ ...p, page: p.page - 1 }))}
                  className="text-xs px-3 py-1.5 rounded-lg border transition-colors disabled:opacity-30"
                  style={{ borderColor: "var(--color-border)", color: "var(--color-text)", background: "var(--color-surface)" }}
                >
                  Prev
                </button>
                <button
                  onClick={() => setParams((p) => ({ ...p, page: p.page + 1 }))}
                  className="text-xs px-3 py-1.5 rounded-lg border transition-colors"
                  style={{ borderColor: "var(--color-border)", color: "var(--color-text)", background: "var(--color-surface)" }}
                >
                  Next
                </button>
              </div>
            </div>
          )}

        </div>
      </PageWrapper>
    </Layout>
  );
};
