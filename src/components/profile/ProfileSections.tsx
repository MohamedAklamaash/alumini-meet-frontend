import { useState } from "react";
import type { ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Loader2, Pencil } from "lucide-react";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";
import type { UseMutationResult } from "@tanstack/react-query";
import { useApi } from "@/apis/useApi";
import { ApiEndpoints, HttpMethod } from "@/apis/apis.enum";
import { FoodPreference, Gender } from "@/apis/apis.interface";
import type { ProfileUpdateRequest, ProfileUpdateResponse } from "@/apis/apis.interface";
import type { MyProfile } from "@/hooks/useMyProfile";
import { toastApiError } from "@/lib/apiError";
import { COURSE_LABELS, FOOD_LABELS, GENDER_LABELS, LAST_YEAR, courseOptions, yearOptions } from "@/lib/options";
import { formatPhone } from "@/lib/phone";
import { validateKeys } from "@/lib/profileSchema";
import type { ProfileKey } from "@/lib/profileSchema";
import Combobox from "@/components/shared/Combobox";
import { Field } from "@/components/shared/Field";
import { Button } from "@/components/ui/button";
import { CardChoice, SegmentedChoice } from "./Choices";
import PhoneField from "./PhoneField";

type Values = Record<ProfileKey, string>;
type Errors = Partial<Record<ProfileKey, string>>;

const ease = [0.22, 1, 0.36, 1] as const;
const ghost = "border-ink/20 bg-white text-ink hover:bg-paper-2 hover:text-ink";

const valuesOf = (p: MyProfile): Values => ({
  course: p.course ?? "",
  gradyear: String(p.graduationYear ?? Math.min(new Date().getFullYear(), LAST_YEAR)),
  rollno: p.rollNumber ?? "",
  phonenumber: p.phoneNumber ?? "",
  addr: p.address ?? "",
  designation: p.designation ?? "",
  gender: p.gender ?? "",
  foodPreference: p.foodPreference ?? "",
});

const foodChoices = [FoodPreference.VEG, FoodPreference.NON_VEG].map((v) => ({ value: v, label: FOOD_LABELS[v] }));
const genderChoices = Object.values(Gender).map((g) => ({ value: g, label: GENDER_LABELS[g] }));

type Row = { label: string; value?: string };

function Card({
  title, rows, editing, onEdit, onCancel, onSave, saving, children,
}: {
  title: string;
  rows: Row[];
  editing: boolean;
  onEdit: () => void;
  onCancel: () => void;
  onSave: () => void;
  saving: boolean;
  children: ReactNode;
}) {
  const reduce = useReducedMotion();
  return (
    <section className="h-full rounded-2xl border border-ink/10 bg-white p-5 sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <h2 className="font-display text-2xl text-ink">{title}</h2>
        {!editing && (
          <button type="button" onClick={onEdit} className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-semibold text-brand-deep transition-colors hover:bg-brand/10 focus-visible:outline-2 focus-visible:outline-brand-deep">
            <Pencil className="size-3.5" aria-hidden /> Edit<span className="sr-only"> {title}</span>
          </button>
        )}
      </div>
      <AnimatePresence mode="wait" initial={false}>
        {editing ? (
          <motion.form
            key="edit"
            onSubmit={(e) => { e.preventDefault(); onSave(); }}
            initial={reduce ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2, ease }}
            className="mt-4 space-y-5"
            noValidate
          >
            {children}
            <div className="flex flex-wrap gap-2 pt-1">
              <Button type="submit" variant="brand" disabled={saving}>
                {saving && <Loader2 className="animate-spin motion-reduce:animate-none" aria-hidden />}
                {saving ? "Saving" : "Save"}
              </Button>
              <Button type="button" variant="outline" className={ghost} onClick={onCancel} disabled={saving}>Cancel</Button>
            </div>
          </motion.form>
        ) : (
          <motion.dl key="view" initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }} className="mt-4 space-y-4">
            {rows.map((r) => (
              <div key={r.label}>
                <dt className="font-mono text-xs uppercase tracking-[0.18em] text-ink/55">{r.label}</dt>
                <dd className="mt-0.5 break-words font-medium text-ink">
                  {r.value ?? (
                    <button type="button" onClick={onEdit} aria-label={`Add ${r.label.toLowerCase()}`} className="text-ink/45 underline decoration-ink/20 underline-offset-4 transition-colors hover:text-brand-deep hover:decoration-brand-deep focus-visible:rounded focus-visible:outline-2 focus-visible:outline-brand-deep">
                      Add
                    </button>
                  )}
                </dd>
              </div>
            ))}
          </motion.dl>
        )}
      </AnimatePresence>
    </section>
  );
}

