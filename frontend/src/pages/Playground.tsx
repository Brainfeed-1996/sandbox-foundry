import { useState } from "react";
import Editor from "@monaco-editor/react";
import { motion, AnimatePresence } from "framer-motion";
import { Play, Terminal, Shield, Loader2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import useWebSocket from "../hooks/useWebSocket";

const executeSchema = z.object({
  language: z.enum(["python", "javascript", "rust"]),
  code: z.string().min(1, "Le code ne peut pas être vide"),
  timeout_ms: z.number().min(100).max(30000),
  memory_limit_mb: z.number().min(16).max(1024),
});

type ExecuteForm = z.infer<typeof executeSchema>;

export default function Playground() {
  const [output, setOutput] = useState<string>("");
  const [isExecuting, setIsExecuting] = useState(false);
  const [envelopeId, setEnvelopeId] = useState<string>("");

  const { register, handleSubmit, setValue, watch } = useForm<ExecuteForm>({
    resolver: zodResolver(executeSchema),
    defaultValues: {
      language: "python",
      code: "# Exemple de code sûr\nprint('Hello from sandbox!')\nimport os\n# os.system('ls')  # <- Interdit par seccomp",
      timeout_ms: 5000,
      memory_limit_mb: 128,
    },
  });

  const codeValue = watch("code");

  const wsMessages = useWebSocket(`ws://localhost:8080/ws`);

  const onSubmit = async (data: ExecuteForm) => {
    setIsExecuting(true);
    setOutput("");

    try {
      const res = await fetch("/api/v1/execute", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const result = await res.json();
      setEnvelopeId(result.envelope_id);
      setOutput(result.output || result.error || "Exécution terminée");
    } catch (error) {
      setOutput(`Erreur: ${error}`);
    } finally {
      setIsExecuting(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div className="flex items-center space-x-3">
        <Terminal className="w-6 h-6 text-cyan-400" />
        <h1 className="text-2xl font-bold">Playground d'Exécution Isolée</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="space-y-4">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Langage</label>
              <select
                {...register("language")}
                className="w-full bg-slate-800 border border-slate-600 rounded-lg px-3 py-2"
              >
                <option value="python">Python</option>
                <option value="javascript">JavaScript (Node.js)</option>
                <option value="rust">Rust</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Code</label>
              <div className="border border-slate-600 rounded-lg overflow-hidden">
                <Editor
                  height="300px"
                  language="python"
                  theme="vs-dark"
                  value={codeValue}
                  onChange={(value) => setValue("code", value || "")}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Timeout (ms)</label>
                <input
                  type="number"
                  {...register("timeout_ms", { valueAsNumber: true })}
                  className="w-full bg-slate-800 border border-slate-600 rounded-lg px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Memory (MB)</label>
                <input
                  type="number"
                  {...register("memory_limit_mb", { valueAsNumber: true })}
                  className="w-full bg-slate-800 border border-slate-600 rounded-lg px-3 py-2"
                />
              </div>
            </div>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              type="submit"
              disabled={isExecuting}
              className="w-full flex items-center justify-center space-x-2 bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-500/50 rounded-lg py-3 transition-all disabled:opacity-50"
            >
              {isExecuting ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <Play className="w-5 h-5" />
              )}
              <span>Exécuter Isolé</span>
            </motion.button>
          </form>
        </div>

        <div className="space-y-4">
          {envelopeId && (
            <div className="glass p-4 rounded-lg border border-emerald-500/30">
              <div className="flex items-center space-x-2 mb-2">
                <Shield className="w-4 h-4 text-emerald-400" />
                <span className="text-sm font-mono">Envelope créée: {envelopeId}</span>
              </div>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium mb-2">Sortie</label>
            <div className="bg-slate-900 border border-slate-600 rounded-lg p-4 h-[400px] overflow-auto font-mono text-sm">
              <AnimatePresence>
                {isExecuting && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="text-cyan-400"
                  >
                    Exécution en cours...
                  </motion.div>
                )}
              </AnimatePresence>
              <pre className="text-slate-300">{output}</pre>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}