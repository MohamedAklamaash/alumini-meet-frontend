import { RotateCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { isForbidden } from "@/hooks/adminDashboard";
import OrganisersOnly from "./OrganisersOnly";

interface ErrorStateProps {
  error: unknown;
  onRetry: () => void;
  retrying?: boolean;
}

export default function ErrorState({ error, onRetry, retrying }: ErrorStateProps) {
  if (isForbidden(error)) return <OrganisersOnly />;
  return (
    <div role="alert" className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-destructive/40 px-4 py-10 text-center">
      <p className="font-display text-2xl text-ink">This section did not load</p>
      <p className="max-w-sm text-sm text-muted-foreground">Check your connection and try again.</p>
      <Button size="sm" onClick={onRetry} disabled={retrying} className="border border-ink/20 bg-white text-ink hover:bg-paper-2">
        <RotateCw className="size-3.5" aria-hidden /> Try again
      </Button>
    </div>
  );
}
