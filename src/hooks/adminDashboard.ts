import axios from "axios";
import { keepPreviousData, useQuery, useQueryClient, type UseMutationResult } from "@tanstack/react-query";
import { useApi } from "@/apis/useApi";
import { ApiEndpoints, HttpMethod } from "@/apis/apis.enum";
import { BACKEND_URL } from "@/constants/styles";
import { localStorageService } from "@/services/localStorage.service";

export interface Page<T> {
    items: T[];
    total: number;
    page: number;
    pageSize: number;
    totalPages: number;
}

export interface Summary {
    users: number;
    profilesCompleted: number;
    registrations: number;
    food: { veg: number; nonVeg: number; unspecified: number };
    gender: { male: number; female: number; preferNotToSay: number; unspecified: number };
    graduationYears: { year: number | null; count: number }[];
    courses: { course: string | null; count: number }[];
}

export interface PersonRef {
    email: string;
    profile: { name: string; rollNumber: string | null; phoneNumber: string | null } | null;
}

export interface AdminUser {
    id: string;
    email: string;
    createdAt: string;
    isCompleted: boolean;
    foodPreference: string | null;
    profile: {
        name: string;
        gender: string | null;
        rollNumber: string | null;
        phoneNumber: string | null;
        designation: string | null;
        graduationYear: number | null;
        address: string | null;
        course: string | null;
    } | null;
}

export interface AdminEvent {
    id: string;
    eventName: string;
    about: string;
    askSongPreference: boolean;
    createdAt: string;
    updatedAt: string;
    participantCount: number;
}

export interface Participant {
    id: string;
    createdAt: string;
    songPreference: string | null;
    user: PersonRef;
}

export interface EventParticipants extends Page<Participant> {
    event: { id: string; eventName: string; askSongPreference: boolean };
}

export interface GroupedSong {
    song: string;
    count: number;
    events: string[];
    people: string[];
}

export interface SongSuggestion {
    id: string;
    createdAt: string;
    songPreference: string;
    event: { eventName: string };
    user: PersonRef;
}

export interface FullExport {
    summary: Summary;
    alumni: AdminUser[];
    events: AdminEvent[];
    participants: (Omit<SongSuggestion, "songPreference"> & { songPreference: string | null })[];
    songs: SongSuggestion[];
}

export interface EventInput {
    eventName: string;
    about: string;
    askSongPreference: boolean;
}

export type UserSort = "newest" | "oldest" | "name";

export interface UserFilters {
    search: string;
    course: string;
    year: string;
    status: string;
    food: string;
    sort: UserSort;
}

type Params = Record<string, string | number | undefined>;

const adminGet = async <T>(path: string, params: Params = {}): Promise<T> => {
    const clean = Object.fromEntries(Object.entries(params).filter(([, v]) => v !== undefined && v !== ""));
    try {
        const response = await axios.get<T>(`${BACKEND_URL}/admin${path}`, {
            params: clean,
            headers: { Authorization: `Bearer ${localStorageService.getItem<string>("access_token")}` },
        });
        return response.data;
    } catch (error) {
        if (axios.isAxiosError(error) && error.response?.status === 401) {
            localStorageService.removeItem("access_token");
            window.location.href = "/";
        }
        throw error;
    }
};

export const isForbidden = (error: unknown) => axios.isAxiosError(error) && error.response?.status === 403;

const usePagedQuery = <T>(key: unknown[], path: string, params: Params, enabled = true) =>
    useQuery({
        queryKey: ["admin", ...key, params],
        queryFn: () => adminGet<T>(path, params),
        placeholderData: keepPreviousData,
        enabled,
    });

export const useAdminSummary = () =>
    useQuery({ queryKey: ["admin", "summary"], queryFn: () => adminGet<Summary>("/summary") });

export const useAdminUsers = (filters: UserFilters, page: number, pageSize: number) =>
    usePagedQuery<Page<AdminUser>>(["users"], "/users", { ...filters, page, pageSize });

export const fetchUsersExport = (filters: UserFilters) =>
    adminGet<{ items: AdminUser[]; total: number }>("/users/export", { ...filters });

export const useAdminEvents = (search: string) =>
    usePagedQuery<AdminEvent[]>(["events"], "/events", { search });

export const useEventParticipants = (eventId: string, search: string, page: number, pageSize: number, enabled: boolean) =>
    usePagedQuery<EventParticipants>(["participants", eventId], `/events/${eventId}/participants`, { search, page, pageSize }, enabled);

export const fetchParticipantsExport = (eventId: string, search: string) =>
    adminGet<{ event: EventParticipants["event"]; items: Participant[]; total: number }>(
        `/events/${eventId}/participants/export`,
        { search },
    );

export type SongView = "grouped" | "all";

export const useGroupedSongs = (search: string, page: number, pageSize: number, enabled: boolean) =>
    usePagedQuery<Page<GroupedSong>>(["songs", "grouped"], "/songs", { view: "grouped", search, page, pageSize }, enabled);

export const useAllSongs = (search: string, page: number, pageSize: number, enabled: boolean) =>
    usePagedQuery<Page<SongSuggestion>>(["songs", "all"], "/songs", { view: "all", search, page, pageSize }, enabled);

export const fetchSongsExport = (search: string) =>
    adminGet<{ items: SongSuggestion[]; total: number }>("/songs/export", { search });

export const fetchFullExport = () => adminGet<FullExport>("/export");

export const useRefreshEvents = () => {
    const client = useQueryClient();
    return () =>
        Promise.all([
            client.invalidateQueries({ queryKey: ["admin"] }),
            client.invalidateQueries({ queryKey: ["getAllEvents"] }),
        ]);
};

export const useCreateEvent = () =>
    useApi<unknown, EventInput>(HttpMethod.POST, true, "createEvent", {
        url: ApiEndpoints.GET_ALL_EVENTS,
    }) as UseMutationResult<unknown, Error, EventInput>;

export const useUpdateEvent = (id: string) =>
    useApi<unknown, EventInput>(HttpMethod.PUT, true, "updateEvent", {
        url: `${ApiEndpoints.GET_ALL_EVENTS}/${id}`,
    }) as UseMutationResult<unknown, Error, EventInput>;

export const useDeleteEvent = (id: string) =>
    useApi<unknown, void>(HttpMethod.DELETE, true, "deleteEvent", {
        url: `${ApiEndpoints.GET_ALL_EVENTS}/${id}`,
    }) as UseMutationResult<unknown, Error, void>;
