export const Card = ({ title, children }: { title: string; children: React.ReactNode }) => {
  return (
    <div
      className="rounded-2xl p-5 border"
      style={{ background: "var(--color-surface)", borderColor: "var(--color-border)" }}
    >
      <h2 className="font-semibold text-sm uppercase tracking-wider mb-4" style={{ color: "var(--color-secondary)" }}>
        {title}
      </h2>
      {children}
    </div>
  );
};
