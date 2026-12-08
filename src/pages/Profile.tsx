import { motion, useReducedMotion } from "framer-motion";
import { useMyProfile } from "@/hooks/useMyProfile";
import type { MyProfile } from "@/hooks/useMyProfile";
import { displayName, initials } from "@/lib/names";
import AppHeader from "@/components/shared/AppHeader";
import ProfileSections from "@/components/profile/ProfileSections";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

const roleLabel: Record<string, string> = { USER: "Alumnus", STAFF: "Organiser", SUPERUSER: "Admin" };
const EASE = [0.22, 1, 0.36, 1] as const;

const present = (v: string | number | null | undefined) => (v === null || v === undefined || String(v).trim() === "" || v === "null" ? false : true);

const requiredFilled = (p: MyProfile) =>
  [p.course, p.graduationYear, p.phoneNumber, p.address, p.designation, p.foodPreference, p.gender].filter(present).length;

export default function Profile() {
  const query = useMyProfile();
  const reduce = useReducedMotion();
  const profile = query.data;
  const percent = profile ? Math.round((requiredFilled(profile) / 7) * 100) : 0;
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
      <main className="mx-auto max-w-5xl px-4 py-5 sm:px-8 sm:py-14">
        {query.isLoading && (
          <div className="space-y-3 sm:space-y-5" aria-busy="true" aria-label="Loading your profile">
            <Skeleton className="h-28 w-full rounded-3xl sm:h-44" />
            <Skeleton className="h-16 w-full rounded-2xl sm:h-20" />
            <div className="grid gap-3 sm:gap-5 md:grid-cols-3">
              {[0, 1, 2].map((i) => <Skeleton key={i} className="h-56 rounded-2xl" />)}
            </div>
          </div>
        )}

        {query.isError && (
          <div role="alert" className="rounded-2xl border border-destructive/30 bg-white p-5 text-center sm:p-8">
            <p className="font-display text-2xl text-ink">We could not load your profile</p>
            <p className="mt-1 text-ink/65">Check your connection and try again.</p>
            <Button variant="brand" className="mt-5" onClick={() => query.refetch()} disabled={query.isFetching}>
              {query.isFetching ? "Retrying" : "Try again"}
            </Button>
          </div>
        )}

        {profile && (
          <>
            <motion.section {...enter(0)} className="grain relative overflow-hidden rounded-3xl bg-ink p-4 text-paper sm:p-9">
              <div className="relative flex items-center gap-4 sm:gap-6">
                <div aria-hidden className="flex size-16 shrink-0 items-center justify-center rounded-full bg-brand font-display text-2xl text-ink sm:size-28 sm:text-5xl">
                  {initials(profile.name)}
                </div>
                <div className="min-w-0 flex-1">
                  <span className="inline-block rounded-full bg-paper/10 px-3 py-1 font-mono text-xs uppercase tracking-[0.2em] text-brand">
                    {roleLabel[profile.role] ?? profile.role}
                  </span>
                  <h1 className="mt-2 font-display text-3xl leading-tight text-paper sm:mt-3 sm:text-5xl">{displayName(profile.name)}</h1>
                  <p className="mt-0.5 break-all text-sm text-paper/70 sm:mt-1 sm:text-base">{profile.email}</p>
                  {registered && <p className="mt-0.5 text-sm text-paper/50 sm:mt-1">Registered on {registered}</p>}
                </div>
              </div>
            </motion.section>

            <motion.section {...enter(1)} aria-label="Profile completeness" className="mt-3 rounded-2xl border border-ink/10 bg-white p-4 sm:mt-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 sm:gap-y-3">
                <div>
                  <p className="font-mono text-xs uppercase tracking-[0.2em] text-brand-deep">Profile completeness</p>
                  <p className="mt-1 text-sm text-ink/70 sm:text-base">
                    {percent === 100 ? "Everything is filled in. Thank you." : "A complete profile helps us seat and feed you well."}
                  </p>
                </div>
                <p className="font-display text-3xl text-ink lining-nums sm:text-4xl">{percent}%</p>
              </div>
              <div
                role="progressbar"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={percent}
                aria-label="Profile completeness"
                className="mt-3 h-2 overflow-hidden rounded-full bg-ink/10"
              >
                <motion.div
                  className="h-full rounded-full bg-brand-deep"
                  initial={reduce ? false : { width: 0 }}
                  animate={{ width: `${percent}%` }}
                  transition={{ duration: 0.9, delay: 0.3, ease: EASE }}
                />
              </div>
              {percent < 100 && <p className="mt-3 text-sm font-semibold text-brand-deep sm:mt-4">Use Edit or Add on the cards below to fill in what is missing.</p>}
            </motion.section>

            <motion.div {...enter(2)} className="mt-3 grid gap-3 sm:mt-5 sm:gap-5 md:grid-cols-3">
              <ProfileSections profile={profile} />
            </motion.div>
          </>
        )}
      </main>
    </div>
  );
}
