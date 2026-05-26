import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Activity, Cpu, MemoryStick, Network, ShieldAlert } from "lucide-react";
import ResourceChart from "../components/ResourceChart";
import EnvelopeCard from "../components/EnvelopeCard";
import SecurityEvents from "../components/SecurityEvents";
import { Envelope } from "../types";

export default function Dashboard() {
  const { data: envelopes, isLoading } = useQuery({
    queryKey: ["envelopes"],
    queryFn: async () => {
      const res = await fetch("/api/v1/envelopes");
      return res.json() as Promise<Envelope[]>;
    },
    refetchInterval: 1000,
  });

  const activeCount = envelopes?.filter((e) => e.status === "running").length ?? 0;
  const totalCount = envelopes?.length ?? 0;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-6"
    >
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <MetricCard
          title="Enveloppes Actives"
          value={activeCount.toString()}
          icon={Activity}
          color="cyan"
        />
        <MetricCard
          title="Total Enveloppes"
          value={totalCount.toString()}
          icon={ShieldAlert}
          color="emerald"
        />
        <MetricCard
          title="CPU Utilisé"
          value="24%"
          icon={Cpu}
          color="amber"
        />
        <MetricCard
          title="Mémoire Utilisée"
          value="1.2GB"
          icon={MemoryStick}
          color="violet"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <h2 className="text-lg font-semibold mb-4 text-cyan-300">
            Ressources Temps Réel
          </h2>
          <ResourceChart />
        </div>
        <div>
          <h2 className="text-lg font-semibold mb-4 text-cyan-300">
            Événements de Sécurité
          </h2>
          <SecurityEvents />
        </div>
      </div>

      <div>
        <h2 className="text-lg font-semibold mb-4 text-cyan-300">
          Enveloppes Actives
        </h2>
        {isLoading ? (
          <div className="text-slate-400">Chargement...</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {envelopes?.map((envelope) => (
              <EnvelopeCard key={envelope.id} envelope={envelope} />
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
}

function MetricCard({
  title,
  value,
  icon: Icon,
  color,
}: {
  title: string;
  value: string;
  icon: React.ElementType;
  color: string;
}) {
  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      className="glass p-4 rounded-xl border border-slate-700"
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-slate-400">{title}</p>
          <p className={`text-2xl font-bold text-${color}-400`}>{value}</p>
        </div>
        <Icon className={`w-8 h-8 text-${color}-400/50`} />
      </div>
    </motion.div>
  );
}