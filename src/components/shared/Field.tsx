import { useId, useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { cn } from "@/lib/utils";

type Props = React.ComponentProps<"input"> & {
  label: string;
  error?: string;
  hint?: string;
};

export function Field({ label, error, hint, type, className, id, ...rest }: Props) {
  const auto = useId();
  const fieldId = id ?? auto;
  const [shown, setShown] = useState(false);
  const isPassword = type === "password";

  return (
    <div className="space-y-1.5">
      <label htmlFor={fieldId} className="block text-sm font-semibold text-ink">
        {label}
      </label>
      <div className="relative">
        <input
          id={fieldId}
          type={isPassword && shown ? "text" : type}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${fieldId}-err` : hint ? `${fieldId}-hint` : undefined}
          className={cn(
            "h-11 w-full rounded-xl border border-border bg-white px-4 text-base text-ink outline-none transition-[border-color,box-shadow] sm:h-12 placeholder:text-ink/35 focus:border-brand-deep focus:ring-4 focus:ring-brand/25 aria-[invalid=true]:border-destructive [&::-ms-reveal]:hidden",
            isPassword && "pr-11 sm:pr-12",
            className,
          )}
          {...rest}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setShown((v) => !v)}
            aria-label={shown ? "Hide password" : "Show password"}
            className="absolute inset-y-0 right-0 flex w-11 sm:w-12 items-center justify-center text-ink/45 transition-colors hover:text-ink"
          >
            {shown ? <EyeOff className="size-5" /> : <Eye className="size-5" />}
          </button>
        )}
      </div>
      {error ? (
        <p id={`${fieldId}-err`} className="text-sm text-destructive">{error}</p>
      ) : hint ? (
        <p id={`${fieldId}-hint`} className="text-[13px] leading-snug text-ink/55 sm:text-sm">{hint}</p>
      ) : null}
    </div>
  );
}

type SelectProps = React.ComponentProps<"select"> & { label: string; error?: string; placeholder: string };

export function SelectField({ label, error, placeholder, className, id, children, ...rest }: SelectProps) {
  const auto = useId();
  const fieldId = id ?? auto;
  return (
    <div className="space-y-1.5">
      <label htmlFor={fieldId} className="block text-sm font-semibold text-ink">{label}</label>
      <select
        id={fieldId}
        aria-invalid={error ? true : undefined}
        className={cn(
          "h-11 w-full rounded-xl border border-border bg-white px-4 text-base text-ink outline-none transition-[border-color,box-shadow] sm:h-12 focus:border-brand-deep focus:ring-4 focus:ring-brand/25 aria-[invalid=true]:border-destructive invalid:text-ink/35",
          className,
        )}
        {...rest}
      >
        <option value="" disabled>{placeholder}</option>
        {children}
      </select>
      {error && <p className="text-sm text-destructive">{error}</p>}
    </div>
  );
}