type SectionProps = {
  profile: MyProfile;
  title: string;
  keys: readonly ProfileKey[];
  rows: Row[];
  fields: (v: Values, set: (k: ProfileKey) => (value: string) => void, e: Errors) => ReactNode;
};

function Section({ profile, title, keys, rows, fields }: SectionProps) {
  const client = useQueryClient();
  const [editing, setEditing] = useState(false);
  const [values, setValues] = useState<Values>(() => valuesOf(profile));
  const [errors, setErrors] = useState<Errors>({});

  const mutation = useApi<ProfileUpdateResponse, Partial<ProfileUpdateRequest>>(HttpMethod.PUT, true, `saveSection-${title}`, {
    url: ApiEndpoints.UPDATE_PROFILE,
  }) as UseMutationResult<ProfileUpdateResponse, Error, Partial<ProfileUpdateRequest>, unknown>;

  const set = (k: ProfileKey) => (value: string) => {
    setValues((v) => ({ ...v, [k]: value }));
    if (errors[k]) setErrors((e) => ({ ...e, [k]: undefined }));
  };

  const open = () => { setValues(valuesOf(profile)); setErrors({}); setEditing(true); };

  const save = () => {
    const found = validateKeys({ ...values, gradyear: Number(values.gradyear) }, keys);
    setErrors(found);
    if (Object.keys(found).length) return;
    const body: Record<string, string | number> = {};
    for (const k of keys) body[k] = k === "gradyear" ? Number(values[k]) : values[k].trim();
    mutation.mutate(body as Partial<ProfileUpdateRequest>, {
      onSuccess: async () => {
        await client.invalidateQueries({ queryKey: ["myProfile"] });
        setEditing(false);
        toast.success(`${title} saved.`);
      },
      onError: (err) => toastApiError(err),
    });
  };

  return (
    <Card title={title} rows={rows} editing={editing} onEdit={open} onCancel={() => setEditing(false)} onSave={save} saving={mutation.isPending}>
      {fields(values, set, errors)}
    </Card>
  );
}

const text = (v?: string | number | null) => (v === null || v === undefined || String(v).trim() === "" || v === "null" ? undefined : String(v));

export default function ProfileSections({ profile: p }: { profile: MyProfile }) {
  return (
    <>
      <Section
        profile={p}
        title="Your batch"
        keys={["course", "gradyear", "rollno"]}
        rows={[
          { label: "Course", value: p.course ? COURSE_LABELS[p.course] ?? p.course : undefined },
          { label: "Graduation year", value: text(p.graduationYear) },
          { label: "Roll number", value: text(p.rollNumber) },
        ]}
        fields={(v, set, e) => (
          <>
            <Combobox label="Course" value={v.course} onChange={set("course")} options={courseOptions} placeholder="Search your course" error={e.course} />
            <Combobox label="Graduation year" value={v.gradyear} onChange={set("gradyear")} options={yearOptions} placeholder="Search a year" error={e.gradyear} />
            <Field label="Roll number (optional)" value={v.rollno} onChange={(ev) => set("rollno")(ev.target.value)} placeholder="e.g. 21MX01" hint="Leave it blank if you do not remember it." autoComplete="off" />
          </>
        )}
      />
      <Section
        profile={p}
        title="Contact"
        keys={["phonenumber", "addr", "designation"]}
        rows={[
          { label: "Phone", value: text(formatPhone(p.phoneNumber)) },
          { label: "City", value: text(p.address) },
          { label: "Designation", value: text(p.designation) },
        ]}
        fields={(v, set, e) => (
          <>
            <PhoneField stacked value={v.phonenumber} onChange={set("phonenumber")} error={e.phonenumber} />
            <Field label="City" value={v.addr} onChange={(ev) => set("addr")(ev.target.value)} placeholder="Where you live now" error={e.addr} />
            <Field label="Current designation" value={v.designation} onChange={(ev) => set("designation")(ev.target.value)} placeholder="Where you work, and as what" error={e.designation} />
          </>
        )}
      />
      <Section
        profile={p}
        title="Reunion preferences"
        keys={["foodPreference", "gender"]}
        rows={[
          { label: "Food", value: p.foodPreference ? FOOD_LABELS[p.foodPreference] ?? p.foodPreference : undefined },
          { label: "Gender", value: p.gender ? GENDER_LABELS[p.gender] ?? p.gender : undefined },
        ]}
        fields={(v, set, e) => (
          <>
            <CardChoice label="Food preference" name="foodPreference" value={v.foodPreference} options={foodChoices} onChange={set("foodPreference")} error={e.foodPreference} />
            <SegmentedChoice label="Gender" name="gender" value={v.gender} options={genderChoices} onChange={set("gender")} error={e.gender} />
          </>
        )}
      />
    </>
  );
}
