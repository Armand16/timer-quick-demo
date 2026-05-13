import { useQuery } from "@tanstack/react-query";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { Clock, FolderKanban, TrendingUp, Loader2 } from "lucide-react";
import { getDashboard } from "@/api/dashboard";
import { cn } from "@/lib/utils";

function StatCard({
  icon: Icon,
  label,
  value,
  sub,
  color,
}: {
  icon: React.ElementType;
  label: string;
  value: string | number;
  sub?: string;
  color: string;
}) {
  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 flex items-start gap-4">
      <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center", color)}>
        <Icon className="w-5 h-5 text-white" />
      </div>
      <div>
        <p className="text-sm text-slate-400">{label}</p>
        <p className="text-2xl font-bold text-slate-100 mt-0.5">{value}</p>
        {sub && <p className="text-xs text-slate-500 mt-0.5">{sub}</p>}
      </div>
    </div>
  );
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload?.length) {
    return (
      <div className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm shadow-lg">
        <p className="text-slate-400">{label}</p>
        <p className="text-brand-500 font-semibold">{payload[0].value} h</p>
      </div>
    );
  }
  return null;
};

export default function Dashboard() {
  const { data, isLoading } = useQuery({
    queryKey: ["dashboard"],
    queryFn: getDashboard,
    staleTime: 30_000,
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-6 h-6 animate-spin text-brand-500" />
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          icon={Clock}
          label="Horas esta semana"
          value={`${data.weeklyHours.toFixed(1)} h`}
          sub="Lunes → hoy"
          color="bg-brand-500"
        />
        <StatCard
          icon={FolderKanban}
          label="Proyectos activos"
          value={data.activeProjects}
          sub="Con horas registradas"
          color="bg-violet-600"
        />
        <StatCard
          icon={TrendingUp}
          label="Promedio diario"
          value={
            data.hoursPerDay.length
              ? `${(
                  data.hoursPerDay.reduce((a, b) => a + b.hours, 0) /
                  Math.max(
                    data.hoursPerDay.filter((d) => d.hours > 0).length,
                    1
                  )
                ).toFixed(1)} h`
              : "—"
          }
          sub="Días con registros"
          color="bg-emerald-600"
        />
      </div>

      {/* Bar chart */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
        <h2 className="text-sm font-semibold text-slate-300 mb-6">
          Horas por día — semana actual
        </h2>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={data.hoursPerDay} barSize={32}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
            <XAxis
              dataKey="day"
              tick={{ fill: "#94a3b8", fontSize: 12 }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tick={{ fill: "#94a3b8", fontSize: 12 }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(v) => `${v}h`}
            />
            <Tooltip content={<CustomTooltip />} cursor={{ fill: "rgba(99,102,241,0.1)" }} />
            <Bar dataKey="hours" fill="#6366f1" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
