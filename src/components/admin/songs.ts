import type { Participant, SongSuggestion } from "@/hooks/adminDashboard";
import { day } from "./lib";

export const eventLabel = (name: string) => name.replace(/_/g, " ");

export const SONG_HEADER = ["Song", "Event", "Suggested by", "Email", "Phone", "Added on"];

export const songSheetRow = (s: SongSuggestion) => [
  s.songPreference, eventLabel(s.event.eventName), s.user.profile?.name, s.user.email, s.user.profile?.phoneNumber, day(s.createdAt),
];

export const PARTICIPANT_HEADER = ["Event", "Name", "Email", "Phone", "Song", "Registered on"];

export const participantSheetRow = (eventName: string, p: Participant) => [
  eventLabel(eventName), p.user.profile?.name, p.user.email, p.user.profile?.phoneNumber, p.songPreference, day(p.createdAt),
];
