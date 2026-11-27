import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight, Loader2 } from "lucide-react";
import { z } from "zod";
import { useQueryClient } from "@tanstack/react-query";
import type { UseMutationResult } from "@tanstack/react-query";
import { useApi } from "@/apis/useApi";
import { ApiEndpoints, HttpMethod } from "@/apis/apis.enum";
import { Course, FoodPreference, Gender } from "@/apis/apis.interface";
import type { ProfileUpdateRequest, ProfileUpdateResponse } from "@/apis/apis.interface";
import { toastApiError } from "@/lib/apiError";
import { FIRST_YEAR, FOOD_LABELS, GENDER_LABELS, LAST_YEAR, courseOptions, yearOptions } from "@/lib/options";
import { firstName } from "@/lib/names";
import { useMyProfile } from "@/hooks/useMyProfile";
import type { MyProfile } from "@/hooks/useMyProfile";
import AuthShell from "@/components/shared/AuthShell";
import Combobox from "@/components/shared/Combobox";
import { Field } from "@/components/shared/Field";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { CardChoice, SegmentedChoice } from "@/components/profile/Choices";
import StepProgress from "@/components/profile/StepProgress";
import SuccessMark from "@/components/profile/SuccessMark";


const schema = z.object({
  course: z.nativeEnum(Course, { errorMap: () => ({ message: "Choose your course" }) }),
  gradyear: z.number({ invalid_type_error: "Choose your graduation year" }).int().min(FIRST_YEAR, "Enter a valid year").max(LAST_YEAR, "Enter a valid year"),
  rollno: z.string().trim().min(1, "Enter your roll number"),
  phonenumber: z.string().regex(/^\+?[1-9]\d{7,14}$/, "Enter a valid phone number, like +919876543210"),
  gender: z.nativeEnum(Gender, { errorMap: () => ({ message: "Choose an option" }) }),
  foodPreference: z.nativeEnum(FoodPreference, { errorMap: () => ({ message: "Choose a food preference" }) }),
  designation: z.string().trim().min(1, "Tell us what you do"),
  addr: z.string().trim().min(1, "Enter your city"),
});

const stepFields = [["course", "gradyear", "rollno"], ["phonenumber", "addr", "designation", "gender", "foodPreference"]] as const;
const stepTitles = ["Your batch", "Reunion details"];
const genderChoices = Object.values(Gender).map((g) => ({ value: g, label: GENDER_LABELS[g] }));
const foodChoices = [
  { value: FoodPreference.VEG, label: FOOD_LABELS[FoodPreference.VEG] },
  { value: FoodPreference.NON_VEG, label: FOOD_LABELS[FoodPreference.NON_VEG] },
];

type Form = Record<keyof ProfileUpdateRequest, string>;
type Errors = Partial<Record<keyof ProfileUpdateRequest, string>>;

const ghostBtn = "border-ink/20 bg-white text-ink hover:bg-paper-2 hover:text-ink";
const EASE = [0.22, 1, 0.36, 1] as const;

const initialForm = (p?: MyProfile): Form => ({
  course: p?.course ?? "",
  gradyear: String(p?.graduationYear ?? Math.min(new Date().getFullYear(), LAST_YEAR)),
  rollno: p?.rollNumber ?? "",
  phonenumber: p?.phoneNumber ?? "",
  addr: p?.address ?? "",
  designation: p?.designation ?? "",
  gender: p?.gender ?? "",
  foodPreference: p?.foodPreference ?? "",
});

export default function ProfileForm() {
  const profile = useMyProfile();

  if (profile.isLoading) {
    return (
      <AuthShell eyebrow="Your profile" title="Just a moment" wide>
        <div className="space-y-5" aria-busy="true" aria-label="Loading your details">
          <Skeleton className="h-2 w-full rounded-full" />
          <Skeleton className="h-12 w-full rounded-xl" />
          <Skeleton className="h-12 w-full rounded-xl" />
          <Skeleton className="h-12 w-full rounded-xl" />
        </div>
      </AuthShell>
    );
  }

  return <Wizard profile={profile.data} />;
}

