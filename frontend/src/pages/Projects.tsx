import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Plus, Loader2, FolderKanban, X } from "lucide-react";
import { getProjects, createProject, ProjectDto } from "@/api/projects";
import { cn } from "@/lib/utils";

const schema = z.object({
  name: z.string().min(2, "Mínimo 2 caracteres"),
  client: z.string().min(2, "Mínimo 2 caracteres"),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/, "Color hex inválido"),
});
type FormData = z.infer<typeof schema>;

const COLORS = [
  "#6366f1", "#8b5cf6", "#ec4899", "#f43f5e",
  "#f97316", "#eab308", "#22c55e", "#14b8a6",
  "#06b6d4", "#3b82f6",
];

function ProjectCard({ project }: { project: ProjectDto }) {
  return (
    <Link
      to={`/projects/${project.id}`}
      className="bg-slate-900 border border-slate-800 rounded-2xl p-5 hover:border-slate-600 transition-all hover:shadow-lg hover:shadow-black/20 group"
    >
      <div className="flex items-start justify-between mb-3">
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center"
          style={{ backgroundColor: project.color + "33", borderColor: project.color + "66" }}
        >
          <FolderKanban className="w-5 h-5" style={{ color: project.color }} />
        </div>
        <span
          className={cn(
            "text-xs font-medium px-2 py-0.5 rounded-full",
            project.isActive
              ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
              : "bg-slate-800 text-slate-500 border border-slate-700"
          )}
        >
          {project.isActive ? "Activo" : "Inactivo"}
        </span>
      </div>
      <h3 className="font-semibold text-slate-100 text-sm group-hover:text-brand-400 transition-colors leading-tight">
        {project.name}
      </h3>
      <p className="text-xs text-slate-500 mt-1">{project.client}</p>
    </Link>
  );
}

export default function Projects() {
  const [showForm, setShowForm] = useState(false);
  const qc = useQueryClient();

  const { data: projects = [], isLoading } = useQuery({
    queryKey: ["projects"],
    queryFn: getProjects,
    staleTime: 30_000,
  });

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { color: "#6366f1" },
  });

  const selectedColor = watch("color");

  const mutation = useMutation({
    mutationFn: createProject,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["projects"] });
      reset({ color: "#6366f1" });
      setShowForm(false);
      toast.success("Proyecto creado");
    },
    onError: () => toast.error("Error al crear proyecto"),
  });

  return (
    <div className="max-w-5xl space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-400">
          {projects.length} proyecto{projects.length !== 1 ? "s" : ""}
        </p>
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-brand-500 hover:bg-brand-600 text-white text-sm font-semibold transition-colors"
        >
          <Plus className="w-4 h-4" />
          Nuevo proyecto
        </button>
      </div>

      {/* New project form */}
      {showForm && (
        <div className="bg-slate-900 border border-brand-500/30 rounded-2xl p-6 shadow-lg shadow-brand-500/5">
          <div className="flex items-center justify-between mb-5">
            <h3 className="font-semibold text-slate-100">Nuevo proyecto</h3>
            <button
              onClick={() => setShowForm(false)}
              className="text-slate-500 hover:text-slate-300 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <form
            onSubmit={handleSubmit((d) => mutation.mutate(d))}
            className="space-y-4"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1.5">
                  Nombre del proyecto
                </label>
                <input
                  {...register("name")}
                  placeholder="Ej: Rediseño Web Corporativa"
                  className={cn(
                    "w-full px-3 py-2 rounded-lg bg-slate-800 border text-slate-100 placeholder-slate-500 text-sm",
                    "focus:outline-none focus:ring-2 focus:ring-brand-500/50 focus:border-brand-500 transition-colors",
                    errors.name ? "border-red-500" : "border-slate-700"
                  )}
                />
                {errors.name && (
                  <p className="mt-1 text-xs text-red-400">{errors.name.message}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1.5">
                  Cliente
                </label>
                <input
                  {...register("client")}
                  placeholder="Ej: Acme Corp"
                  className={cn(
                    "w-full px-3 py-2 rounded-lg bg-slate-800 border text-slate-100 placeholder-slate-500 text-sm",
                    "focus:outline-none focus:ring-2 focus:ring-brand-500/50 focus:border-brand-500 transition-colors",
                    errors.client ? "border-red-500" : "border-slate-700"
                  )}
                />
                {errors.client && (
                  <p className="mt-1 text-xs text-red-400">{errors.client.message}</p>
                )}
              </div>
            </div>

            {/* Color picker */}
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">
                Color
              </label>
              <div className="flex items-center gap-2 flex-wrap">
                {COLORS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setValue("color", c)}
                    className={cn(
                      "w-7 h-7 rounded-full border-2 transition-transform",
                      selectedColor === c
                        ? "border-white scale-110"
                        : "border-transparent hover:scale-105"
                    )}
                    style={{ backgroundColor: c }}
                  />
                ))}
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="px-4 py-2 rounded-lg text-sm text-slate-400 hover:text-slate-100 hover:bg-slate-800 transition-colors"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={mutation.isPending}
                className="flex items-center gap-2 px-4 py-2 rounded-lg bg-brand-500 hover:bg-brand-600 disabled:opacity-60 text-white text-sm font-semibold transition-colors"
              >
                {mutation.isPending && (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                )}
                Crear
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Grid */}
      {isLoading ? (
        <div className="flex items-center justify-center h-40">
          <Loader2 className="w-5 h-5 animate-spin text-brand-500" />
        </div>
      ) : projects.length === 0 ? (
        <div className="text-center py-16 text-slate-500">
          <FolderKanban className="w-10 h-10 mx-auto mb-3 opacity-30" />
          <p className="text-sm">No hay proyectos aún.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {projects.map((p) => (
            <ProjectCard key={p.id} project={p} />
          ))}
        </div>
      )}
    </div>
  );
}
