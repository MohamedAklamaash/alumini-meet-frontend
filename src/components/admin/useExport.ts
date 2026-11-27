import { useState } from "react";
import { toast } from "sonner";

export function useExport() {
  const [pending, setPending] = useState(false);
  const run = async (job: () => Promise<string>) => {
    setPending(true);
    try {
      toast.success(await job());
    } catch {
      toast.error("Could not create the Excel file. Please try again.");
    } finally {
      setPending(false);
    }
  };
  return [run, pending] as const;
}
