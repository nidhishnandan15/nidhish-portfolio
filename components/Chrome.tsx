"use client";

import Link from "next/link";
import BrandMark from "@/components/BrandMark";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { profile } from "@/data/profile";
import { registerCounts } from "@/data/projects";

const NAV: { href: string; label: string; count?: number }[] = [
  { href: "/work/", label: "Work", count: registerCounts.total },
  { href: "/about/", label: "About" },
  { href: "/contact/", label: "Contact" },
];

export function ThemeScript() {
  const code = `(function(){try{var t=localStorage.getItem('nn-theme');document.documentElement.setAttribute('data-theme',t==='light'?'light':'dark');}catch(e){document.documentElement.setAttribute('data-theme','dark');}})();`;
  return <script dangerouslySetInnerHTML={{ __html: code }} />;
}

function ThemeToggle() {
  const [theme, setTheme] = useState<"dark" | "light">("dark");

  useEffect(() => {
    setTheme((document.documentElement.getAttribute("data-theme") as "dark" | "light") || "dark");
  }, []);

  return (
    <button
      className="theme-btn"
      type="button"
      aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
      onClick={() => {
        const next = theme === "dark" ? "light" : "dark";
        document.documentElement.setAttribute("data-theme", next);
        try {
          localStorage.setItem("nn-theme", next);
        } catch {
          /* storage unavailable; the choice just will not persist */
        }
        setTheme(next);
      }}
    >
      {theme === "dark" ? "☀" : "☾"}
    </button>
  );
}

export function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className="hdr" data-scrolled={scrolled}>
      <div className="wrap hdr-in">
        <Link href="/" className="hdr-brand" aria-label={`${profile.name}, home`}>
          <BrandMark size="sm" decorative />
          <span className="hdr-name">Nidhish Nandan</span>
        </Link>

        <nav className="hdr-nav" data-open={open} aria-label="Main">
          {NAV.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              data-active={pathname.startsWith(n.href.replace(/\/$/, "")) && n.href !== "/"}
            >
              {n.label}
              {n.count !== undefined && <sup>({n.count})</sup>}
            </Link>
          ))}
        </nav>

        <div className="hdr-tools">
          <ThemeToggle />
          <button
            className="burger"
            type="button"
            aria-label="Menu"
            aria-expanded={open}
            onClick={() => setOpen((o) => !o)}
          >
            {open ? "✕" : "☰"}
          </button>
        </div>
      </div>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="ftr">
      <div className="wrap">
        <div className="ftr-grid">
          <div>
            <Link href="/" className="ftr-brand">
              <BrandMark size="lg" decorative />
              <span className="hdr-name">Nidhish Nandan</span>
            </Link>
            <p className="faint" style={{ fontSize: "var(--t-sm)", margin: 0 }}>
              {profile.roleShort} · {profile.location}
            </p>
          </div>
          <div className="ftr-links">
            <Link href="/work/">Work</Link>
            <Link href="/about/">About</Link>
            <Link href="/contact/">Contact</Link>
            <a href={`mailto:${profile.email}`}>Email</a>
            <a href={profile.linkedin} target="_blank" rel="noopener noreferrer">
              LinkedIn
            </a>
            <a href={profile.github} target="_blank" rel="noopener noreferrer">
              GitHub
            </a>
          </div>
        </div>
        <p className="ftr-base" style={{ margin: 0 }}>
          © {new Date().getFullYear()} Nidhish Nandan
        </p>
      </div>
    </footer>
  );
}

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
      { rootMargin: "-50px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <Tag ref={ref as never} data-reveal="" data-shown={shown} style={{ transitionDelay: `${delay}ms` }}>
      {children}
    </Tag>
  );
}
