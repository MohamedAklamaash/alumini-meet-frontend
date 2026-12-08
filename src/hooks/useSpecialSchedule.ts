import axios from "axios";
import { useMutation, useQuery } from "@tanstack/react-query";
import { ApiEndpoints } from "@/apis/apis.enum";
import type { ScheduleDay } from "@/content/event";
import { localStorageService } from "@/services/localStorage.service";

export type SpecialSchedule = { special: boolean; days: ScheduleDay[]; arrivalNote: string | null };

const headers = () => ({ Authorization: `Bearer ${localStorageService.getItem<string>("access_token")}` });

export const hasSession = () => Boolean(localStorageService.getItem<string>("access_token"));

export const useSpecialSchedule = () =>
  useQuery({
    queryKey: ["mySchedule"],
    enabled: hasSession(),
    retry: false,
    staleTime: 5 * 60_000,
    queryFn: async () => (await axios.get<SpecialSchedule>(ApiEndpoints.SCHEDULE, { headers: headers() })).data,
  });

export const useEmailSchedule = () =>
  useMutation({
    mutationFn: async () => (await axios.post<{ message: string }>(ApiEndpoints.SCHEDULE_EMAIL, {}, { headers: headers() })).data,
  });
