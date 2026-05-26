import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";
import { motion } from "framer-motion";

const mockData = [
  { time: "00:00", cpu: 20, memory: 1.0 },
  { time: "00:05", cpu: 45, memory: 1.5 },
  { time: "00:10", cpu: 30, memory: 1.2 },
  { time: "00:15", cpu: 60, memory: 2.0 },
  { time: "00:20", cpu: 25, memory: 1.3 },
  { time: "00:25", cpu: 55, memory: 1.8 },
  { time: "00:30", cpu: 40, memory: 1.6 },
];

export default function ResourceChart() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="glass p-4 rounded-xl border border-slate-700"
    >
      <ResponsiveContainer width="100%" height={250}>
        <LineChart data={mockData}>
          <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
          <XAxis dataKey="time" stroke="#94a3b8" />
          <YAxis stroke="#94a3b8" />
          <Tooltip
            contentStyle={{ backgroundColor: "#0f172a", border: "1px solid #334155" }}
            labelStyle={{ color: "#e2e8f0" }}
          />
          <Line
            type="monotone"
            dataKey="cpu"
            stroke="#22d3ee"
            strokeWidth={2}
            name="CPU %"
            dot={false}
          />
          <Line
            type="monotone"
            dataKey="memory"
            stroke="#34d399"
            strokeWidth={2}
            name="Memory (GB)"
            dot={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </motion.div>
  );
}