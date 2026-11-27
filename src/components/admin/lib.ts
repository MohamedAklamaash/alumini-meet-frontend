import { format } from "date-fns";
import { COURSE_LABELS, GENDER_LABELS } from "@/lib/options";
import type { AdminUser } from "@/hooks/adminDashboard";

export const courseLabel = (course: string | null | undefined) =>
  course ? (COURSE_LABELS[course] ?? course) : "Not specified";

export const foodLabel = (food: string | null | undefined) =>
  food === "Veg" ? "Vegetarian" : food === "NonVeg" ? "Non-vegetarian" : "Not specified";

export type Sheet = { name: string; header: string[]; rows: unknown[][] };

const cell = (value: unknown) => {
  if (value == null || value === "") return null;
  if (typeof value === "number") return { value, type: Number };
  if (typeof value === "boolean") return { value: value ? "Yes" : "No", type: String };
  return { value: String(value), type: String };
};

export async function downloadWorkbook(filename: string, sheets: Sheet[]) {
  const { default: writeExcelFile } = await import("write-excel-file/browser");
  const widths = (s: Sheet) =>
    s.header.map((h, c) => ({
      width: Math.min(48, Math.max(h.length + 2, ...s.rows.map((r) => String(r[c] ?? "").length + 2), 10)),
    }));
  await writeExcelFile(
    sheets.map((s) => ({
      sheet: s.name.slice(0, 31),
      columns: widths(s),
      stickyRowsCount: 1,
      data: [
        s.header.map((h) => ({ value: h, fontWeight: "bold", backgroundColor: "#ece8e2", type: String })),
        ...s.rows.map((r) => r.map(cell)),
      ],
    })),
  ).toFile(filename);
}

export const downloadExcel = (filename: string, header: string[], rows: unknown[][]) =>
  downloadWorkbook(filename, [{ name: filename.replace(/\.xlsx$/, ""), header, rows }]);

export const slug = (text: string) =>
  text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export const genderLabel = (gender: string | null | undefined) => (gender ? (GENDER_LABELS[gender] ?? gender) : null);

export const day = (iso: string) => format(new Date(iso), "d MMM yyyy");

export const USER_HEADER = ["Name", "Email", "Course", "Phone", "Graduation year", "Roll number", "Gender", "Designation", "Address", "Food preference", "Profile", "Registered on"];

export const userSheetRow = (u: AdminUser) => [
  u.profile?.name, u.email, courseLabel(u.profile?.course), u.profile?.phoneNumber, u.profile?.graduationYear, u.profile?.rollNumber,
  genderLabel(u.profile?.gender), u.profile?.designation, u.profile?.address, foodLabel(u.foodPreference), u.isCompleted ? "Complete" : "Incomplete", day(u.createdAt),
];
