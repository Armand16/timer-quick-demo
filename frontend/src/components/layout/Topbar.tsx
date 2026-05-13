import { useAuthStore } from "@/stores/authStore";
import { User } from "lucide-react";

interface TopbarProps {
  title: string;
}

export default function Topbar({ title }: TopbarProps) {
  const user = useAuthStore((s) => s.user);

  return (
    <header className="h-14 border-b border-slate-800 bg-slate-900/50 backdrop-blur flex items-center justify-between px-6">
      <h1 className="text-base font-semibold text-slate-100">{title}</h1>
      <div className="flex items-center gap-2 text-sm text-slate-400">
        <div className="w-7 h-7 rounded-full bg-brand-500/30 border border-brand-500/50 flex items-center justify-center">
          <User className="w-3.5 h-3.5 text-brand-500" />
        </div>
        <span>{user?.displayName ?? user?.email}</span>
      </div>
    </header>
  );
}
