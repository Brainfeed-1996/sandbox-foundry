import { motion, AnimatePresence } from "framer-motion";
import { ShieldAlert, AlertTriangle, Ban } from "lucide-react";

interface SecurityEvent {
  id: string;
  type: "violation" | "alert" | "blocked";
  message: string;
  timestamp: string;
  syscall?: string;
}

const mockEvents: SecurityEvent[] = [
  { id: "1", type: "blocked", message: "Syscall 'mount' bloqué", timestamp: new Date().toISOString(), syscall: "mount" },
  { id: "2", type: "violation", message: "Tentative d'accès réseau externe", timestamp: new Date().toISOString() },
  { id: "3", type: "alert", message: "Memory limit atteint (85%)", timestamp: new Date().toISOString() },
];

export default function SecurityEvents() {
  return (
    <div className="glass p-4 rounded-xl border border-slate-700 h-[300px] overflow-y-auto">
      <AnimatePresence>
        {mockEvents.map((event, index) => (
          <motion.div
            key={event.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1 }}
            className="flex items-start space-x-3 py-2 border-b border-slate-700 last:border-0"
          >
            {event.type === "blocked" ? (
              <Ban className="w-4 h-4 text-red-400 mt-0.5" />
            ) : event.type === "violation" ? (
              <ShieldAlert className="w-4 h-4 text-amber-400 mt-0.5" />
            ) : (
              <AlertTriangle className="w-4 h-4 text-cyan-400 mt-0.5" />
            )}
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium">{event.message}</p>
              {event.syscall && (
                <p className="text-xs text-slate-500 font-mono">syscall: {event.syscall}</p>
              )}
              <p className="text-xs text-slate-500">
                {new Date(event.timestamp).toLocaleTimeString()}
              </p>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}