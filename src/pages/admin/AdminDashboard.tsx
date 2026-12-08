import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { exportEverything } from "@/components/admin/exportAll";
import type { UseQueryResult } from "@tanstack/react-query";
import { ApiEndpoints, HttpMethod } from "@/apis/apis.enum";
import { UserProfileResponse } from "@/apis/apis.interface";
import { useApi } from "@/apis/useApi";
import AppHeader from "@/components/shared/AppHeader";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import EventsPanel from "@/components/admin/EventsPanel";
import InsightsPanel from "@/components/admin/InsightsPanel";
import OrganisersOnly from "@/components/admin/OrganisersOnly";
import Section from "@/components/admin/Section";
import SongsPanel from "@/components/admin/SongsPanel";
import SummaryStrip from "@/components/admin/SummaryStrip";
import UsersPanel from "@/components/admin/UsersPanel";
import { useExport } from "@/components/admin/useExport";
import { fetchFullExport, isForbidden } from "@/hooks/adminDashboard";

const tabTrigger =
  "h-9 flex-none rounded-full px-4 font-mono text-xs uppercase tracking-[0.18em] text-ink-3 data-[state=active]:bg-ink data-[state=active]:text-paper data-[state=active]:shadow-none focus-visible:ring-brand/50";

export default function AdminDashboard() {
  const me = useApi<UserProfileResponse>(HttpMethod.GET, true, "userProfile", {
    url: ApiEndpoints.ME,
  }) as UseQueryResult<UserProfileResponse, Error>;
  const [runExport, exporting] = useExport();

  const downloadAll = () =>
    runExport(async () => {
      await exportEverything(await fetchFullExport());
      return "Downloaded the full workbook";
    });

  const role = me.data?.user.role;
  const notStaff = role !== undefined && role !== "STAFF" && role !== "SUPERUSER";
  const forbidden = notStaff || isForbidden(me.error);

  return (
    <div className="min-h-screen bg-paper">
      <AppHeader />
      <main className="mx-auto max-w-7xl px-4 py-5 sm:px-8 sm:py-14">
        {forbidden ? (
          <OrganisersOnly />
        ) : (
          <>
            <header className="mb-4 flex flex-wrap items-end justify-between gap-3 sm:mb-8 sm:gap-4">
              <div>
                <p className="font-mono text-xs uppercase tracking-[0.2em] text-brand-deep">Organiser</p>
                <h1 className="mt-1 font-display text-4xl leading-[0.95] text-ink sm:mt-2 sm:text-7xl">
                  Admin <span className="italic text-brand-deep">dashboard</span>
                </h1>
              </div>
              <Button onClick={downloadAll} disabled={exporting} size="lg" variant="default" className="h-11 sm:h-12">
                <Download aria-hidden /> {exporting ? "Preparing..." : "Download all (Excel)"}
              </Button>
            </header>

            <SummaryStrip />

            <Tabs defaultValue="users" className="mt-4 gap-4 sm:mt-10 sm:gap-6">
              <TabsList className="h-auto max-w-full justify-start gap-1 overflow-x-auto rounded-full bg-paper-2 p-1">
                <TabsTrigger value="users" className={tabTrigger}>Alumni</TabsTrigger>
                <TabsTrigger value="events" className={tabTrigger}>Events</TabsTrigger>
                <TabsTrigger value="songs" className={tabTrigger}>Song suggestions</TabsTrigger>
                <TabsTrigger value="insights" className={tabTrigger}>Insights</TabsTrigger>
              </TabsList>

              <TabsContent value="users">
                <Section eyebrow="Registrations" title="Registered alumni">
                  <UsersPanel />
                </Section>
              </TabsContent>

              <TabsContent value="events">
                <Section eyebrow="Events" title="Events and participants">
                  <EventsPanel />
                </Section>
              </TabsContent>

              <TabsContent value="songs">
                <Section eyebrow="Playlist" title="Song suggestions">
                  <SongsPanel />
                </Section>
              </TabsContent>

              <TabsContent value="insights">
                <Section eyebrow="Insights" title="Who is coming">
                  <InsightsPanel />
                </Section>
              </TabsContent>
            </Tabs>
          </>
        )}
      </main>
    </div>
  );
}
