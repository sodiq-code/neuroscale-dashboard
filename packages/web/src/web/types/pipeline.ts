export type AgentPhase = "idle" | "watcher" | "diagnostician" | "operator" | "hitl" | "complete";

export type LogLevel = "info" | "debug" | "warn" | "error";

export interface LogEntry {
  id: string;
  ts: string;
  agent: string;
  message: string;
  level: LogLevel;
}

export interface Metrics {
  p99: number;
  error_rate: number;
  status: "nominal" | "critical" | "degraded";
  label: string;
}

export interface AnomalyData {
  incident_id: string;
  model_name: string;
  severity: string;
  p99: number;
  error_rate: number;
  hypothesis: string;
}

export interface DiagnosisData {
  root_cause_type: string;
  root_cause_desc: string;
  runbook: string;
  confidence: number;
  yaml_patch?: string;
}

export interface OperationData {
  branch: string;
  commit: string;
  mr_url: string;
  status: string;
  auto_merge_eligible: boolean;
}

export interface PipelineState {
  status: "idle" | "running" | "complete" | "error";
  phase: AgentPhase;
  logs: LogEntry[];
  metrics: Metrics;
  anomaly: AnomalyData | null;
  diagnosis: DiagnosisData | null;
  operation: OperationData | null;
  elapsed: number;
  runCount: number;
}
