import api from "./axios";

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  displayName: string;
  email: string;
}

export const login = (data: LoginRequest) =>
  api.post<LoginResponse>("/auth/login", data).then((r) => r.data);
