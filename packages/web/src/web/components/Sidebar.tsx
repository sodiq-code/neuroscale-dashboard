import { motion } from "framer-motion";
import type { AgentPhase } from "../types/pipeline";

interface Props {
  phase: AgentPhase;
  status: string;
  runCount: number;
}

const AGENTS = [
  { key: "watcher", label: "Watcher", model: "Gemini 1.5 Flash", color: "#06b6d4", icon: "👁" },
  { key: "diagnostician", label: "Diagnostician", model: "Gemini 1.5 Pro", color: "#8b5cf6", icon: "🔬" },
  { key: "operator", label: "Operator", model: "Gemini 1.5 Pro", color: "#f97316", icon: "⚙️" },
];

const MCP_CONNECTIONS = [
  { label: "Arize Phoenix", status: "connected", color: "#06b6d4" },
  { label: "GitLab MCP", status: "connected", color: "#10b981" },
];

const RUNBOOKS = ["RB-001", "RB-002", "RB-005", "RB-007", "RB-009"];

export function Sidebar({ phase, status, runCount }: Props) {
  const agentStatus = (key: string) => {
    if (status === "idle") return "idle";
    if (status === "complete") return "done";
    if (phase === key) return "active";
    const order = ["watcher", "diagnostician", "operator", "hitl"];
    return order.indexOf(key) < order.indexOf(phase) ? "done" : "idle";
  };

  return (
    <div
      className="flex flex-col h-full border-r"
      style={{ background: "#040f1f", borderColor: "#1a2744", width: 220, flexShrink: 0 }}
    >
      {/* Brand */}
      <div className="px-5 py-5 border-b" style={{ borderColor: "#1a2744" }}>
        <div className="flex items-center gap-2.5">
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center text-base font-bold"
            style={{ background: "linear-gradient(135deg, #06b6d4, #8b5cf6)", color: "white" }}
          >
            N
          </div>
          <div>
            <div className="font-display font-bold text-sm" style={{ color: "#f1f5f9" }}>NeuroScale</div>
            <div className="font-mono text-xs" style={{ color: "#334155" }}>Autonomous AI SRE</div>
          </div>
        </div>
        {runCount > 0 && (
          <div className="mt-3 font-mono text-xs px-2 py-1 rounded" style={{ background: "rgba(6,182,212,0.08)", color: "#06b6d4" }}>
            RUN-{String(runCount).padStart(4, "0")}
          </div>
        )}
      </div>

      {/* Agents */}
      <div className="px-4 py-4 border-b" style={{ borderColor: "#1a2744" }}>
        <div className="font-mono text-xs uppercase tracking-widest mb-3" style={{ color: "#334155" }}>
          Agents
        </div>
        <div className="space-y-2">
          {AGENTS.map((agent) => {
            const s = agentStatus(agent.key);
            return (
              <motion.div
                key={agent.key}
                className="flex items-center gap-2.5 rounded-lg px-3 py-2"
                style={{
                  background: s === "active" ? `rgba(${agent.color === "#06b6d4" ? "6,182,212" : agent.color === "#8b5cf6" ? "139,92,246" : "249,115,22"},0.08)` : "transparent",
                  border: `1px solid ${s === "active" ? agent.color : s === "done" ? "rgba(16,185,129,0.3)" : "#1a2744"}`,
                }}
              >
                <motion.div
                  className="w-2 h-2 rounded-full"
                  style={{ background: s === "active" ? agent.color : s === "done" ? "#10b981" : "#1a2744" }}
                  animate={s === "active" ? { opacity: [1, 0.3, 1] } : {}}
                  transition={{ repeat: Infinity, duration: 1 }}
                />
                <div className="flex-1 min-w-0">
                  <div className="font-display font-semibold text-xs" style={{ color: s === "active" ? agent.color : s === "done" ? "#10b981" : "#64748b" }}>
                    {agent.label}
                  </div>
                  <div className="font-mono text-xs" style={{ color: "#334155", fontSize: 10 }}>
                    {agent.model}
                  </div>
                </div>
                <span className="text-xs">{s === "done" ? "✅" : s === "active" ? agent.icon : ""}</span>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* MCP Connections */}
      <div className="px-4 py-4 border-b" style={{ borderColor: "#1a2744" }}>
        <div className="font-mono text-xs uppercase tracking-widest mb-3" style={{ color: "#334155" }}>
          MCP Servers
        </div>
        <div className="space-y-2">
          {MCP_CONNECTIONS.map(({ label, color }) => (
            <div key={label} className="flex items-center gap-2">
              <motion.div
                className="w-1.5 h-1.5 rounded-full"
                style={{ background: color }}
                animate={{ opacity: [1, 0.4, 1] }}
                transition={{ repeat: Infinity, duration: 2 }}
              />
              <span className="font-mono text-xs" style={{ color: "#64748b" }}>{label}</span>
              <span className="font-mono text-xs ml-auto" style={{ color }}>●</span>
            </div>
          ))}
        </div>
      </div>

      {/* Runbooks */}
      <div className="px-4 py-4 border-b" style={{ borderColor: "#1a2744" }}>
        <div className="font-mono text-xs uppercase tracking-widest mb-3" style={{ color: "#334155" }}>
          RAG Corpus
        </div>
        <div className="space-y-1">
          {RUNBOOKS.map(rb => (
            <div key={rb} className="flex items-center gap-1.5">
              <span className="text-xs">📄</span>
              <span className="font-mono text-xs" style={{ color: "#475569", fontSize: 10 }}>{rb}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Footer links */}
      <div className="mt-auto px-4 py-4 space-y-2">
        <div
          className="font-mono text-xs text-center px-2 py-1 rounded"
          style={{ background: "rgba(16,185,129,0.06)", color: "#10b981", border: "1px solid rgba(16,185,129,0.15)", fontSize: 10 }}
        >
          DEMO MODE · zero credentials
        </div>
        <div className="flex gap-3 justify-center">
          <a
            href="https://github.com/sodiq-code/neuroscale-agents"
            target="_blank"
            rel="noopener noreferrer"
            className="font-mono text-xs"
            style={{ color: "#334155", textDecoration: "none" }}
            onMouseEnter={e => (e.currentTarget.style.color = "#06b6d4")}
            onMouseLeave={e => (e.currentTarget.style.color = "#334155")}
          >
            GitHub
          </a>
          <a
            href="https://youtu.be/t-zyw6tyBo8"
            target="_blank"
            rel="noopener noreferrer"
            className="font-mono text-xs"
            style={{ color: "#334155", textDecoration: "none" }}
            onMouseEnter={e => (e.currentTarget.style.color = "#06b6d4")}
            onMouseLeave={e => (e.currentTarget.style.color = "#334155")}
          >
            Demo Video
          </a>
        </div>
        <div className="font-mono text-center" style={{ color: "#1e2d4a", fontSize: 9 }}>
          Google Cloud Rapid Agent Hackathon
        </div>
      </div>
    </div>
  );
}
