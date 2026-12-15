"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { allProjects } from "@/data/projects";
import { profile } from "@/data/profile";

const NAV = [
  { href: "/work/", label: "Register" },
  { href: "/ai/", label: "AI practice" },
  { href: "/capabilities/", label: "Capabilities" },
  { href: "/experience/", label: "Experience" },
  { href: "/about/", label: "About" },
  { href: "/contact/", label: "Contact" },
];

/* ---------------------------------------------------------------- theming */

export function ThemeScript() {
  // Dark is the default sheet. Light is a deliberate choice, remembered per visitor.
  const code = `(function(){try{var t=localStorage.getItem('reg-theme');document.documentElement.setAttribute('data-theme',t==='light'?'light':'dark');}catch(e){document.documentElement.setAttribute('data-theme','dark');}})();`;
  return <script dangerouslySetInnerHTML={{ __html: code }} />;
}

function ThemeToggle() {
  const [theme, setTheme] = useState<"dark" | "light">("dark");

  useEffect(() => {
    const current = (document.documentElement.getAttribute("data-theme") as "dark" | "light") || "dark";
    setTheme(current);
  }, []);

  const flip = () => {
    const next = theme === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    try {
      localStorage.setItem("reg-theme", next);
    } catch {
      /* storage unavailable; the choice simply will not persist */
    }
    setTheme(next);
  };

  return (
    <button
      className="icon-btn"
      onClick={flip}
      aria-label={theme === "dark" ? "Switch to light sheet" : "Switch to dark sheet"}
      title={theme === "dark" ? "Light sheet" : "Dark sheet"}
      type="button"
    >
      {theme === "dark" ? "☀" : "☾"}
    </button>
  );
}

/* -------------------------------------------------------- command palette */

type Cmd = { ref: string; title: string; sub: string; href: string };

function CommandPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [q, setQ] = useState("");
  const [sel, setSel] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const commands = useMemo<Cmd[]>(
    () => [
      ...NAV.map((n) => ({ ref: "NAV", title: n.label, sub: n.href, href: n.href })),
      ...allProjects.map((p) => ({
        ref: p.ref,
        title: p.title,
        sub: `${p.industry} · ${p.recordClass === "delivered" ? "Delivered" : "Blueprint"}`,
        href: `/work/${p.slug}/`,
      })),
    ],
    [],
  );

  const results = useMemo(() => {
    const term = q.trim().toLowerCase();
    if (!term) return commands.slice(0, 40);
    return commands
      .filter(
        (c) =>
          c.title.toLowerCase().includes(term) ||
          c.sub.toLowerCase().includes(term) ||
          c.ref.toLowerCase().includes(term),
      )
      .slice(0, 40);
  }, [q, commands]);

  useEffect(() => {
    if (open) {
      setQ("");
      setSel(0);
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  }, [open]);

  useEffect(() => setSel(0), [q]);

  if (!open) return null;

  const go = (href: string) => {
    onClose();
    window.location.href = href;
  };

  return (
    <div
      className="cmdk-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Search the register"
    >
      <div className="cmdk" onClick={(e) => e.stopPropagation()}>
        <input
          ref={inputRef}
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search 85 records, or jump to a page"
          aria-label="Search"
          onKeyDown={(e) => {
            if (e.key === "Escape") onClose();
            if (e.key === "ArrowDown") {
              e.preventDefault();
              setSel((s) => Math.min(s + 1, results.length - 1));
            }
            if (e.key === "ArrowUp") {
              e.preventDefault();
              setSel((s) => Math.max(s - 1, 0));
            }
            if (e.key === "Enter" && results[sel]) go(results[sel].href);
          }}
        />
        <div className="cmdk-list">
          {results.length === 0 && (
            <p className="cmdk-empty">
              Nothing matches “{q}”. Try an industry, a technology, or a register reference.
            </p>
          )}
          {results.map((c, i) => (
            <button
              key={`${c.ref}-${c.href}`}
              className="cmdk-item"
              data-sel={i === sel}
              onMouseEnter={() => setSel(i)}
              onClick={() => go(c.href)}
              type="button"
            >
              <span className="ref">{c.ref}</span>
              <span>
                {c.title}
                <small>{c.sub}</small>
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ----------------------------------------------------------------- header */

export function Header() {
  const pathname = usePathname();
  const [menu, setMenu] = useState(false);
  const [palette, setPalette] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPalette((p) => !p);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    setMenu(false);
  }, [pathname]);

  const isActive = useCallback(
    (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href.replace(/\/$/, ""))),
    [pathname],
  );

  return (
    <header className="hdr">
      <div className="wrap hdr-in">
        <Link href="/" className="hdr-mark">
          <b>Nidhish Nandan</b>
          <span className="anno">DRAWING REGISTER</span>
        </Link>

        <nav className="hdr-nav" data-open={menu} aria-label="Main">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} data-active={isActive(n.href)}>
              {n.label}
            </Link>
          ))}
        </nav>

        <div className="hdr-tools">
          <button
            className="icon-btn"
            onClick={() => setPalette(true)}
            aria-label="Search the register"
            title="Search (⌘K)"
            type="button"
          >
            ⌕
          </button>
          <ThemeToggle />
          <button
            className="icon-btn hdr-burger"
            onClick={() => setMenu((m) => !m)}
            aria-label="Menu"
            aria-expanded={menu}
            type="button"
          >
            {menu ? "✕" : "☰"}
          </button>
        </div>
      </div>
      <CommandPalette open={palette} onClose={() => setPalette(false)} />
    </header>
  );
}

