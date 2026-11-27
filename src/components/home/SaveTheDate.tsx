import { CalendarPlus } from "lucide-react";
import { googleCalendarUrl } from "@/lib/calendar";

export default function SaveTheDate() {
  return (
    <div className="flex items-center gap-4 sm:gap-5">
      <div aria-hidden className="w-[5.5rem] shrink-0 overflow-hidden rounded-2xl bg-paper text-ink shadow-xl shadow-black/30 sm:w-24">
        <div className="bg-brand py-1 text-center text-[10px] font-bold uppercase tracking-[0.22em] text-ink">Jul 2027</div>
        <div className="px-1 pb-2 pt-1.5 text-center">
          <p className="font-display text-[1.7rem] leading-none sm:text-3xl">17-19</p>
          <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-ink/60">Sat to Mon</p>
        </div>
      </div>
      <div>
        <p className="font-display text-2xl italic text-paper sm:text-3xl">Save the date</p>
        <p className="mt-0.5 text-sm text-paper/70">17 to 19 July 2027, Coimbatore</p>
        <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
          <a href={googleCalendarUrl()} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 font-semibold text-brand hover:underline">
            <CalendarPlus className="size-4" aria-hidden /> Google Calendar
          </a>
        </div>
      </div>
    </div>
  );
}
