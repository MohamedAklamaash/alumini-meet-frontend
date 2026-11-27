import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Pencil } from "lucide-react";
import { useMyProfile } from "@/hooks/useMyProfile";
import type { MyProfile } from "@/hooks/useMyProfile";
import { COURSE_LABELS, FOOD_LABELS, GENDER_LABELS } from "@/lib/options";
import { displayName, initials } from "@/lib/names";
import AppHeader from "@/components/shared/AppHeader";
import InfoCard from "@/components/profile/InfoCard";
import type { InfoRow } from "@/components/profile/InfoCard";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

const roleLabel: Record<string, string> = { USER: "Alumnus", STAFF: "Organiser", SUPERUSER: "Admin" };
const EASE = [0.22, 1, 0.36, 1] as const;

const present = (v: string | number | null | undefined) => (v === null || v === undefined || String(v).trim() === "" || v === "null" ? undefined : String(v));

function sections(p: MyProfile): { title: string; rows: InfoRow[] }[] {
  return [
    {
      title: "Your batch",
      rows: [
        { label: "Course", value: p.course ? COURSE_LABELS[p.course] ?? p.course : undefined },
        { label: "Graduation year", value: present(p.graduationYear) },
        { label: "Roll number", value: present(p.rollNumber) },
      ],
    },
    {
      title: "Contact",
      rows: [
        { label: "Phone", value: present(p.phoneNumber) },
        { label: "City", value: present(p.address) },
        { label: "Designation", value: present(p.designation) },
      ],
    },
    {
      title: "Reunion preferences",
      rows: [
        { label: "Food", value: p.foodPreference ? FOOD_LABELS[p.foodPreference] ?? p.foodPreference : undefined },
        { label: "Gender", value: p.gender ? GENDER_LABELS[p.gender] ?? p.gender : undefined },
      ],
    },
  ];
}

export default function Profile() {
  const query = useMyProfile();
  const reduce = useReducedMotion();
  const profile = query.data;
  const groups = profile ? sections(profile) : [];
  const rows = groups.flatMap((g) => g.rows);
  const percent = rows.length ? Math.round((rows.filter((r) => r.value).length / rows.length) * 100) : 0;
  const registered = profile?.registeredOn
    ? new Date(profile.registeredOn).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })
    : null;

  const enter = (i: number) => ({
    initial: reduce ? false : { opacity: 0, y: 18 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.5, delay: 0.08 * i, ease: EASE },
  });

  return (
    <div className="min-h-screen bg-paper">
      <AppHeader />
      <main className="mx-auto max-w-5xl px-5 py-10 sm:px-8 sm:py-14">
        {query.isLoading && (
          <div className="space-y-5" aria-busy="true" aria-label="Loading your profile">
            <Skeleton className="h-44 w-full rounded-3xl" />
            <Skeleton className="h-20 w-full rounded-2xl" />
            <div className="grid gap-5 md:grid-cols-3">
              {[0, 1, 2].map((i) => <Skeleton key={i} className="h-56 rounded-2xl" />)}
            </div>
          </div>
        )}

        {query.isError && (
          <div role="alert" className="rounded-2xl border border-destructive/30 bg-white p-8 text-center">
            <p className="font-display text-2xl text-ink">We could not load your profile</p>
            <p className="mt-1 text-ink/65">Check your connection and try again.</p>
            <Button variant="brand" className="mt-5" onClick={() => query.refetch()} disabled={query.isFetching}>
              {query.isFetching ? "Retrying" : "Try again"}
            </Button>
          </div>
        )}

        {profile && (
          <>
            <motion.section {...enter(0)} className="grain relative overflow-hidden rounded-3xl bg-ink p-6 text-paper sm:p-9">
              <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center">
                <div aria-hidden className="flex size-24 shrink-0 items-center justify-center rounded-full bg-brand font-display text-4xl text-ink sm:size-28 sm:text-5xl">
                  {initials(profile.name)}
                </div>
                <div className="min-w-0 flex-1">
                  <span className="inline-block rounded-full bg-paper/10 px-3 py-1 font-mono text-xs uppercase tracking-[0.2em] text-brand">
                    {roleLabel[profile.role] ?? profile.role}
                  </span>
                  <h1 className="mt-3 font-display text-4xl leading-tight text-paper sm:text-5xl">{displayName(profile.name)}</h1>
                  <p className="mt-1 break-all text-paper/70">{profile.email}</p>
                  {registered && <p className="mt-1 text-sm text-paper/50">Registered on {registered}</p>}
                </div>
                <Button asChild variant="brand" size="lg" className="self-start sm:self-center">
                  <Link to="/profile-update"><Pencil /> Edit details</Link>
                </Button>
              </div>
            </motion.section>

            <motion.section {...enter(1)} aria-label="Profile completeness" className="mt-5 rounded-2xl border border-ink/10 bg-white p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
                <div>
                  <p className="font-mono text-xs uppercase tracking-[0.2em] text-brand-deep">Profile completeness</p>
                  <p className="mt-1 text-ink/70">
                    {percent === 100 ? "Everything is filled in. Thank you." : "A complete profile helps us seat and feed you well."}
                  </p>
                </div>
                <p className="font-display text-4xl text-ink lining-nums">{percent}%</p>
              </div>
              <div
                role="progressbar"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={percent}
                aria-label="Profile completeness"
                className="mt-4 h-2 overflow-hidden rounded-full bg-ink/10"
              >
                <motion.div
                  className="h-full rounded-full bg-brand-deep"
                  initial={reduce ? false : { width: 0 }}
                  animate={{ width: `${percent}%` }}
                  transition={{ duration: 0.9, delay: 0.3, ease: EASE }}
                />
              </div>
              {percent < 100 && (
                <Link to="/profile-update" className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-deep hover:underline">
                  Finish your profile <ArrowRight className="size-4" aria-hidden />
                </Link>
              )}
            </motion.section>

            <div className="mt-5 grid gap-5 md:grid-cols-3">
              {groups.map((g, i) => (
                <motion.div key={g.title} {...enter(i + 2)}>
                  <InfoCard title={g.title} rows={g.rows} />
                </motion.div>
              ))}
            </div>
          </>
        )}
      </main>
    </div>
  );
}
