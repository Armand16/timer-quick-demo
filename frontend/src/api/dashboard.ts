import api from "./axios";

export interface DailyHourPoint {
  day: string;
  hours: number;
}

export interface DashboardDto {
  weeklyHours: number;
  activeProjects: number;
  hoursPerDay: DailyHourPoint[];
}

export const getDashboard = () =>
  api.get<DashboardDto>("/dashboard").then((r) => r.data);
