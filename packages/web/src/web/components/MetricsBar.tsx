import { motion, AnimatePresence } from "framer-motion";
import type { Metrics, AnomalyData, DiagnosisData } from "../types/pipeline";

interface Props {
  metrics: Metrics;
  anomaly: AnomalyData | null;
  diagnosis: DiagnosisData | null;
  elapsed: number;
  status: string;
}

function AnimatedNumber({ value, decimals = 0 }: { value: number; decimals?: number }) {
  return (
    <motion.span
      key={value.toFixed(decimals)}
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      {value.toFixed(decimals)}
    </motion.span>
  );
}

function MetricCard({
  label, value, unit, color, sublabel, pulse
}: {
  label: string;
  value: React.ReactNode;
  unit?: string;
  color: string;
  sublabel?: string;
  pulse?: boolean;
}) {
  return (
    <motion.div
      className="flex-1 rounded-xl border p-4 relative overflow-hidden"
      style={{
        background: "rgba(10,22,40,0.8)",
        borderColor: pulse ? color : "#1a2744",
        boxShadow: pulse ? `0 0 20px ${color}30` : "none",
        transition: "all 0.4s ease",
        minWidth: 120,
      }}
    >
      {pulse && (
        <motion.div
          className="absolute inset-0 rounded-xl pointer-events-none"
          animate={{ opacity: [0.08, 0.02, 0.08] }}
          transition={{ repeat: Infinity, duration: 2 }}
          style={{ background: color }}
        />
      )}
      <div className="relative z-10">
        <div className="font-mono text-xs uppercase tracking-widest mb-2" style={{ color: "#475569" }}>
          {label}
        </div>
        <div className="font-display font-bold text-2xl" style={{ color }}>
          {value}{unit && <span className="text-base ml-0.5 font-normal opacity-70">{unit}</span>}
        </div>
        {sublabel && (
          <div className="font-mono text-xs mt-1.5" style={{ color: "#334155" }}>
            {sublabel}
          </div>
        )}
      </div>
    </motion.div>
  );
}

export function MetricsBar({ metrics, anomaly, diagnosis, elapsed, status }: Props) {
  const isCritical = metrics.status === "critical";
  const conf = diagnosis?.confidence;

  return (
    <div className="flex gap-3 w-full flex-wrap">
      <MetricCard
        label="P99 Latency"
        value={<AnimatedNumber value={metrics.p99} />}
        unit="ms"
        color={isCritical ? "#ef4444" : "#10b981"}
        sublabel={`SLO: 500ms`}
        pulse={isCritical}
      />
      <MetricCard
        label="Error Rate"
        value={<AnimatedNumber value={metrics.error_rate} decimals={1} />}
        unit="%"
        color={metrics.error_rate > 5 ? "#ef4444" : "#10b981"}
        sublabel="Threshold: 5%"
        pulse={metrics.error_rate > 5}
      />
      <MetricCard
        label="Severity"
        value={
          <AnimatePresence mode="wait">
            <motion.span
              key={anomaly?.severity || "nominal"}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
            >
              {anomaly?.severity || "NOMINAL"}
            </motion.span>
          </AnimatePresence>
        }
        color={anomaly ? "#ef4444" : "#10b981"}
        sublabel={anomaly?.model_name || "demo-iris-2"}
        pulse={!!anomaly}
      />
      <MetricCard
        label="Confidence"
        value={
          conf !== undefined
            ? <AnimatedNumber value={conf * 100} />
            : <span>—</span>
        }
        unit={conf !== undefined ? "%" : undefined}
        color={conf !== undefined ? (conf >= 0.9 ? "#10b981" : "#f59e0b") : "#334155"}
        sublabel={conf !== undefined ? (conf >= 0.9 ? "Auto-merge eligible" : "Manual review") : "Awaiting diagnosis"}
      />
      <MetricCard
        label="Root Cause"
        value={
          <span className="text-lg">
            {diagnosis?.root_cause_type?.replace(/_/g, " ") || "—"}
          </span>
        }
        color={diagnosis ? "#f97316" : "#334155"}
        sublabel={diagnosis?.runbook || "Awaiting analysis"}
      />
      <MetricCard
        label="Elapsed"
        value={<AnimatedNumber value={elapsed} />}
        unit="s"
        color={status === "complete" ? "#10b981" : "#06b6d4"}
        sublabel={status === "complete" ? "Pipeline complete" : status === "running" ? "Running…" : "Ready"}
      />
    </div>
  );
}
