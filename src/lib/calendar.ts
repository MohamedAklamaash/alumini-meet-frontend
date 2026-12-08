import { event } from "@/content/event";

const title = `${event.name} 2027: 25 years of ${event.programme}`;
const compact = (iso: string) => iso.slice(0, 10).replace(/-/g, "");
const dayAfter = (iso: string) => {
  const d = new Date(`${iso.slice(0, 10)}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + 1);
  return d.toISOString().slice(0, 10).replace(/-/g, "");
};

export const googleCalendarUrl = (opts?: { endDate?: string; special?: boolean }) => {
  const details = `${event.tagline} Schedule: ${window.location.origin}/#schedule`;
  const end = opts?.endDate ?? dayAfter(event.startsAt);
  const text = opts?.special ? `${title} (special edition)` : title;
  return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(text)}&dates=${compact(event.startsAt)}/${end}&location=${encodeURIComponent(event.venue)}&details=${encodeURIComponent(details)}`;
};

export const SPECIAL_END = "20270720";
