import { motion, AnimatePresence } from "framer-motion";
import { usePipeline } from "../hooks/usePipeline";
import { Sidebar } from "../components/Sidebar";
import { PipelineFlow } from "../components/PipelineFlow";
import { MetricsBar } from "../components/MetricsBar";
import { TerminalLog } from "../components/TerminalLog";
import { MRCard } from "../components/MRCard";

export default function Index() {
  const { state, run, reset } = usePipeline();
  const { status, phase, logs, metrics, anomaly, diagnosis, operation, elapsed, runCount } = state;

  const isRunning = status === "running";
  const isComplete = status === "complete";
  const isIdle = status === "idle";

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-mesh">
      {/* Sidebar */}
      <Sidebar phase={phase} status={status} runCount={runCount} />

      {/* Main content */}
      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
        {/* Top bar */}
        <div
          className="flex items-center gap-4 px-6 py-3 border-b flex-shrink-0"
          style={{ background: "rgba(4,15,31,0.9)", borderColor: "#1a2744" }}
        >
          <div className="flex-1">
            <h1 className="font-display font-bold text-base" style={{ color: "#f1f5f9" }}>
              Command Center
            </h1>
            <p className="font-mono text-xs mt-0.5" style={{ color: "#334155" }}>
              Anomaly Detected → Root Cause → GitLab MR · Under 60 seconds
            </p>
          </div>

          {/* Status indicator */}
          <AnimatePresence mode="wait">
            {isRunning && (
              <motion.div
                key="running"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                className="flex items-center gap-2 px-3 py-1.5 rounded-full"
                style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)" }}
              >
                <motion.div
                  className="w-2 h-2 rounded-full"
                  style={{ background: "#ef4444" }}
                  animate={{ opacity: [1, 0.3, 1] }}
                  transition={{ repeat: Infinity, duration: 0.8 }}
                />
                <span className="font-mono text-xs font-bold" style={{ color: "#ef4444" }}>PIPELINE ACTIVE</span>
              </motion.div>
            )}
            {isComplete && (
              <motion.div
                key="complete"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex items-center gap-2 px-3 py-1.5 rounded-full"
                style={{ background: "rgba(16,185,129,0.1)", border: "1px solid rgba(16,185,129,0.3)" }}
              >
                <div className="w-2 h-2 rounded-full" style={{ background: "#10b981" }} />
                <span className="font-mono text-xs font-bold" style={{ color: "#10b981" }}>REMEDIATED</span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Hackathon badge */}
          <div
            className="font-mono text-xs px-3 py-1.5 rounded-full hidden md:flex items-center gap-1.5"
            style={{ background: "rgba(139,92,246,0.08)", border: "1px solid rgba(139,92,246,0.2)", color: "#8b5cf6" }}
          >
            <span>☁️</span> Google Cloud Hackathon
          </div>
        </div>

        {/* Pipeline flow diagram */}
        <div
          className="flex-shrink-0 px-6 border-b"
          style={{ background: "rgba(2,8,23,0.6)", borderColor: "#1a2744" }}
        >
          <PipelineFlow phase={phase} status={status} />
        </div>

        {/* Metrics bar */}
        <div className="flex-shrink-0 px-6 py-4 border-b" style={{ borderColor: "#1a2744" }}>
          <MetricsBar
            metrics={metrics}
            anomaly={anomaly}
            diagnosis={diagnosis}
            elapsed={elapsed}
            status={status}
          />
        </div>

        {/* Bottom split: terminal + right panel */}
        <div className="flex flex-1 min-h-0 gap-4 px-6 py-4 overflow-hidden">
          {/* Terminal log */}
          <div className="flex-1 min-w-0 min-h-0">
            <TerminalLog logs={logs} isRunning={isRunning} />
          </div>

          {/* Right panel: CTA or MR card */}
          <div className="flex flex-col gap-4" style={{ width: 300, flexShrink: 0 }}>
            <AnimatePresence mode="wait">
              {isIdle && (
                <motion.div
                  key="cta"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="flex flex-col gap-4"
                >
                  {/* Main CTA */}
                  <div
                    className="rounded-xl border p-5 flex flex-col items-center text-center gap-4"
                    style={{ background: "rgba(10,22,40,0.8)", borderColor: "#1a2744" }}
                  >
                    <motion.div
                      className="w-14 h-14 rounded-2xl flex items-center justify-center text-2xl"
                      style={{ background: "linear-gradient(135deg, rgba(6,182,212,0.15), rgba(139,92,246,0.15))", border: "1px solid rgba(6,182,212,0.2)" }}
                      animate={{ scale: [1, 1.04, 1] }}
                      transition={{ repeat: Infinity, duration: 3 }}
                    >
                      🚀
                    </motion.div>
                    <div>
                      <div className="font-display font-bold text-sm mb-1" style={{ color: "#f1f5f9" }}>
                        Ready to run
                      </div>
                      <div className="font-mono text-xs" style={{ color: "#475569" }}>
                        Three AI agents will detect the anomaly, diagnose root cause, and open a GitLab MR — in real time.
                      </div>
                    </div>
                    <button
                      onClick={run}
                      className="w-full font-display font-bold text-sm py-3 rounded-xl transition-all"
                      style={{
                        background: "linear-gradient(135deg, #0891b2, #06b6d4)",
                        color: "white",
                        border: "none",
                        cursor: "pointer",
                        boxShadow: "0 4px 24px rgba(6,182,212,0.25)",
                      }}
                      onMouseEnter={e => {
                        (e.currentTarget as HTMLButtonElement).style.transform = "translateY(-1px)";
                        (e.currentTarget as HTMLButtonElement).style.boxShadow = "0 8px 32px rgba(6,182,212,0.35)";
                      }}
                      onMouseLeave={e => {
                        (e.currentTarget as HTMLButtonElement).style.transform = "translateY(0)";
                        (e.currentTarget as HTMLButtonElement).style.boxShadow = "0 4px 24px rgba(6,182,212,0.25)";
                      }}
                    >
                      ⚡ Inject Anomaly & Run Pipeline
                    </button>
                  </div>

                  {/* Stats */}
                  <div
                    className="rounded-xl border p-4 space-y-2"
                    style={{ background: "rgba(10,22,40,0.6)", borderColor: "#1a2744" }}
                  >
                    {[
                      ["Detection-to-MR", "< 60 seconds"],
                      ["Manual steps", "Zero"],
                      ["Credentials needed", "None"],
                      ["Agents", "3 (A2A protocol)"],
                      ["Runbooks", "5 (TF-IDF RAG)"],
                    ].map(([k, v]) => (
                      <div key={k} className="flex justify-between">
                        <span className="font-mono text-xs" style={{ color: "#334155" }}>{k}</span>
                        <span className="font-mono text-xs font-bold" style={{ color: "#06b6d4" }}>{v}</span>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}

              {isRunning && (
                <motion.div
                  key="running-panel"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="rounded-xl border p-5 flex flex-col items-center text-center gap-4"
                  style={{ background: "rgba(10,22,40,0.8)", borderColor: "#1a2744" }}
                >
                  <motion.div
                    className="w-12 h-12 rounded-full border-2"
                    style={{ borderColor: "#06b6d4", borderTopColor: "transparent" }}
                    animate={{ rotate: 360 }}
                    transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
                  />
                  <div>
                    <div className="font-display font-bold text-sm" style={{ color: "#f1f5f9" }}>
                      Agents running…
                    </div>
                    <div className="font-mono text-xs mt-1" style={{ color: "#475569" }}>
                      {phase === "watcher" && "Watcher polling Arize Phoenix MCP…"}
                      {phase === "diagnostician" && "Diagnostician searching RAG runbooks…"}
                      {phase === "operator" && "Operator calling GitLab MCP…"}
                      {phase === "hitl" && "HITL gate — awaiting review…"}
                    </div>
                  </div>
                  <div className="font-display font-bold text-3xl" style={{ color: "#06b6d4" }}>
                    {elapsed}s
                  </div>
                </motion.div>
              )}

              {isComplete && operation && (
                <motion.div key="mr-card" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                  <MRCard operation={operation} diagnosis={diagnosis} anomaly={anomaly} />
                  <motion.button
                    onClick={run}
                    className="w-full mt-3 font-mono text-xs py-2 rounded-lg"
                    style={{
                      background: "rgba(10,22,40,0.6)",
                      border: "1px solid #1a2744",
                      color: "#475569",
                      cursor: "pointer",
                    }}
                    whileHover={{ borderColor: "#06b6d4", color: "#06b6d4" }}
                  >
                    ↺ Run again
                  </motion.button>
                </motion.div>
              )}

              {isComplete && !operation && (
                <motion.div
                  key="no-op"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="rounded-xl border p-4 text-center"
                  style={{ background: "rgba(10,22,40,0.8)", borderColor: "#10b981" }}
                >
                  <div className="text-2xl mb-2">✅</div>
                  <div className="font-display font-semibold text-sm" style={{ color: "#10b981" }}>Complete</div>
                  <button
                    onClick={run}
                    className="mt-3 w-full font-mono text-xs py-2 rounded-lg"
                    style={{ background: "rgba(6,182,212,0.08)", border: "1px solid rgba(6,182,212,0.2)", color: "#06b6d4", cursor: "pointer" }}
                  >
                    Run again
                  </button>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Anomaly detail card (shows after anomaly detected) */}
            <AnimatePresence>
              {anomaly && (
                <motion.div
                  key="anomaly-card"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="rounded-xl border p-4"
                  style={{ background: "rgba(10,22,40,0.8)", borderColor: "rgba(239,68,68,0.4)", boxShadow: "0 0 20px rgba(239,68,68,0.1)" }}
                >
                  <div className="flex items-center gap-2 mb-3">
                    <motion.div
                      className="w-2 h-2 rounded-full"
                      style={{ background: "#ef4444" }}
                      animate={{ opacity: [1, 0.2, 1] }}
                      transition={{ repeat: Infinity, duration: 0.8 }}
                    />
                    <span className="font-display font-bold text-xs" style={{ color: "#ef4444" }}>
                      ANOMALY DETECTED
                    </span>
                  </div>
                  <div className="space-y-1.5 font-mono text-xs">
                    {[
                      ["Model", anomaly.model_name],
                      ["P99", `${anomaly.p99?.toFixed(0)}ms`],
                      ["Error", `${anomaly.error_rate?.toFixed(1)}%`],
                      ["Severity", anomaly.severity],
                    ].map(([k, v]) => (
                      <div key={k} className="flex justify-between">
                        <span style={{ color: "#334155" }}>{k}</span>
                        <span style={{ color: k === "Severity" ? "#ef4444" : "#f1f5f9" }}>{v}</span>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}