/* ----------------------------------------------------------------- footer */

export function Footer() {
  return (
    <footer className="ftr">
      <div className="wrap">
        <div className="ftr-grid">
          <div>
            <h4>REGISTER</h4>
            <ul>
              <li>
                <Link href="/work/">All 85 records</Link>
              </li>
              <li>
                <Link href="/work/?class=delivered">Delivered engagements</Link>
              </li>
              <li>
                <Link href="/ai/">AI practice</Link>
              </li>
              <li>
                <Link href="/capabilities/">Capabilities</Link>
              </li>
            </ul>
          </div>
          <div>
            <h4>PROFILE</h4>
            <ul>
              <li>
                <Link href="/about/">About</Link>
              </li>
              <li>
                <Link href="/experience/">Experience</Link>
              </li>
              <li>
                <Link href="/resume/">Résumé</Link>
              </li>
              <li>
                <Link href="/contact/">Contact</Link>
              </li>
            </ul>
          </div>
          <div>
            <h4>DIRECT</h4>
            <ul>
              <li>
                <a href={`mailto:${profile.email}`}>{profile.email}</a>
              </li>
              <li>
                <a href={`tel:${profile.phoneHref}`}>{profile.phone}</a>
              </li>
              <li>
                <a href={profile.linkedin} target="_blank" rel="noopener noreferrer">
                  LinkedIn
                </a>
              </li>
              <li>
                <a href={profile.github} target="_blank" rel="noopener noreferrer">
                  GitHub
                </a>
              </li>
            </ul>
          </div>
          <div>
            <h4>SHEET</h4>
            <p className="anno" style={{ lineHeight: 1.8 }}>
              CHANDIGARH, INDIA
              <br />
              REV 2026.12
              <br />
              PRESS ⌘K TO SEARCH
            </p>
          </div>
        </div>
        <div className="ftr-base">
          <span className="anno">© {new Date().getFullYear()} NIDHISH NANDAN</span>
          <span className="anno">
            DELIVERED WORK AND SOLUTION BLUEPRINTS ARE LABELLED SEPARATELY THROUGHOUT
          </span>
        </div>
      </div>
    </footer>
  );
}

/* ----------------------------------------------------------------- reveal */

export function Reveal({
  children,
  delay = 0,
  as: Tag = "div",
}: {
  children: React.ReactNode;
  delay?: number;
  as?: React.ElementType;
}) {
  const ref = useRef<HTMLElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setShown(true);
          io.disconnect();
        }
      },
      { rootMargin: "-60px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <Tag
      ref={ref as never}
      data-reveal=""
      data-shown={shown}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </Tag>
  );
}
