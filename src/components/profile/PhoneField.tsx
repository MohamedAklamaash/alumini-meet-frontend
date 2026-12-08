import { useState } from "react";
import Combobox from "@/components/shared/Combobox";
import { countryName, joinPhone, phoneCountries, splitPhone } from "@/lib/phone";
import { cn } from "@/lib/utils";

type Props = {
  value: string;
  onChange: (e164: string) => void;
  label?: string;
  error?: string;
  stacked?: boolean;
};

export default function PhoneField({ value, onChange, label = "Phone number", error, stacked }: Props) {
  const initial = splitPhone(value);
  const [country, setCountry] = useState<string>(initial.country);
  const [national, setNational] = useState(initial.national);

  const emit = (c: string, n: string) => onChange(joinPhone(c, n));

  return (
    <div>
      <p className="mb-1.5 text-sm font-semibold text-ink">{label}</p>
      <div className={cn("flex gap-2", stacked && "flex-col")}>
        <Combobox
          label="Country"
          hideLabel
          className={stacked ? "w-full" : "w-[8.5rem] shrink-0"}
          options={phoneCountries}
          value={country}
          onChange={(c) => { setCountry(c); emit(c, national); }}
          placeholder="Country"
        />
        <input
          type="tel"
          inputMode="tel"
          autoComplete="tel-national"
          aria-label={`${label} (${countryName(country)})`}
          aria-invalid={error ? true : undefined}
          placeholder="98765 43210"
          value={national}
          onChange={(e) => { const n = e.target.value.replace(/[^\d\s-]/g, ""); setNational(n); emit(country, n); }}
          className={cn(
            "h-11 min-w-0 sm:h-12 flex-1 rounded-xl border border-border bg-white px-4 text-base text-ink outline-none transition-[border-color,box-shadow] placeholder:text-ink/35 focus:border-brand-deep focus:ring-4 focus:ring-brand/25",
            error && "border-destructive",
          )}
        />
      </div>
      {error && <p className="mt-1.5 text-sm text-destructive">{error}</p>}
    </div>
  );
}
