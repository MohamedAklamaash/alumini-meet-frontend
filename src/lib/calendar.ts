import { event } from "@/content/event";

const title = `${event.name} 2027: 25 years of ${event.programme}`;
const details = `${event.tagline} Schedule: ${window.location.origin}/#schedule`;
const compact = (iso: string) => iso.slice(0, 10).replace(/-/g, "");
const dayAfter = (iso: string) => {
  const d = new Date(`${iso.slice(0, 10)}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + 1);
  return d.toISOString().slice(0, 10).replace(/-/g, "");
};

export const googleCalendarUrl = () =>
  `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(title)}&dates=${compact(event.startsAt)}/${dayAfter(event.endsAt)}&location=${encodeURIComponent(event.venue)}&details=${encodeURIComponent(details)}`;
