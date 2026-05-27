import { useState, useCallback, useRef } from "react";
import type { PipelineState, LogEntry, AgentPhase } from "../types/pipeline";

const DEFAULT_METRICS = { p99: 180, error_rate: 0.3, status: "nominal" as const, label: "System nominal" };

const INITIAL: PipelineState = {
  status: "idle",
  phase: "idle",
  logs: [],
  metrics: DEFAULT_METRICS,
  anomaly: null,
  diagnosis: null,
  operation: null,
  elapsed: 0,
  runCount: 0,
};

let logIdCounter = 0;
function mkId() { return `log-${++logIdCounter}-${Date.now()}`; }

export function usePipeline() {
  const [state, setState] = useState<PipelineState>(INITIAL);
  const esRef = useRef<EventSource | null>(null);
  const startRef = useRef<number>(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const run = useCallback(() => {
    if (esRef.current) { esRef.current.close(); }
    if (timerRef.current) clearInterval(timerRef.current);

    startRef.current = Date.now();
    setState(prev => ({
      ...INITIAL,
      runCount: prev.runCount + 1,
      status: "running",
      phase: "watcher",
      metrics: DEFAULT_METRICS,
    }));

    timerRef.current = setInterval(() => {
      setState(prev => ({ ...prev, elapsed: Math.floor((Date.now() - startRef.current) / 1000) }));
    }, 1000);

    const es = new EventSource("/api/pipeline/run");
    esRef.current = es;

    const addLog = (agent: string, message: string, level: LogEntry["level"] = "info") => {
      const entry: LogEntry = { id: mkId(), ts: new Date().toLocaleTimeString("en-US", { hour12: false, hour: "2-digit", minute: "2-digit", second: "2-digit" }) + "." + String(Date.now() % 1000).padStart(3, "0"), agent, message, level };
      setState(prev => ({ ...prev, logs: [...prev.logs.slice(-200), entry] }));
    };

    es.addEventListener("log", (e) => {
      const d = JSON.parse(e.data);
      addLog(d.agent || "SYSTEM", d.message, d.level || "info");
    });

    es.addEventListener("phase", (e) => {
      const d = JSON.parse(e.data);
      setState(prev => ({ ...prev, phase: d.phase as AgentPhase }));
      addLog("ORCHESTRATOR", `→ Phase: ${d.label} — ${d.description}`);
    });

    es.addEventListener("metrics", (e) => {
      const d = JSON.parse(e.data);
      setState(prev => ({
        ...prev,
        metrics: { p99: d.p99, error_rate: d.error_rate, status: d.status, label: d.label },
      }));
    });

    es.addEventListener("anomaly", (e) => {
      const d = JSON.parse(e.data);
      const inc = d.incident || {};
      const metrics = inc.metrics || {};
      setState(prev => ({
        ...prev,
        anomaly: {
          incident_id: inc.incident_id || "INC-DEMO",
          model_name: inc.model_name || "demo-iris-2",
          severity: inc.severity || "CRITICAL",
          p99: metrics.p99_latency_ms || d.p99 || 1134,
          error_rate: metrics.error_rate_pct || d.error_rate || 14.2,
          hypothesis: inc.agent_hypothesis || "",
        },
      }));
    });

    es.addEventListener("diagnosis", (e) => {
      const d = JSON.parse(e.data);
      const rc = d.root_cause || {};
      setState(prev => ({
        ...prev,
        diagnosis: {
          root_cause_type: rc.type || "CPU_THROTTLING",
          root_cause_desc: rc.description || "",
          runbook: d.runbook || rc.runbook_ref || "RB-001",
          confidence: d.confidence || 0.91,
        },
      }));
    });

    es.addEventListener("operation", (e) => {
      const d = JSON.parse(e.data);
      setState(prev => ({
        ...prev,
        phase: "hitl",
        operation: {
          branch: d.branch || "",
          commit: d.commit || "",
          mr_url: d.mr_url || "",
          status: d.status || "AWAITING_REVIEW",
          auto_merge_eligible: d.result?.auto_merge_eligible ?? true,
        },
      }));
    });

    es.addEventListener("complete", (e) => {
      const d = JSON.parse(e.data);
      const s = d.summary || {};
      if (timerRef.current) clearInterval(timerRef.current);
      setState(prev => ({
        ...prev,
        status: "complete",
        phase: "complete",
        elapsed: s.elapsed_seconds || prev.elapsed,
        operation: prev.operation ? { ...prev.operation, auto_merge_eligible: s.auto_merge_eligible ?? true } : null,
      }));
      es.close();
    });

    es.addEventListener("done", (e) => {
      const d = JSON.parse(e.data);
      if (timerRef.current) clearInterval(timerRef.current);
      setState(prev => ({ ...prev, status: d.code === 0 ? "complete" : "error", phase: "complete" }));
      es.close();
    });

    es.onerror = () => {
      if (timerRef.current) clearInterval(timerRef.current);
      setState(prev => ({ ...prev, status: "complete", phase: "complete" }));
      es.close();
    };
  }, []);

  const reset = useCallback(() => {
    if (esRef.current) esRef.current.close();
    if (timerRef.current) clearInterval(timerRef.current);
    setState(prev => ({ ...INITIAL, runCount: prev.runCount }));
  }, []);

  return { state, run, reset };
}
