import { useParams, Link } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useRef } from "react";
import { toast } from "sonner";
import { ArrowLeft, Upload, Loader2, FolderKanban, ImageIcon } from "lucide-react";
import {
  getProject,
  getProjectImages,
  uploadProjectImage,
} from "@/api/projects";

export default function ProjectDetail() {
  const { id } = useParams<{ id: string }>();
  const projectId = Number(id);
  const qc = useQueryClient();
  const fileRef = useRef<HTMLInputElement>(null);

  const { data: project, isLoading: loadingProject } = useQuery({
    queryKey: ["project", projectId],
    queryFn: () => getProject(projectId),
    enabled: !!projectId,
  });

  const { data: images = [], isLoading: loadingImages } = useQuery({
    queryKey: ["projectImages", projectId],
    queryFn: () => getProjectImages(projectId),
    enabled: !!projectId,
  });

  const uploadMutation = useMutation({
    mutationFn: (file: File) => uploadProjectImage(projectId, file),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["projectImages", projectId] });
      toast.success("Imagen subida");
    },
    onError: () => toast.error("Error al subir imagen (máx 5MB, jpg/png/webp)"),
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) uploadMutation.mutate(file);
    e.target.value = "";
  };

  if (loadingProject) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-6 h-6 animate-spin text-brand-500" />
      </div>
    );
  }

  if (!project) {
    return (
      <div className="text-center py-20 text-slate-500">
        <p>Proyecto no encontrado.</p>
        <Link to="/projects" className="text-brand-500 hover:underline text-sm mt-2 inline-block">
          ← Volver a Proyectos
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-3xl space-y-6">
      {/* Back */}
      <Link
        to="/projects"
        className="flex items-center gap-1.5 text-sm text-slate-400 hover:text-slate-100 transition-colors w-fit"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        Proyectos
      </Link>

      {/* Header card */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 flex items-start gap-4">
        <div
          className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0"
          style={{ backgroundColor: project.color + "33" }}
        >
          <FolderKanban className="w-6 h-6" style={{ color: project.color }} />
        </div>
        <div>
          <h2 className="text-xl font-bold text-slate-100">{project.name}</h2>
          <p className="text-sm text-slate-400 mt-0.5">{project.client}</p>
          <span
            className="mt-2 inline-block text-xs font-medium px-2 py-0.5 rounded-full"
            style={{
              backgroundColor: project.color + "22",
              color: project.color,
              border: `1px solid ${project.color}44`,
            }}
          >
            {project.isActive ? "Activo" : "Inactivo"}
          </span>
        </div>
      </div>

      {/* Images section */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
        <div className="flex items-center justify-between mb-5">
          <h3 className="font-semibold text-slate-100 flex items-center gap-2">
            <ImageIcon className="w-4 h-4 text-slate-400" />
            Imágenes del proyecto
          </h3>
          <button
            onClick={() => fileRef.current?.click()}
            disabled={uploadMutation.isPending}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 text-xs font-medium transition-colors disabled:opacity-50"
          >
            {uploadMutation.isPending ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Upload className="w-3.5 h-3.5" />
            )}
            Subir imagen
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
            onChange={handleFileChange}
          />
        </div>

        {loadingImages ? (
          <div className="flex items-center justify-center h-24">
            <Loader2 className="w-5 h-5 animate-spin text-brand-500" />
          </div>
        ) : images.length === 0 ? (
          <div className="text-center py-10 text-slate-600 border border-dashed border-slate-800 rounded-xl">
            <ImageIcon className="w-8 h-8 mx-auto mb-2 opacity-40" />
            <p className="text-sm">Sin imágenes. Sube la primera.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {images.map((img) => (
              <a
                key={img.id}
                href={img.sasUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group relative aspect-video bg-slate-800 rounded-xl overflow-hidden border border-slate-700 hover:border-brand-500/50 transition-colors"
              >
                <img
                  src={img.sasUrl}
                  alt={img.originalFileName}
                  className="w-full h-full object-cover group-hover:opacity-90 transition-opacity"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <p className="text-xs text-white truncate">{img.originalFileName}</p>
                </div>
              </a>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
