import { Link } from "react-router-dom";
import { Lock } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function OrganisersOnly() {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center rounded-2xl bg-ink px-6 py-16 text-center sm:px-12">
      <span className="flex size-12 items-center justify-center rounded-full border border-brand/40 text-brand">
        <Lock className="size-5" aria-hidden />
      </span>
      <p className="mt-6 font-mono text-xs uppercase tracking-[0.2em] text-brand">/restricted</p>
      <h1 className="mt-3 font-display text-5xl text-paper">Organisers only</h1>
      <p className="mt-4 text-paper/70">
        This area is for the people running the reunion. Your account does not have organiser access.
      </p>
      <Button asChild variant="brand" size="lg" className="mt-8">
        <Link to="/dashboard">Back to your dashboard</Link>
      </Button>
    </div>
  );
}
