import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { CalendarDays, LayoutDashboard, LogOut, Shield, User } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import ThemePicker from "@/components/shared/ThemePicker";
import { useMyProfile } from "@/hooks/useMyProfile";
import { displayName, initials } from "@/lib/names";
import { isStaff, roleFromToken } from "@/lib/session";
import { localStorageService } from "@/services/localStorage.service";
import { cn } from "@/lib/utils";

const desktopLink = ({ isActive }: { isActive: boolean }) =>
  cn("relative px-1 py-2 text-sm font-medium transition-colors", isActive ? "text-paper" : "text-paper/60 hover:text-paper");

const tabLink = ({ isActive }: { isActive: boolean }) =>
  cn("flex flex-1 flex-col items-center gap-1 py-2.5 text-[11px] font-medium transition-colors", isActive ? "text-brand" : "text-paper/60");

export default function AppHeader() {
  const navigate = useNavigate();
  const client = useQueryClient();
  const profile = useMyProfile();
  const staff = isStaff(roleFromToken()) || isStaff(profile.data?.role ?? null);
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const name = displayName(profile.data?.name);

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !menuRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", close);
    return () => { document.removeEventListener("mousedown", close); document.removeEventListener("keydown", close); };
  }, [open]);

  const signOut = () => {
    localStorageService.removeItem("access_token");
    client.clear();
    navigate("/", { replace: true });
  };

  const items = [
    { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { to: "/profile", label: "Profile", icon: User },
    ...(staff ? [{ to: "/admin", label: "Admin", icon: Shield }] : []),
  ];

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-white/10 bg-ink/95 backdrop-blur">
        <nav aria-label="Account" className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4 sm:h-16 sm:px-8">
          <NavLink to="/" className="whitespace-nowrap font-display text-xl text-paper sm:text-2xl">
            Alumni <span className="italic text-brand">Meet</span>
          </NavLink>

          <div className="hidden items-center gap-7 sm:flex">
            {items.map((i) => (
              <NavLink key={i.to} to={i.to} className={desktopLink}>
                {({ isActive }) => (
                  <>
                    {i.label}
                    {isActive && <motion.span layoutId="nav-underline" className="absolute inset-x-0 -bottom-[17px] h-0.5 rounded-full bg-brand" />}
                  </>
                )}
              </NavLink>
            ))}
            <Link to={{ pathname: "/", hash: "#schedule" }} className="text-sm font-medium text-paper/60 transition-colors hover:text-paper">Schedule</Link>
          </div>

          <div ref={menuRef} className="relative flex items-center gap-2">
            <div className="hidden sm:block"><ThemePicker /></div>
            <button
              onClick={() => setOpen((o) => !o)}
              aria-expanded={open}
              aria-haspopup="menu"
              aria-label="Account menu"
              className="grid size-9 place-items-center rounded-full bg-brand text-sm font-bold text-ink transition-transform hover:scale-105 active:scale-95 sm:size-10"
            >
              {initials(profile.data?.name)}
            </button>
            <AnimatePresence>
              {open && (
                <motion.div
                  role="menu"
                  initial={{ opacity: 0, y: -6, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -4, scale: 0.97 }}
                  transition={{ duration: 0.15, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute right-0 top-12 w-64 origin-top-right overflow-hidden rounded-2xl border border-white/10 bg-ink-2 p-2 shadow-2xl shadow-black/40 sm:top-14"
                >
                  <div className="px-3 py-3">
                    <p className="truncate font-semibold text-paper">{name || "Welcome"}</p>
                    <p className="truncate text-sm text-paper/60">{profile.data?.email}</p>
                  </div>
                  <div className="border-t border-white/10 pt-1">
                    <NavLink to="/profile" role="menuitem" onClick={() => setOpen(false)} className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm text-paper/85 hover:bg-white/10"><User className="size-4" aria-hidden /> Your profile</NavLink>
                    <NavLink to="/profile-update" role="menuitem" onClick={() => setOpen(false)} className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm text-paper/85 hover:bg-white/10"><CalendarDays className="size-4" aria-hidden /> Update details</NavLink>
                    <button role="menuitem" onClick={signOut} className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-sm text-paper/85 hover:bg-white/10"><LogOut className="size-4" aria-hidden /> Sign out</button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </nav>
      </header>

      <nav aria-label="Primary" className="app-tabbar fixed inset-x-0 bottom-0 z-40 flex border-t border-white/10 bg-ink/95 pb-[env(safe-area-inset-bottom)] backdrop-blur sm:hidden">
        {items.map((i) => (
          <NavLink key={i.to} to={i.to} className={tabLink}>
            <i.icon className="size-5" aria-hidden /> {i.label}
          </NavLink>
        ))}
        <Link to={{ pathname: "/", hash: "#schedule" }} className="flex flex-1 flex-col items-center gap-1 py-2.5 text-[11px] font-medium text-paper/60">
          <CalendarDays className="size-5" aria-hidden /> Schedule
        </Link>
      </nav>
    </>
  );
}
