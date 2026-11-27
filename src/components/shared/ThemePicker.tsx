import { useEffect, useRef, useState } from "react";
import { Palette } from "lucide-react";

const accents = [
  { id: "garnet", label: "Garnet", color: "#d9737e" },
  { id: "amber", label: "Amber", color: "#e3a857" },
  { id: "slate", label: "Slate", color: "#8ea6cc" },
];

const KEY = "accent";

const apply = (id: string) => {
  if (id === "garnet") document.documentElement.removeAttribute("data-accent");
  else document.documentElement.setAttribute("data-accent", id);
};

export function applySavedAccent() {
  try {
    const saved = localStorage.getItem(KEY);
    if (saved) apply(saved);
  } catch { /* storage unavailable */ }
}

export default function ThemePicker() {
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState(() => document.documentElement.getAttribute("data-accent") ?? "garnet");
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !ref.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", close);
    return () => { document.removeEventListener("mousedown", close); document.removeEventListener("keydown", close); };
  }, [open]);

  const pick = (id: string) => {
    setCurrent(id);
    apply(id);
    try { localStorage.setItem(KEY, id); } catch { /* storage unavailable */ }
  };

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-label="Choose accent colour"
        className="grid size-10 place-items-center rounded-full border border-white/15 text-paper/80 transition-colors hover:border-brand hover:text-brand"
      >
        <Palette className="size-4" />
      </button>
      {open && (
        <div role="group" aria-label="Accent colour" className="absolute right-0 top-12 flex gap-2 rounded-full border border-white/15 bg-ink-2/95 p-2 backdrop-blur">
          {accents.map((a) => (
            <button
              key={a.id}
              onClick={() => pick(a.id)}
              aria-label={a.label}
              aria-pressed={current === a.id}
              style={{ backgroundColor: a.color }}
              className="size-7 rounded-full ring-offset-2 ring-offset-ink-2 transition-transform hover:scale-110 aria-pressed:ring-2 aria-pressed:ring-paper"
            />
          ))}
        </div>
      )}
    </div>
  );
}
