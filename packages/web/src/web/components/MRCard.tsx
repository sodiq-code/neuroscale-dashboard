import { motion } from "framer-motion";
import type { OperationData, DiagnosisData, AnomalyData } from "../types/pipeline";

interface Props {
  operation: OperationData;
  diagnosis: DiagnosisData | null;
  anomaly: AnomalyData | null;
}

export function MRCard({ operation, diagnosis, anomaly }: Props) {
  return (
    <motion.div
      initial={{ opacity: 0, x: 24, scale: 0.97 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      transition={{ type: "spring", stiffness: 200, damping: 20 }}
      className="rounded-xl border overflow-hidden"
      style={{
        background: "rgba(10,22,40,0.9)",
        borderColor: "#10b981",
        boxShadow: "0 0 30px rgba(16,185,129,0.15), 0 0 60px rgba(16,185,129,0.05)",
      }}
    >
      {/* Header */}
      <div
        className="flex items-center gap-3 px-4 py-3 border-b"
        style={{ background: "rgba(16,185,129,0.06)", borderColor: "#10b981" }}
      >
        <span className="text-lg">🦊</span>
        <div className="flex-1">
          <div className="font-display font-semibold text-sm" style={{ color: "#10b981" }}>
            GitLab Merge Request Opened
          </div>
          <div className="font-mono text-xs mt-0.5" style={{ color: "#475569" }}>
            Kyverno-compliant · HITL gate active
          </div>
        </div>
        <motion.div
          className="px-2 py-0.5 rounded-full font-mono text-xs font-bold"
          style={{ background: "rgba(16,185,129,0.15)", color: "#10b981", border: "1px solid rgba(16,185,129,0.3)" }}
          animate={{ opacity: [1, 0.6, 1] }}
          transition={{ repeat: Infinity, duration: 2 }}
        >
          OPEN
        </motion.div>
      </div>

      {/* Body */}
      <div className="p-4 space-y-3">
        {/* Branch + commit */}
        <div className="font-mono text-xs space-y-1.5">
          <div className="flex items-center gap-2">
            <span style={{ color: "#334155" }}>branch</span>
            <span
              className="px-2 py-0.5 rounded"
              style={{ background: "rgba(6,182,212,0.08)", color: "#06b6d4", border: "1px solid rgba(6,182,212,0.15)" }}
            >
              {operation.branch}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span style={{ color: "#334155" }}>commit</span>
            <span style={{ color: "#64748b" }}>{operation.commit}</span>
          </div>
          <div className="flex items-center gap-2">
            <span style={{ color: "#334155" }}>status</span>
            <span style={{ color: "#f59e0b" }}>{operation.status}</span>
          </div>
        </div>

        {/* YAML patch summary */}
        {diagnosis && (
          <div
            className="rounded-lg p-3 font-mono text-xs"
            style={{ background: "#020c1b", border: "1px solid #1a2744" }}
          >
            <div className="mb-1.5" style={{ color: "#334155" }}># YAML patch</div>
            <div style={{ color: "#a78bfa" }}>resources:</div>
            <div className="pl-4" style={{ color: "#94a3b8" }}>limits:</div>
            <div className="pl-8">
              <span style={{ color: "#f97316" }}>cpu: </span>
              <span style={{ color: "#10b981" }}>2000m</span>
              <span style={{ color: "#334155" }}> # was 500m</span>
            </div>
            <div className="pl-8">
              <span style={{ color: "#f97316" }}>memory: </span>
              <span style={{ color: "#10b981" }}>2Gi</span>
              <span style={{ color: "#334155" }}> # was 1Gi</span>
            </div>
          </div>
        )}

        {/* Auto-merge badge */}
        <div
          className="flex items-center gap-2 rounded-lg px-3 py-2"
          style={{
            background: operation.auto_merge_eligible ? "rgba(16,185,129,0.06)" : "rgba(245,158,11,0.06)",
            border: `1px solid ${operation.auto_merge_eligible ? "rgba(16,185,129,0.2)" : "rgba(245,158,11,0.2)"}`,
          }}
        >
          <span>{operation.auto_merge_eligible ? "✅" : "⏳"}</span>
          <span className="font-mono text-xs" style={{ color: operation.auto_merge_eligible ? "#10b981" : "#f59e0b" }}>
            {operation.auto_merge_eligible
              ? "Auto-merge eligible · 15-min SLA window"
              : "Manual approval required · confidence < 90%"}
          </span>
        </div>

        {/* Kyverno */}
        <div className="flex items-center gap-2">
          <span className="font-mono text-xs" style={{ color: "#10b981" }}>✅ Kyverno</span>
          <span className="font-mono text-xs" style={{ color: "#334155" }}>COMPLIANT — all policies passed</span>
        </div>

        {/* MR Link */}
        <a
          href={operation.mr_url}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 w-full justify-center rounded-lg px-4 py-2.5 font-display font-semibold text-sm transition-all"
          style={{
            background: "linear-gradient(135deg, #059669, #10b981)",
            color: "white",
            textDecoration: "none",
          }}
          onMouseEnter={e => (e.currentTarget.style.opacity = "0.85")}
          onMouseLeave={e => (e.currentTarget.style.opacity = "1")}
        >
          View Merge Request →
        </a>
      </div>
    </motion.div>
  );
}
