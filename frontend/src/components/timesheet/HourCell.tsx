import { useState, useRef, useEffect } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { upsertTimeEntry } from "@/api/timeEntries";
import { cn } from "@/lib/utils";

interface HourCellProps {
  projectId: number;
  date: string;
  initialValue: number;
  weekKey: string;
}

export default function HourCell({
  projectId,
  date,
  initialValue,
  weekKey,
}: HourCellProps) {
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState(
    initialValue > 0 ? String(initialValue) : ""
  );
  const inputRef = useRef<HTMLInputElement>(null);
  const qc = useQueryClient();

  useEffect(() => {
    setValue(initialValue > 0 ? String(initialValue) : "");
  }, [initialValue]);

  useEffect(() => {
    if (editing) inputRef.current?.select();
  }, [editing]);

  const mutation = useMutation({
    mutationFn: upsertTimeEntry,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["weekGrid", weekKey] });
    },
    onError: () => toast.error("Error al guardar"),
  });

  const commit = () => {
    setEditing(false);
    const hours = parseFloat(value.replace(",", "."));
    if (isNaN(hours) || hours < 0 || hours > 24) {
      setValue(initialValue > 0 ? String(initialValue) : "");
      return;
    }
    if (hours === initialValue) return;
    mutation.mutate({ projectId, date, hours });
  };

  const filled = initialValue > 0;
  const pending = mutation.isPending;

  return (
    <td
      className={cn(
        "w-16 h-12 text-center border border-slate-800 relative transition-colors",
        filled ? "bg-brand-500/10" : "bg-transparent",
        editing && "ring-2 ring-inset ring-brand-500 z-10"
      )}
      onClick={() => !editing && setEditing(true)}
    >
      {editing ? (
        <input
          ref={inputRef}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onBlur={commit}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === "Tab") commit();
            if (e.key === "Escape") {
              setValue(initialValue > 0 ? String(initialValue) : "");
              setEditing(false);
            }
          }}
          className="absolute inset-0 w-full h-full text-center text-sm font-medium text-brand-500 bg-transparent focus:outline-none"
          placeholder="0"
        />
      ) : (
        <span
          className={cn(
            "text-sm font-medium cursor-pointer select-none",
            pending
              ? "text-slate-500 animate-pulse"
              : filled
              ? "text-brand-400"
              : "text-slate-700 hover:text-slate-400"
          )}
        >
          {filled ? initialValue : "·"}
        </span>
      )}
    </td>
  );
}
