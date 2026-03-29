export const Row = ({ label, value }: { label: string; value: number | string }) => {
  return (
    <div
      className="flex justify-between items-center py-2.5 border-b last:border-none"
      style={{ borderColor: "var(--color-border)" }}
    >
      <span className="text-sm" style={{ color: "var(--color-secondary)" }}>{label}</span>
      <span className="text-sm font-semibold" style={{ color: "var(--color-text)" }}>{value}</span>
    </div>
  );
};
