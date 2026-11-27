import type { UseQueryResult } from "@tanstack/react-query";
import { ApiEndpoints, HttpMethod } from "@/apis/apis.enum";
import { useApi } from "@/apis/useApi";

export interface MyProfile {
  email: string;
  name: string;
  role: "USER" | "STAFF" | "SUPERUSER";
  isCompleted: boolean;
  registeredOn: string;
  rollNumber: string | null;
  phoneNumber: string | null;
  designation: string | null;
  graduationYear: number | null;
  address: string | null;
  course: string | null;
  gender: string | null;
  foodPreference: string | null;
}

export const useMyProfile = () =>
  useApi<MyProfile>(HttpMethod.GET, true, "myProfile", { url: ApiEndpoints.MY_PROFILE }) as UseQueryResult<MyProfile, Error>;
