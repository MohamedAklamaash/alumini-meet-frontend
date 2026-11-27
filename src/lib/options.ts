import { Course, FoodPreference, Gender } from "@/apis/apis.interface";

export const COURSE_LABELS: Record<string, string> = {
  [Course.SOFTWARE_SYSTEMS]: "Software Systems / Software Engineering",
  [Course.CYBER_SECURITY]: "Cyber Security",
  [Course.DATA_SCIENCE]: "Data Science",
  [Course.THEORETICAL_COMPUTER_SCIENCE]: "Theoretical Computer Science",
  [Course.APPLIED_MATHEMATICS]: "Applied Mathematics",
};

export const courseOptions = Object.values(Course).map((value) => ({ value, label: COURSE_LABELS[value] }));

export const FOOD_LABELS: Record<string, string> = {
  [FoodPreference.VEG]: "Vegetarian",
  [FoodPreference.NON_VEG]: "Non-vegetarian",
};

export const GENDER_LABELS: Record<string, string> = {
  [Gender.Male]: "Male",
  [Gender.Female]: "Female",
  [Gender.PreferNotToSay]: "Prefer not to say",
};

export const FIRST_YEAR = 1960
export const LAST_YEAR = 2027

export const yearOptions = Array.from({ length: LAST_YEAR - FIRST_YEAR + 1 }, (_, i) => String(LAST_YEAR - i)).map((y) => ({ value: y, label: y }))
