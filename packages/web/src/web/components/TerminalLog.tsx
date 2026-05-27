import { useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { LogEntry } from "../types/pipeline";

interface Props {
  logs: LogEntry[];
  isRunning: boolean;
}

const AGENT_COLORS: Record<string, string> = {
  WATCHER: "#06b6d4",
  DIAGNOSTICIAN: "#8b5cf6",
  OPERATOR: "#f97316",
  ORCHESTRATOR: "#22d3ee",
  HITL: "#f59e0b",
  RAG: "#a78bfa",
  SYSTEM: "#64748b",
};

export function TerminalLog({ logs, isRunning }: Props) {
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [logs.length]);

  const agentColor = (agent: string) => AGENT_COLORS[agent] || "#94a3b8";

  return (
    <div
      className="flex flex-col h-full rounded-xl overflow-hidden border"
      style={{ background: "#020c1b", borderColor: "#1a2744" }}
    >
      {/* Terminal header */}
      <div
        className="flex items-center gap-2 px-4 py-2.5 border-b"
        style={{ background: "#040f1f", borderColor: "#1a2744" }}
      >
        <div className="flex gap-1.5">
          <div className="w-3 h-3 rounded-full" style={{ background: "#ef4444" }} />
          <div className="w-3 h-3 rounded-full" style={{ background: "#f59e0b" }} />
          <div className="w-3 h-3 rounded-full" style={{ background: "#10b981" }} />
        </div>
        <span className="font-mono text-xs ml-2" style={{ color: "#334155" }}>
          neuroscale-agents — A2A pipeline log
        </span>
        <div className="ml-auto flex items-center gap-2">
          {isRunning && (
            <motion.div
              className="flex items-center gap-1.5"
              animate={{ opacity: [1, 0.5, 1] }}
              transition={{ repeat: Infinity, duration: 1 }}
            >
              <div className="w-1.5 h-1.5 rounded-full" style={{ background: "#10b981" }} />
              <span className="font-mono text-xs" style={{ color: "#10b981" }}>LIVE</span>
            </motion.div>
          )}
          <span className="font-mono text-xs" style={{ color: "#1e2d4a" }}>
            {logs.length} lines
          </span>
        </div>
      </div>

      {/* Log content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-0.5">
        {logs.length === 0 ? (
          <div className="font-mono text-sm" style={{ color: "#1e2d4a" }}>
            <span style={{ color: "#334155" }}>$</span> waiting for pipeline…
            <span className="cursor" style={{ color: "#06b6d4" }}>█</span>
          </div>
        ) : (
          <AnimatePresence initial={false}>
            {logs.map((log) => (
              <motion.div
                key={log.id}
                initial={{ opacity: 0, x: -6 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.15 }}
                className="flex gap-2 font-mono text-xs leading-relaxed"
              >
                <span style={{ color: "#334155", flexShrink: 0 }}>[{log.ts}]</span>
                <span
                  className="font-bold"
                  style={{ color: agentColor(log.agent), flexShrink: 0, minWidth: 100 }}
                >
                  [{log.agent}]
                </span>
                <span style={{ color: log.level === "error" ? "#ef4444" : log.level === "warn" ? "#f59e0b" : "#94a3b8", wordBreak: "break-all" }}>
                  {log.message}
                </span>
              </motion.div>
            ))}
          </AnimatePresence>
        )}

        {isRunning && logs.length > 0 && (
          <div className="font-mono text-xs" style={{ color: "#334155" }}>
            <span className="cursor" style={{ color: "#06b6d4" }}>█</span>
          </div>
        )}
        <div ref={endRef} />
      </div>
    </div>
  );
}
