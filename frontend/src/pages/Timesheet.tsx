import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { startOfISOWeek, format } from "date-fns";
import { getWeekGrid } from "@/api/timeEntries";
import WeekGrid from "@/components/timesheet/WeekGrid";
import WeekSelector from "@/components/timesheet/WeekSelector";

function getMonday(d: Date) {
  return startOfISOWeek(d);
}

export default function Timesheet() {
  const [weekStart, setWeekStart] = useState(() => getMonday(new Date()));
  const weekKey = format(weekStart, "yyyy-MM-dd");

  const { data, isLoading } = useQuery({
    queryKey: ["weekGrid", weekKey],
    queryFn: () => getWeekGrid(weekKey),
    staleTime: 10_000,
  });

  const emptyGrid = { weekStart: weekKey, rows: [], grandTotal: 0 };

  return (
    <div className="space-y-4 max-w-5xl">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs text-slate-500 mt-0.5">
            Haz clic en una celda para registrar horas
          </p>
        </div>
        <WeekSelector weekStart={weekStart} onChange={setWeekStart} />
      </div>

      <WeekGrid
        data={data ?? emptyGrid}
        isLoading={isLoading}
        weekStart={weekStart}
      />
    </div>
  );
}
