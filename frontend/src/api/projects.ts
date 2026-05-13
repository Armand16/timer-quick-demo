import api from "./axios";

export interface ProjectDto {
  id: number;
  name: string;
  client: string;
  color: string;
  isActive: boolean;
  createdAt: string;
}

export interface CreateProjectRequest {
  name: string;
  client: string;
  color: string;
}

export interface ProjectImageDto {
  id: number;
  projectId: number;
  originalFileName: string;
  sasUrl: string;
  uploadedAt: string;
}

export const getProjects = () =>
  api.get<ProjectDto[]>("/projects").then((r) => r.data);

export const createProject = (data: CreateProjectRequest) =>
  api.post<ProjectDto>("/projects", data).then((r) => r.data);

export const getProject = (id: number) =>
  api.get<ProjectDto>(`/projects/${id}`).then((r) => r.data);

export const getProjectImages = (id: number) =>
  api.get<ProjectImageDto[]>(`/projects/${id}/images`).then((r) => r.data);

export const uploadProjectImage = (id: number, file: File) => {
  const form = new FormData();
  form.append("file", file);
  return api
    .post<ProjectImageDto>(`/projects/${id}/images`, form, {
      headers: { "Content-Type": "multipart/form-data" },
    })
    .then((r) => r.data);
};
