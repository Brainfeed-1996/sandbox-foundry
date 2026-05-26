import { Envelope, ExecuteRequest, ExecuteResponse } from "./types";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:8080";

export async function fetchEnvelopes(): Promise<Envelope[]> {
  const res = await fetch(`${API_BASE}/api/v1/envelopes`);
  if (!res.ok) throw new Error("Failed to fetch envelopes");
  return res.json();
}

export async function createEnvelope(
  config: Envelope["config"]
): Promise<Envelope> {
  const res = await fetch(`${API_BASE}/api/v1/envelopes`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(config),
  });
  if (!res.ok) throw new Error("Failed to create envelope");
  return res.json();
}

export async function executeCode(
  request: ExecuteRequest
): Promise<ExecuteResponse> {
  const res = await fetch(`${API_BASE}/api/v1/execute`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(request),
  });
  if (!res.ok) throw new Error("Execution failed");
  return res.json();
}