export const SkeletonRow = () => {
  return (
    <tr className="animate-pulse">
      {[["3/4", "p-3"], ["full", ""], ["1/2", ""], ["1/3", ""]].map(([w, cls], i) => (
        <td key={i} className={cls}>
          <div
            className={`h-4 rounded w-${w}`}
            style={{ background: "var(--color-surface-raised)" }}
          />
        </td>
      ))}
    </tr>
  );
};