function Wizard({ profile }: { profile?: MyProfile }) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const reduce = useReducedMotion();
  const editing = Boolean(profile?.isCompleted);
  const [form, setForm] = useState<Form>(() => initialForm(profile));
  const [errors, setErrors] = useState<Errors>({});
  const [step, setStep] = useState(0);
  const [direction, setDirection] = useState(1);
  const [done, setDone] = useState(false);
  const stepRef = useRef<HTMLDivElement>(null);
  const destination = editing ? "/profile" : "/dashboard";
  const name = firstName(profile?.name);

  const mutation = useApi<ProfileUpdateResponse, ProfileUpdateRequest>(HttpMethod.PUT, true, "updateProfile", {
    url: ApiEndpoints.UPDATE_PROFILE,
  }) as UseMutationResult<ProfileUpdateResponse, Error, ProfileUpdateRequest, unknown>;

  useEffect(() => {
    if (!done) return;
    const t = window.setTimeout(() => navigate(destination), 1400);
    return () => window.clearTimeout(t);
  }, [done, destination, navigate]);

  const update = (key: keyof Form) => (value: string) => {
    setForm((f) => ({ ...f, [key]: value }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
  };
  const onInput = (key: keyof Form) => (e: React.ChangeEvent<HTMLInputElement>) => update(key)(e.target.value);

  const validate = (fields: readonly (keyof Form)[]) => {
    const parsed = schema.safeParse({ ...form, gradyear: Number(form.gradyear) });
    const found: Errors = {};
    if (!parsed.success) {
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as keyof Form;
        if (fields.includes(key) && !found[key]) found[key] = issue.message;
      }
    }
    setErrors(found);
    const first = fields.find((f) => found[f]);
    if (first) {
      requestAnimationFrame(() =>
        stepRef.current?.querySelector<HTMLElement>(`[data-field="${first}"] input, [data-field="${first}"] [role="radio"]`)?.focus(),
      );
      return false;
    }
    return true;
  };

  const goTo = (next: number) => {
    setDirection(next > step ? 1 : -1);
    setStep(next);
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (mutation.isPending) return;
    if (step === 0) {
      if (validate(stepFields[0])) goTo(1);
      return;
    }
    if (!validate(stepFields[0])) { goTo(0); return; }
    if (!validate(stepFields[1])) return;
    mutation.mutate(schema.parse({ ...form, gradyear: Number(form.gradyear) }), {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["myProfile"] });
        setDone(true);
      },
      onError: (err) => toastApiError(err),
    });
  };

  const slide = {
    enter: (d: number) => ({ opacity: 0, x: reduce ? 0 : d * 36 }),
    center: { opacity: 1, x: 0 },
    exit: (d: number) => ({ opacity: 0, x: reduce ? 0 : d * -36 }),
  };

  if (done) {
    return (
      <AuthShell eyebrow={editing ? "Saved" : "Welcome aboard"} title={name ? `You're all set, ${name}` : "You're all set"} subtitle={editing ? "Your details are up to date." : "We have what we need to plan your reunion."} wide>
        <div role="status" className="flex flex-col items-start gap-6">
          <SuccessMark />
          <Button variant="brand" size="lg" onClick={() => navigate(destination)}>
            {editing ? "Back to profile" : "Continue to dashboard"} <ArrowRight />
          </Button>
        </div>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      eyebrow={editing ? "Your profile" : "One last step"}
      title={editing ? "Update your details" : "Tell us about you"}
      subtitle="This helps us plan seating, food and your batch reunion."
      wide
    >
      <StepProgress step={step} total={2} titles={stepTitles} />
      <form onSubmit={submit} noValidate className="mt-7">
        <div ref={stepRef}>
          <AnimatePresence mode="wait" initial={false} custom={direction}>
            <motion.div
              key={step}
              custom={direction}
              variants={slide}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.22, ease: EASE }}
              className="space-y-5"
            >
              {step === 0 ? (
                <>
                  <div data-field="course">
                    <Combobox label="Course" placeholder="Search your course" value={form.course} onChange={update("course")} options={courseOptions} error={errors.course} />
                  </div>
                  <div data-field="gradyear">
                    <Combobox label="Graduation year" placeholder="Search a year" value={form.gradyear} onChange={update("gradyear")} options={yearOptions} error={errors.gradyear} />
                  </div>
                  <div data-field="rollno">
                    <Field label="Roll number" placeholder="e.g. 21MX01" autoComplete="off" value={form.rollno} onChange={onInput("rollno")} error={errors.rollno} />
                  </div>
                </>
              ) : (
                <>
                  <div className="grid gap-5 sm:grid-cols-2">
                    <div data-field="phonenumber">
                      <Field label="Phone number" type="tel" inputMode="tel" autoComplete="tel" placeholder="+91 98765 43210" value={form.phonenumber} onChange={onInput("phonenumber")} error={errors.phonenumber} />
                    </div>
                    <div data-field="addr">
                      <Field label="City" autoComplete="address-level2" placeholder="Where you live now" value={form.addr} onChange={onInput("addr")} error={errors.addr} />
                    </div>
                  </div>
                  <div data-field="designation">
                    <Field label="Current designation" autoComplete="organization-title" placeholder="Where you work, and as what" value={form.designation} onChange={onInput("designation")} error={errors.designation} />
                  </div>
                  <SegmentedChoice label="Gender" name="gender" value={form.gender} options={genderChoices} onChange={update("gender")} error={errors.gender} />
                  <CardChoice label="Food preference" name="foodPreference" value={form.foodPreference} options={foodChoices} onChange={update("foodPreference")} error={errors.foodPreference} />
                </>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="mt-8 flex items-center gap-3">
          {step === 1 ? (
            <Button type="button" variant="outline" size="lg" className={ghostBtn} onClick={() => goTo(0)} disabled={mutation.isPending}>
              <ArrowLeft /> Back
            </Button>
          ) : editing ? (
            <Button asChild variant="outline" size="lg" className={ghostBtn}>
              <Link to="/profile">Cancel</Link>
            </Button>
          ) : null}
          <Button type="submit" variant="brand" size="lg" className="flex-1 sm:flex-none sm:min-w-48" disabled={mutation.isPending}>
            {step === 0 ? (
              <>Next <ArrowRight /></>
            ) : mutation.isPending ? (
              <><Loader2 className="animate-spin" /> Saving</>
            ) : editing ? "Save changes" : "Save and continue"}
          </Button>
        </div>
      </form>
    </AuthShell>
  );
}
