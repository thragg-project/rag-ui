import { type PropsWithChildren } from "react";
import { Link, NavLink } from "react-router-dom";
import { cn } from "../lib/utils";

const navItems = [
  { to: "/", label: "Overview" },
  { to: "/projects", label: "Projects" },
  { to: "/datasources", label: "Data Sources" },
  { to: "/storages", label: "Storages" },
];

export function AppShell({ children }: PropsWithChildren) {
  return (
    <div className="min-h-screen">
      <div className="mx-auto grid min-h-screen max-w-7xl gap-6 px-4 py-6 md:grid-cols-[240px_1fr]">
        <aside className="rounded-lg border bg-white/90 p-5 shadow-panel backdrop-blur">
          <Link to="/" className="block">
            <div className="text-xs font-semibold uppercase tracking-[0.28em] text-sky-600">
              Thragg
            </div>
            <div className="mt-2 text-2xl font-semibold text-slate-900">RAG Admin</div>
            <p className="mt-2 text-sm text-slate-500">
              Internal control plane for sources, projects, and storage layouts.
            </p>
          </Link>
          <nav className="mt-8 space-y-1">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  cn(
                    "block rounded-md px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900",
                    isActive && "bg-sky-50 text-sky-700",
                  )
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        </aside>
        <main className="pb-6">{children}</main>
      </div>
    </div>
  );
}
