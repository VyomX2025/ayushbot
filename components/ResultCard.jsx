import { motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const riskVariant = {
  Low: "success",
  Medium: "warning",
  Emergency: "danger",
};

export default function ResultCard({ triage }) {
  if (!triage) return null;
  return (
    <motion.div
      initial={{ opacity: 0, y: 14, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
    >
      <Card className="overflow-hidden">
        <div className="h-1 w-full bg-gradient-to-r from-cyan-400 via-indigo-400 to-violet-400" />
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-lg">AI Triage Result</CardTitle>
          <Badge variant={riskVariant[triage.risk] || "default"}>{triage.risk}</Badge>
        </CardHeader>
        <CardContent className="space-y-3 text-sm leading-6 text-white/90">
          <p className="rounded-xl border border-white/10 bg-white/5 px-3 py-2">
            <span className="text-white/60">Condition:</span> {triage.condition}
          </p>
          <p className="rounded-xl border border-white/10 bg-white/5 px-3 py-2">
            <span className="text-white/60">Advice:</span> {triage.advice}
          </p>
          <p className="rounded-xl border border-white/10 bg-white/5 px-3 py-2">
            <span className="text-white/60">Action:</span> {triage.action}
          </p>
        </CardContent>
      </Card>
    </motion.div>
  );
}
