import { localStorageService } from "@/services/localStorage.service";

export type Role = "SUPERUSER" | "STAFF" | "USER";

export function roleFromToken(token = localStorageService.getItem<string>("access_token")): Role | null {
  if (!token) return null;
  try {
    const payload = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    const { role } = JSON.parse(atob(payload)) as { role?: Role };
    return role ?? null;
  } catch {
    return null;
  }
}

export const isStaff = (role: Role | null) => role === "STAFF" || role === "SUPERUSER";

export const homeFor = (role: Role | null, profileCompleted?: boolean) =>
  isStaff(role) ? "/admin" : profileCompleted === false ? "/profile-update" : "/dashboard";
