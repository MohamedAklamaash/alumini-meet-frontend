import { useEffect, useId, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, ChevronDown, Search } from "lucide-react";
import { cn } from "@/lib/utils";

export type ComboOption = { value: string; label: string; short?: string };

type Props = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: ComboOption[];
  placeholder?: string;
  error?: string;
  hint?: string;
  required?: boolean;
  searchable?: boolean;
  allLabel?: string;
  compact?: boolean;
  dropUp?: boolean;
  hideLabel?: boolean;
  className?: string;
};

export default function Combobox({ label, value, onChange, options: given, placeholder = "Select", error, hint, searchable = true, allLabel, compact, dropUp, hideLabel, className }: Props) {
  const uid = useId();
  const listId = `${uid}-list`;
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);

  const options = useMemo(() => (allLabel ? [{ value: "", label: allLabel }, ...given] : given), [given, allLabel]);
  const selected = options.find((o) => o.value === value);
  const filterActive = Boolean(allLabel) && value !== "";
  const filtered = useMemo(() => {
    const q = searchable ? query.trim().toLowerCase() : "";
    return q ? options.filter((o) => o.label.toLowerCase().includes(q)) : options;
  }, [options, query, searchable]);

  useEffect(() => {
    if (!open) return;
    const away = (e: MouseEvent) => { if (!rootRef.current?.contains(e.target as Node)) close(); };
    document.addEventListener("mousedown", away);
    return () => document.removeEventListener("mousedown", away);
  }, [open]);

  useEffect(() => {
    if (open) document.getElementById(`${uid}-opt-${active}`)?.scrollIntoView({ block: "nearest" });
  }, [active, open, uid]);

  function close() {
    setOpen(false);
    setQuery("");
  }

  function openList() {
    setOpen(true);
    setActive(Math.max(0, options.findIndex((o) => o.value === value)));
  }

  function pick(option: ComboOption) {
    onChange(option.value);
    close();
  }

  function onKeyDown(e: React.KeyboardEvent) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (!open) openList();
      else setActive((a) => Math.min(filtered.length - 1, a + 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (!open) openList();
      else setActive((a) => Math.max(0, a - 1));
    } else if (e.key === "Enter" && open) {
      e.preventDefault();
      if (filtered[active]) pick(filtered[active]);
    } else if (e.key === "Escape" && open) {
      e.preventDefault();
      close();
    } else if (e.key === "Home" && open) {
      e.preventDefault();
      setActive(0);
    } else if (e.key === "End" && open) {
      e.preventDefault();
      setActive(filtered.length - 1);
    }
  }

  return (
    <div ref={rootRef} className={cn("relative", !hideLabel && "space-y-1.5", className)}>
      <label htmlFor={`${uid}-input`} className={hideLabel ? "sr-only" : "block text-sm font-semibold text-ink"}>{label}</label>
      <div className="relative">
        {searchable && <Search aria-hidden className={cn("pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-ink/40 transition-opacity", open ? "opacity-100" : "opacity-0")} />}
        <input
          ref={inputRef}
          id={`${uid}-input`}
          role="combobox"
          aria-expanded={open}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={open && filtered[active] ? `${uid}-opt-${active}` : undefined}
          aria-invalid={error ? true : undefined}
          autoComplete="off"
          readOnly={!searchable}
          value={open && searchable ? query : selected?.short ?? selected?.label ?? ""}
          placeholder={open && searchable ? "Type to search" : placeholder}
          onFocus={openList}
          onClick={() => !open && openList()}
          onChange={(e) => { setQuery(e.target.value); setActive(0); if (!open) setOpen(true); }}
          onKeyDown={onKeyDown}
          className={cn(
            "w-full rounded-xl border bg-white pr-10 text-ink outline-none transition-[border-color,box-shadow,padding] placeholder:text-ink/40 focus:border-brand-deep focus:ring-4 focus:ring-brand/25 aria-[invalid=true]:border-destructive",
            compact ? "h-10 text-sm" : "h-11 text-[15px] sm:h-12 sm:text-base",
            !searchable && "cursor-pointer select-none caret-transparent",
            filterActive ? "border-brand-deep bg-brand/[0.07] font-semibold" : "border-border",
            open && searchable ? "pl-10" : "pl-4",
          )}
        />
        <ChevronDown aria-hidden className={cn("pointer-events-none absolute right-4 top-1/2 size-4 -translate-y-1/2 text-ink/50 transition-transform duration-200", open && "rotate-180")} />
      </div>

      <AnimatePresence>
        {open && (
          <motion.ul
            id={listId}
            role="listbox"
            aria-label={label}
            initial={{ opacity: 0, y: dropUp ? 6 : -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: dropUp ? 4 : -4, scale: 0.98 }}
            transition={{ duration: 0.14, ease: [0.22, 1, 0.36, 1] }}
            className={cn("absolute left-0 right-0 z-30 max-h-64 min-w-max overflow-y-auto rounded-xl border border-border bg-white p-1.5 shadow-xl shadow-ink/10", dropUp ? "bottom-full mb-1.5 origin-bottom" : "mt-1.5 origin-top")}
          >
            {filtered.length === 0 && <li className="px-3 py-3 text-sm text-ink/60">No matches. Try a different word.</li>}
            {filtered.map((o, i) => (
              <li
                key={o.value}
                id={`${uid}-opt-${i}`}
                role="option"
                aria-selected={o.value === value}
                onMouseEnter={() => setActive(i)}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => pick(o)}
                className={cn(
                  "flex cursor-pointer items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-[15px] text-ink",
                  i === active && "bg-paper-2",
                  o.value === value && "font-semibold",
                )}
              >
                <span>{o.label}</span>
                {o.value === value && <Check aria-hidden className="size-4 shrink-0 text-brand-deep" />}
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>

      {error ? <p className="text-sm text-destructive">{error}</p> : hint ? <p className="text-sm text-ink/55">{hint}</p> : null}
    </div>
  );
}
