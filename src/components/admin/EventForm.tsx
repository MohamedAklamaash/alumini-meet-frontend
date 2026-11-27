import { useId, useState, type FormEvent } from "react";
import axios from "axios";
import { motion, useReducedMotion } from "framer-motion";
import { toast } from "sonner";
import { Field } from "@/components/shared/Field";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useCreateEvent, useRefreshEvents, useUpdateEvent, type AdminEvent, type EventInput } from "@/hooks/adminDashboard";
import { eventLabel } from "./songs";

const NAME_MAX = 60;
const ABOUT_MAX = 600;

const messageOf = (error: Error) =>
  (axios.isAxiosError(error) && error.response?.data?.message) || "Something went wrong. Please try again.";

interface EventFormProps {
  event?: AdminEvent;
  onDone: () => void;
}

export function EventForm({ event, onDone }: EventFormProps) {
  const reduce = useReducedMotion();
  const aboutId = useId();
  const toggleId = useId();
  const create = useCreateEvent();
  const update = useUpdateEvent(event?.id ?? "");
  const refresh = useRefreshEvents();
  const mutation = event ? update : create;

  const [name, setName] = useState(event ? eventLabel(event.eventName) : "");
  const [about, setAbout] = useState(event?.about ?? "");
  const [askSong, setAskSong] = useState(event?.askSongPreference ?? false);
  const [errors, setErrors] = useState<{ name?: string; about?: string }>({});

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const next = {
      name: name.trim() ? (name.trim().length > NAME_MAX ? `Keep the name within ${NAME_MAX} characters.` : undefined) : "Give the event a name.",
      about: about.trim() ? (about.trim().length > ABOUT_MAX ? `Keep the description within ${ABOUT_MAX} characters.` : undefined) : "Add a short description.",
    };
    setErrors(next);
    if (next.name || next.about) return;

    const body: EventInput = { eventName: name.trim(), about: about.trim(), askSongPreference: askSong };
    mutation.mutate(body, {
      onSuccess: async () => {
        await refresh();
        toast.success(event ? "Event updated." : "Event added. It now shows on every dashboard.");
        onDone();
      },
      onError: (error) => {
        const message = messageOf(error);
        if (axios.isAxiosError(error) && error.response?.status === 409) setErrors({ name: message });
        else toast.error(message);
      },
    });
  };

  return (
    <motion.div
      initial={reduce ? false : { height: 0, opacity: 0 }}
      animate={{ height: "auto", opacity: 1 }}
      exit={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }}
      transition={{ duration: reduce ? 0 : 0.25, ease: "easeOut" }}
      className="overflow-hidden"
    >
      <form onSubmit={submit} noValidate className="space-y-5 rounded-2xl border border-ink/10 bg-white p-5 sm:p-6">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-brand-deep">{event ? "Edit event" : "New event"}</p>
          <h3 className="mt-1 font-display text-2xl text-ink">{event ? eventLabel(event.eventName) : "Add an event"}</h3>
        </div>

        <Field
          label="Event name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={NAME_MAX + 20}
          placeholder="Singing"
          autoComplete="off"
          error={errors.name}
          hint={`${name.trim().length}/${NAME_MAX}`}
          autoFocus
        />

        <div className="space-y-1.5">
          <label htmlFor={aboutId} className="block text-sm font-semibold text-ink">Description</label>
          <Textarea
            id={aboutId}
            value={about}
            onChange={(e) => setAbout(e.target.value)}
            rows={4}
            placeholder="What will happen, and who should join?"
            aria-invalid={errors.about ? true : undefined}
            aria-describedby={`${aboutId}-note`}
            className="min-h-28 rounded-xl border-border bg-white px-4 py-3 text-base text-ink focus-visible:border-brand-deep focus-visible:ring-4 focus-visible:ring-brand/25"
          />
          <p id={`${aboutId}-note`} className={errors.about ? "text-sm text-destructive" : "text-sm text-ink/55"}>
            {errors.about ?? `${about.trim().length}/${ABOUT_MAX}`}
          </p>
        </div>

        <div className="flex items-start gap-3">
          <button
            id={toggleId}
            type="button"
            role="switch"
            aria-checked={askSong}
            aria-describedby={`${toggleId}-help`}
            onClick={() => setAskSong((v) => !v)}
            className={`relative mt-0.5 h-6 w-11 shrink-0 rounded-full border transition-colors outline-none focus-visible:ring-4 focus-visible:ring-brand/40 motion-reduce:transition-none ${askSong ? "border-brand-deep bg-brand" : "border-ink/20 bg-paper-2"}`}
          >
            <span className={`absolute left-0.5 top-0.5 size-4.5 rounded-full bg-ink transition-transform motion-reduce:transition-none ${askSong ? "translate-x-5" : "translate-x-0"}`} />
          </button>
          <label htmlFor={toggleId} className="cursor-pointer text-sm">
            <span className="block font-semibold text-ink">Ask attendees for a song suggestion when they join</span>
            <span id={`${toggleId}-help`} className="block text-ink/55">Good for Singing, Dancing and similar events.</span>
          </label>
        </div>

        <div className="flex flex-wrap justify-end gap-2">
          <Button type="button" size="sm" onClick={onDone} disabled={mutation.isPending} className="border border-ink/20 bg-white text-ink hover:bg-paper-2">
            Cancel
          </Button>
          <Button type="submit" variant="brand" size="sm" disabled={mutation.isPending}>
            {mutation.isPending ? "Saving..." : event ? "Save changes" : "Add event"}
          </Button>
        </div>
      </form>
    </motion.div>
  );
}
