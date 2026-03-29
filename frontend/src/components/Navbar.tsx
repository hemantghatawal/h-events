import { Link, useLocation } from "react-router-dom";

export const Navbar = () => {
  const { pathname } = useLocation();

  const linkClass = (path: string) =>
    `px-4 py-2 rounded-lg text-sm font-medium transition-colors ${pathname === path
      ? "text-[var(--color-primary-text)] font-semibold"
      : "text-[var(--color-secondary)] hover:text-[var(--color-text)] hover:bg-[var(--color-surface-raised)]"
    }`;

  return (
    <nav
      className="sticky top-0 z-10 border-b backdrop-blur-md"
      style={{
        background: "color-mix(in srgb, var(--color-surface) 80%, transparent)",
        borderColor: "var(--color-border)",
      }}
    >
      <div className="max-w-6xl mx-auto flex items-center gap-1 px-4 py-3">
        <span className="text-[var(--color-text)] font-bold text-base mr-4 tracking-tight">
          EventOS
        </span>
        <Link
          to="/"
          className={linkClass("/")}
          style={pathname === "/" ? { background: "var(--color-primary)", color: "var(--color-primary-text)" } : {}}
        >
          Dashboard
        </Link>
        <Link
          to="/attendees"
          className={linkClass("/attendees")}
          style={pathname === "/attendees" ? { background: "var(--color-primary)", color: "var(--color-primary-text)" } : {}}
        >
          Attendees
        </Link>
        <Link
          to="/check-in"
          className={linkClass("/check-in")}
          style={pathname === "/check-in" ? { background: "var(--color-primary)", color: "var(--color-primary-text)" } : {}}
        >
          Check-In
        </Link>
      </div>
    </nav>
  );
};
