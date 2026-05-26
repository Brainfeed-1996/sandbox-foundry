export type EnvelopeStatus = "creating" | "running" | "completed" | "failed" | "destroyed";

export interface EnvelopeConfig {
  command: string[];
  timeout_ms: number;
  memory_limit_mb: number;
  cpu_limit_percent: number;
  rootfs_path?: string;
  network_enabled: boolean;
  seccomp_profile?: string;
}

export interface Envelope {
  id: string;
  status: EnvelopeStatus;
  created_at: string;
  completed_at?: string;
  config: EnvelopeConfig;
  exit_code?: number;
  stdout?: string;
  stderr?: string;
}

export interface ResourceUsage {
  memory_rss_kb: number;
  memory_vms_kb: number;
  cpu_time_us: number;
  io_read_bytes: number;
  io_write_bytes: number;
}

export interface ExecuteRequest {
  language: "python" | "javascript" | "rust";
  code: string;
  timeout_ms?: number;
  memory_limit_mb?: number;
}

export interface ExecuteResponse {
  status: string;
  output?: string;
  error?: string;
  envelope_id: string;
  execution_time_ms?: number;
}