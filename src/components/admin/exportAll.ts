import { format } from "date-fns";
import type { FullExport } from "@/hooks/adminDashboard";
import { SONG_HEADER, PARTICIPANT_HEADER, participantSheetRow, songSheetRow } from "./songs";
import { USER_HEADER, courseLabel, downloadWorkbook, userSheetRow } from "./lib";

export function exportEverything({ summary, alumni, participants, songs }: FullExport) {
  const rows: unknown[][] = [
    ["Registered alumni", summary.users],
    ["Profiles complete", summary.profilesCompleted],
    ["Event registrations", summary.registrations],
    ["Vegetarian", summary.food.veg],
    ["Non-vegetarian", summary.food.nonVeg],
    ["Food not specified", summary.food.unspecified],
    ["Male", summary.gender.male],
    ["Female", summary.gender.female],
    ["Prefer not to say", summary.gender.preferNotToSay],
    ["Gender not specified", summary.gender.unspecified],
    ...summary.graduationYears.map((g) => [`Graduated ${g.year ?? "unknown"}`, g.count]),
    ...summary.courses.map((c) => [courseLabel(c.course), c.count]),
  ];

  return downloadWorkbook(`alumni-meet-${format(new Date(), "yyyy-MM-dd")}.xlsx`, [
    { name: "Summary", header: ["Measure", "Count"], rows },
    { name: "Alumni", header: USER_HEADER, rows: alumni.map(userSheetRow) },
    {
      name: "Event participants",
      header: PARTICIPANT_HEADER,
      rows: participants.map((p) => participantSheetRow(p.event.eventName, p)),
    },
    { name: "Song suggestions", header: SONG_HEADER, rows: songs.map(songSheetRow) },
  ]);
}
