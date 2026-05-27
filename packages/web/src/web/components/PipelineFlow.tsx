import { motion, AnimatePresence } from "framer-motion";
import type { AgentPhase } from "../types/pipeline";

interface Props {
  phase: AgentPhase;
  status: string;
}

const PHASES: AgentPhase[] = ["watcher", "diagnostician", "operator", "hitl"];

const NODE_CONFIG = {
  idle: { icon: "📡", label: "Arize Phoenix", sub: "MCP · get-spans", color: "#06b6d4", border: "#0e4f61" },
  watcher: { icon: "👁", label: "Watcher", sub: "Gemini 1.5 Flash", color: "#06b6d4", border: "#0e4f61" },
  diagnostician: { icon: "🔬", label: "Diagnostician", sub: "Gemini 1.5 Pro + RAG", color: "#8b5cf6", border: "#4c1d95" },
  operator: { icon: "⚙️", label: "Operator", sub: "GitLab MCP", color: "#f97316", border: "#7c2d12" },
  hitl: { icon: "👤", label: "HITL Gate", sub: "Human Review", color: "#f59e0b", border: "#78350f" },
  complete: { icon: "🚀", label: "ArgoCD", sub: "Auto-Sync · GKE", color: "#10b981", border: "#064e3b" },
};

function phaseIndex(p: AgentPhase): number {
  return PHASES.indexOf(p);
}

export function PipelineFlow({ phase, status }: Props) {
  const currentIdx = phaseIndex(phase);

  const nodes = [
    { key: "watcher", ...NODE_CONFIG.watcher },
    { key: "diagnostician", ...NODE_CONFIG.diagnostician },
    { key: "operator", ...NODE_CONFIG.operator },
    { key: "hitl", ...NODE_CONFIG.hitl },
    { key: "complete", ...NODE_CONFIG.complete },
  ];

  // Source node (Arize Phoenix)
  const sourceNode = NODE_CONFIG.idle;

  return (
    <div className="flex flex-col items-center w-full py-4">
      {/* Source */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col items-center"
      >
        <div
          className="flex flex-col items-center justify-center rounded-xl px-6 py-3 border"
          style={{
            background: "rgba(6,182,212,0.05)",
            borderColor: status !== "idle" ? "#06b6d4" : "#1a2744",
            minWidth: 160,
            boxShadow: status !== "idle" ? "0 0 16px rgba(6,182,212,0.2)" : "none",
          }}
        >
          <span className="text-2xl">{sourceNode.icon}</span>
          <span className="font-display font-semibold text-sm mt-1" style={{ color: sourceNode.color }}>{sourceNode.label}</span>
          <span className="font-mono text-xs mt-0.5" style={{ color: "#475569" }}>{sourceNode.sub}</span>
        </div>
        <motion.div
          className="w-0.5 h-6"
          style={{ background: status !== "idle" ? "#06b6d4" : "#1a2744" }}
          animate={status !== "idle" ? { opacity: [0.4, 1, 0.4] } : { opacity: 0.3 }}
          transition={{ repeat: Infinity, duration: 1.5 }}
        />
      </motion.div>

      {/* A2A Protocol label */}
      <AnimatePresence>
        {status !== "idle" && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="font-mono text-xs px-3 py-1 rounded-full mb-1"
            style={{ background: "rgba(6,182,212,0.08)", color: "#06b6d4", border: "1px solid rgba(6,182,212,0.2)" }}
          >
            A2A Protocol
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main pipeline row */}
      <div className="flex items-center gap-2 w-full justify-center flex-wrap">
        {nodes.map((node, i) => {
          const nodePhase = node.key as AgentPhase;
          const nodeIdx = phaseIndex(nodePhase === "complete" ? "complete" as AgentPhase : nodePhase);
          const isDone = status === "complete" || (currentIdx > nodeIdx && status === "running");
          const isActive = phase === nodePhase && status === "running";
          const isPending = !isDone && !isActive;

          return (
            <div key={node.key} className="flex items-center gap-2">
              {/* Arrow from previous */}
              {i > 0 && (
                <motion.div
                  className="flex items-center"
                  animate={
                    isDone || isActive
                      ? { opacity: [0.5, 1, 0.5] }
                      : { opacity: 0.2 }
                  }
                  transition={{ repeat: Infinity, duration: 1.2, delay: i * 0.1 }}
                >
                  <svg width="32" height="12" viewBox="0 0 32 12" fill="none">
                    <path
                      d="M0 6 H24 M20 2 L28 6 L20 10"
                      stroke={isDone ? "#10b981" : isActive ? node.color : "#1a2744"}
                      strokeWidth="1.5"
                      strokeLinecap="round"
                    />
                  </svg>
                </motion.div>
              )}

              {/* Node */}
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.1 }}
                className="flex flex-col items-center justify-center rounded-xl px-4 py-3 border cursor-default select-none"
                style={{
                  minWidth: 140,
                  background: isActive
                    ? `rgba(${node.color === "#06b6d4" ? "6,182,212" : node.color === "#8b5cf6" ? "139,92,246" : node.color === "#f97316" ? "249,115,22" : node.color === "#f59e0b" ? "245,158,11" : "16,185,129"},0.08)`
                    : isDone
                    ? "rgba(16,185,129,0.04)"
                    : "rgba(10,22,40,0.8)",
                  borderColor: isActive ? node.color : isDone ? "#10b981" : "#1a2744",
                  boxShadow: isActive
                    ? `0 0 20px ${node.color}40, 0 0 40px ${node.color}15`
                    : isDone
                    ? "0 0 12px rgba(16,185,129,0.15)"
                    : "none",
                  transition: "all 0.4s ease",
                }}
              >
                <motion.span
                  className="text-2xl"
                  animate={isActive ? { scale: [1, 1.15, 1] } : { scale: 1 }}
                  transition={{ repeat: Infinity, duration: 1.5 }}
                >
                  {isDone ? "✅" : node.icon}
                </motion.span>
                <span
                  className="font-display font-semibold text-sm mt-1"
                  style={{ color: isActive ? node.color : isDone ? "#10b981" : "#64748b" }}
                >
                  {node.label}
                </span>
                <span className="font-mono text-xs mt-0.5" style={{ color: "#334155" }}>
                  {node.sub}
                </span>

                {/* Active pulse ring */}
                {isActive && (
                  <motion.div
                    className="absolute inset-0 rounded-xl pointer-events-none"
                    animate={{ boxShadow: [`0 0 0 0 ${node.color}60`, `0 0 0 10px ${node.color}00`] }}
                    transition={{ repeat: Infinity, duration: 1.5 }}
                  />
                )}
              </motion.div>
            </div>
          );
        })}
      </div>

      {/* Down arrow to result */}
      <AnimatePresence>
        {(status === "complete") && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col items-center mt-2"
          >
            <motion.div
              className="w-0.5 h-5"
              style={{ background: "#10b981" }}
            />
            <div
              className="font-mono text-xs px-4 py-1.5 rounded-full"
              style={{ background: "rgba(16,185,129,0.1)", color: "#10b981", border: "1px solid rgba(16,185,129,0.3)" }}
            >
              ✅ Detection → MR: under 60 seconds · Zero credentials
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
