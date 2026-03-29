import { motion } from "framer-motion";

export const StatCard = ({ title, value }: { title: string; value: number | string }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ scale: 1.02 }}
      className="p-5 rounded-2xl border"
      style={{ background: "var(--color-surface)", borderColor: "var(--color-border)" }}
    >
      <p className="text-xs font-medium uppercase tracking-wider" style={{ color: "var(--color-secondary)" }}>
        {title}
      </p>
      <p className="text-3xl font-bold mt-2" style={{ color: "var(--color-text)" }}>
        {value}
      </p>
    </motion.div>
  );
};
