import { Card } from "../components/Card";
import { Layout } from "../components/Layout";
import { PageWrapper } from "../components/PageWrapper";
import { useStats } from "../hooks/useStats";
import { Row } from "../components/Row";
import { StatCard } from "../components/StatCard";

export const Dashboard = () => {
  const { data } = useStats();

  const checkInPct = data && data.totalConfirmed > 0
    ? Math.round((data.totalCheckedIn / data.totalConfirmed) * 100)
    : 0;

  return (
    <Layout>
      <PageWrapper>
        <div className="space-y-6">

          {/* Top stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <StatCard title="Checked In" value={data?.totalCheckedIn ?? 0} />
            <StatCard title="Confirmed" value={data?.totalConfirmed ?? 0} />
            <StatCard title="Check-in %" value={`${checkInPct}%`} />
            <StatCard title="Arrivals / min" value={data ? data.checkInRate.toFixed(1) : "—"} />
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            {/* Per tier — checked-in counts */}
            <Card title="Check-ins by Tier">
              {data?.perTier && data.perTier.length > 0 ? (
                data.perTier.map((t) => (
                  <Row key={t.tier} label={t.tier} value={t.count} />
                ))
              ) : (
                <p className="text-sm py-2" style={{ color: "var(--color-secondary)" }}>No check-ins yet</p>
              )}
            </Card>

            {/* Per station */}
            <Card title="Check-ins by Station">
              {data?.perStation && data.perStation.length > 0 ? (
                data.perStation.map((s) => (
                  <Row key={s.stationId} label={s.stationName} value={s.count} />
                ))
              ) : (
                <p className="text-sm py-2" style={{ color: "var(--color-secondary)" }}>No check-ins yet</p>
              )}
            </Card>
          </div>

        </div>
      </PageWrapper>
    </Layout>
  );
};
