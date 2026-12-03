import { z } from "zod";
import { Course, FoodPreference, Gender } from "@/apis/apis.interface";
import { FIRST_YEAR, LAST_YEAR } from "@/lib/options";
import { isValidPhone } from "@/lib/phone";

export const profileSchema = z.object({
  course: z.nativeEnum(Course, { errorMap: () => ({ message: "Choose your course" }) }),
  gradyear: z.number({ invalid_type_error: "Choose your graduation year" }).int().min(FIRST_YEAR, "Enter a valid year").max(LAST_YEAR, "Enter a valid year"),
  rollno: z.string().trim().optional(),
  phonenumber: z.string().refine(isValidPhone, "Enter a valid phone number for the selected country"),
  gender: z.nativeEnum(Gender, { errorMap: () => ({ message: "Choose an option" }) }),
  foodPreference: z.nativeEnum(FoodPreference, { errorMap: () => ({ message: "Choose a food preference" }) }),
  designation: z.string().trim().min(1, "Tell us what you do"),
  addr: z.string().trim().min(1, "Enter your city"),
});

export type ProfileValues = z.infer<typeof profileSchema>;
export type ProfileKey = keyof ProfileValues;

export function validateKeys(values: Record<string, unknown>, keys: readonly ProfileKey[]) {
  const parsed = profileSchema.safeParse(values);
  const errors: Partial<Record<ProfileKey, string>> = {};
  if (!parsed.success) {
    for (const issue of parsed.error.issues) {
      const key = issue.path[0] as ProfileKey;
      if (keys.includes(key) && !errors[key]) errors[key] = issue.message;
    }
  }
  return errors;
}
