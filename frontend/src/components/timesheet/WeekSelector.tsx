import { addDays, subWeeks, addWeeks } from "date-fns";
import { ChevronLeft, ChevronRight, CalendarDays } from "lucide-react";

interface WeekSelectorProps {
  weekStart: Date;
  onChange: (d: Date) => void;
}

function fmtDay(d: Date) {
  return new Intl.DateTimeFormat("es", { day: "numeric", month: "short" }).format(d);
}

function fmtYear(d: Date) {
  return new Intl.DateTimeFormat("es", { year: "numeric" }).format(d);
}

export default function WeekSelector({ weekStart, onChange }: WeekSelectorProps) {
  const weekEnd = addDays(weekStart, 6);
  const label = `${fmtDay(weekStart)} – ${fmtDay(weekEnd)} ${fmtYear(weekEnd)}`;

  return (
    <div className="flex items-center gap-2">
      <button
        onClick={() => onChange(subWeeks(weekStart, 1))}
        className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-slate-100 transition-colors"
      >
        <ChevronLeft className="w-4 h-4" />
      </button>

      <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-800 rounded-lg">
        <CalendarDays className="w-3.5 h-3.5 text-brand-500" />
        <span className="text-sm font-medium text-slate-200 min-w-[180px] text-center">
          {label}
        </span>
      </div>

      <button
        onClick={() => onChange(addWeeks(weekStart, 1))}
        className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-slate-100 transition-colors"
      >
        <ChevronRight className="w-4 h-4" />
      </button>
    </div>
  );
}
