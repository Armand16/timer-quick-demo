import api from "./axios";

export interface TimeEntryDto {
  id: number;
  projectId: number;
  date: string;
  hours: number;
  note?: string;
}

export interface WeekGridRow {
  projectId: number;
  projectName: string;
  projectColor: string;
  client: string;
  dailyHours: number[];
  weekTotal: number;
}

export interface WeekGridResponse {
  weekStart: string;
  rows: WeekGridRow[];
  grandTotal: number;
}

export interface UpsertTimeEntryRequest {
  projectId: number;
  date: string;
  hours: number;
  note?: string;
}

export const getWeekGrid = (weekStart: string) =>
  api
    .get<WeekGridResponse>("/time-entries/week", { params: { weekStart } })
    .then((r) => r.data);

export const upsertTimeEntry = (data: UpsertTimeEntryRequest) =>
  api.put<TimeEntryDto>("/time-entries", data).then((r) => r.data);
