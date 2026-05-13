import { format, addDays } from "date-fns";
import { Loader2 } from "lucide-react";
import { WeekGridResponse } from "@/api/timeEntries";
import HourCell from "./HourCell";
import { cn } from "@/lib/utils";

const DAY_LABELS = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];

interface WeekGridProps {
  data: WeekGridResponse;
  isLoading: boolean;
  weekStart: Date;
}

export default function WeekGrid({ data, isLoading, weekStart }: WeekGridProps) {
  const weekKey = format(weekStart, "yyyy-MM-dd");

  const dayDates = Array.from({ length: 7 }, (_, i) =>
    format(addDays(weekStart, i), "yyyy-MM-dd")
  );

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="border-b border-slate-800">
              {/* Project column */}
              <th className="text-left px-4 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wider w-64">
                Proyecto
              </th>
              {/* Day columns */}
              {DAY_LABELS.map((day, i) => {
                const d = addDays(weekStart, i);
                const isWeekend = i >= 5;
                const isToday =
                  format(d, "yyyy-MM-dd") === format(new Date(), "yyyy-MM-dd");
                return (
                  <th
                    key={day}
                    className={cn(
                      "w-16 py-3 text-center border-l border-slate-800",
                      isWeekend && "opacity-50",
                      isToday && "bg-brand-500/5"
                    )}
                  >
                    <div className="text-xs font-semibold text-slate-400 uppercase">
                      {day}
                    </div>
                    <div
                      className={cn(
                        "text-xs mt-0.5",
                        isToday ? "text-brand-400 font-bold" : "text-slate-600"
                      )}
                    >
                      {d.getDate()}
                    </div>
                  </th>
                );
              })}
              {/* Total column */}
              <th className="w-20 py-3 text-center border-l border-slate-800 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                Total
              </th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr>
                <td colSpan={9} className="py-12 text-center">
                  <Loader2 className="w-5 h-5 animate-spin text-brand-500 mx-auto" />
                </td>
              </tr>
            ) : data.rows.length === 0 ? (
              <tr>
                <td colSpan={9} className="py-12 text-center text-slate-500 text-sm">
                  Sin proyectos activos. Crea uno en la sección Proyectos.
                </td>
              </tr>
            ) : (
              data.rows.map((row) => (
                <tr
                  key={row.projectId}
                  className="border-b border-slate-800/50 hover:bg-slate-800/20 transition-colors group"
                >
                  {/* Project info */}
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2.5">
                      <div
                        className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                        style={{ backgroundColor: row.projectColor }}
                      />
                      <div>
                        <p className="font-medium text-slate-200 text-sm leading-tight">
                          {row.projectName}
                        </p>
                        <p className="text-xs text-slate-500 mt-0.5">{row.client}</p>
                      </div>
                    </div>
                  </td>

                  {/* Hour cells */}
                  {row.dailyHours.map((hours, i) => (
                    <HourCell
                      key={i}
                      projectId={row.projectId}
                      date={dayDates[i]}
                      initialValue={hours}
                      weekKey={weekKey}
                    />
                  ))}

                  {/* Row total */}
                  <td className="w-20 text-center border-l border-slate-800 font-semibold text-slate-300">
                    {row.weekTotal > 0 ? (
                      <span className="text-brand-400">{row.weekTotal}</span>
                    ) : (
                      <span className="text-slate-700">0</span>
                    )}
                  </td>
                </tr>
              ))
            )}

            {/* Grand total row */}
            {!isLoading && data.rows.length > 0 && (
              <tr className="border-t-2 border-slate-700 bg-slate-800/30">
                <td className="px-4 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  Total diario
                </td>
                {Array.from({ length: 7 }, (_, i) => {
                  const dayTotal = data.rows.reduce(
                    (sum, r) => sum + (r.dailyHours[i] ?? 0),
                    0
                  );
                  return (
                    <td
                      key={i}
                      className="w-16 text-center border-l border-slate-800 font-semibold"
                    >
                      {dayTotal > 0 ? (
                        <span className="text-slate-300">{dayTotal}</span>
                      ) : (
                        <span className="text-slate-700">—</span>
                      )}
                    </td>
                  );
                })}
                <td className="w-20 text-center border-l border-slate-800 font-bold text-brand-400 text-base">
                  {data.grandTotal}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
