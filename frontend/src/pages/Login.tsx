import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { Clock, Loader2 } from "lucide-react";
import { login } from "@/api/auth";
import { useAuthStore } from "@/stores/authStore";
import { cn } from "@/lib/utils";

const schema = z.object({
  email: z.string().email("Email inválido"),
  password: z.string().min(4, "Mínimo 4 caracteres"),
});

type FormData = z.infer<typeof schema>;

export default function Login() {
  const setLogin = useAuthStore((s) => s.login);
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({ resolver: zodResolver(schema) });

  const mutation = useMutation({
    mutationFn: login,
    onSuccess: (data) => {
      setLogin(data.token, {
        displayName: data.displayName,
        email: data.email,
      });
      navigate("/");
    },
    onError: () => {
      toast.error("Credenciales incorrectas");
    },
  });

  const onSubmit = (data: FormData) => mutation.mutate(data);

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
      {/* Background glow */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -left-40 w-96 h-96 bg-brand-500/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-violet-500/10 rounded-full blur-3xl" />
      </div>

      <div className="relative w-full max-w-sm">
        {/* Logo */}
        <div className="flex flex-col items-center mb-8">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-brand-500 to-violet-600 flex items-center justify-center shadow-lg shadow-brand-500/30 mb-4">
            <Clock className="w-7 h-7 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-white">TimerQuick</h1>
          <p className="text-sm text-slate-400 mt-1">Gestión de horas y proyectos</p>
        </div>

        {/* Card */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 shadow-2xl">
          <h2 className="text-lg font-semibold text-slate-100 mb-6">Inicia sesión</h2>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">
                Email
              </label>
              <input
                {...register("email")}
                type="email"
                autoComplete="email"
                placeholder="demo@timerquick.dev"
                className={cn(
                  "w-full px-3.5 py-2.5 rounded-lg bg-slate-800 border text-slate-100 placeholder-slate-500 text-sm",
                  "focus:outline-none focus:ring-2 focus:ring-brand-500/50 focus:border-brand-500 transition-colors",
                  errors.email ? "border-red-500" : "border-slate-700"
                )}
              />
              {errors.email && (
                <p className="mt-1 text-xs text-red-400">{errors.email.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">
                Contraseña
              </label>
              <input
                {...register("password")}
                type="password"
                autoComplete="current-password"
                placeholder="••••••••"
                className={cn(
                  "w-full px-3.5 py-2.5 rounded-lg bg-slate-800 border text-slate-100 placeholder-slate-500 text-sm",
                  "focus:outline-none focus:ring-2 focus:ring-brand-500/50 focus:border-brand-500 transition-colors",
                  errors.password ? "border-red-500" : "border-slate-700"
                )}
              />
              {errors.password && (
                <p className="mt-1 text-xs text-red-400">{errors.password.message}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={mutation.isPending}
              className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-brand-500 hover:bg-brand-600 disabled:opacity-60 text-white text-sm font-semibold transition-colors shadow-lg shadow-brand-500/20"
            >
              {mutation.isPending && <Loader2 className="w-4 h-4 animate-spin" />}
              Entrar
            </button>
          </form>

          {/* Demo hint */}
          <p className="mt-5 text-center text-xs text-slate-500">
            Demo:{" "}
            <span className="text-slate-400 font-mono">demo@timerquick.dev / demo123</span>
          </p>
        </div>
      </div>
    </div>
  );
}
