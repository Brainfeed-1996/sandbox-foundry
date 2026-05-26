import { motion } from "framer-motion";
import { Envelope } from "../types";
import { Shield, Cpu, MemoryStick, Clock } from "lucide-react";

interface EnvelopeCardProps {
  envelope: Envelope;
}

export default function EnvelopeCard({ envelope }: EnvelopeCardProps) {
  const statusColors = {
    running: "border-emerald-500/50 bg-emerald-500/10",
    completed: "border-cyan-500/50 bg-cyan-500/10",
    failed: "border-red-500/50 bg-red-500/10",
    creating: "border-amber-500/50 bg-amber-500/10",
  };

  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      className={`glass p-4 rounded-xl border ${statusColors[envelope.status as keyof typeof statusColors] || "border-slate-600"}`}
    >
      <div className="flex items-center justify-between mb-3">
        <span className="font-mono text-xs text-slate-300">{envelope.id.slice(0, 8)}...</span>
        <span className={`px-2 py-1 rounded text-xs font-medium ${
          envelope.status === "running" ? "bg-emerald-500/20 text-emerald-300" :
          envelope.status === "completed" ? "bg-cyan-500/20 text-cyan-300" :
          envelope.status === "failed" ? "bg-red-500/20 text-red-300" :
          "bg-amber-500/20 text-amber-300"
        }`}>
          {envelope.status}
        </span>
      </div>

      <div className="space-y-2 text-sm">
        <div className="flex items-center space-x-2">
          <Cpu className="w-3 h-3 text-slate-400" />
          <span className="text-slate-400">CPU:</span>
          <span>{envelope.config.cpu_limit_percent}%</span>
        </div>
        <div className="flex items-center space-x-2">
          <MemoryStick className="w-3 h-3 text-slate-400" />
          <span className="text-slate-400">Mémoire:</span>
          <span>{envelope.config.memory_limit_mb}MB</span>
        </div>
        <div className="flex items-center space-x-2">
          <Clock className="w-3 h-3 text-slate-400" />
          <span className="text-slate-400">Créée:</span>
          <span>{new Date(envelope.created_at).toLocaleTimeString()}</span>
        </div>
      </div>
    </motion.div>
  );
}