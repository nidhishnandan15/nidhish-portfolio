"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import type { ProjectRecord } from "@/data/types";

type Props = {
  projects: ProjectRecord[];
  /** Hide the practice filter when the page is already scoped to one. */
  showPractice?: boolean;
  initialClass?: "all" | "delivered" | "blueprint";
};

export function RegisterRow({ p }: { p: ProjectRecord }) {
  return (
    <Link href={`/work/${p.slug}/`} className="reg-row">
      <span className="ref">{p.ref}</span>
      <h3>{p.title}</h3>
      <p>{p.tagline}</p>
      <span className="reg-meta">{p.industry}</span>
      <span className={`chip chip--${p.recordClass}`}>
        <i className="chip-dot" />
        {p.recordClass === "delivered" ? "Delivered" : "Blueprint"}
      </span>
    </Link>
  );
}

export default function Register({ projects, showPractice = true, initialClass = "all" }: Props) {
  const [q, setQ] = useState("");
  const [practice, setPractice] = useState<"all" | "engineering" | "ai">("all");
  const [cls, setCls] = useState<"all" | "delivered" | "blueprint">(initialClass);
  const [industry, setIndustry] = useState<string>("all");

  const industries = useMemo(
    () => Array.from(new Set(projects.map((p) => p.industry))).sort(),
    [projects],
  );

  // Honour deep links such as /work/?class=delivered&q=netsuite
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const c = params.get("class");
    if (c === "delivered" || c === "blueprint") setCls(c);
    const pr = params.get("practice");
    if (pr === "engineering" || pr === "ai") setPractice(pr);
    const term = params.get("q");
    if (term) setQ(term);
  }, []);

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    return projects.filter((p) => {
      if (practice !== "all" && p.practice !== practice) return false;
      if (cls !== "all" && p.recordClass !== cls) return false;
      if (industry !== "all" && p.industry !== industry) return false;
      if (!term) return true;
      return (
        p.title.toLowerCase().includes(term) ||
        p.tagline.toLowerCase().includes(term) ||
        p.ref.toLowerCase().includes(term) ||
        p.industry.toLowerCase().includes(term) ||
        p.tags.some((t) => t.toLowerCase().includes(term)) ||
        p.stack.some((g) => g.items.some((i) => i.toLowerCase().includes(term)))
      );
    });
  }, [projects, q, practice, cls, industry]);

  return (
    <div>
      <div className="filters">
        <input
          className="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search title, technology, industry or reference"
          aria-label="Search the register"
          type="search"
        />

        {showPractice && (
          <>
            <button
              className="filter-btn"
              data-on={practice === "all"}
              onClick={() => setPractice("all")}
              type="button"
            >
              All practices
            </button>
            <button
              className="filter-btn"
              data-on={practice === "engineering"}
              onClick={() => setPractice("engineering")}
              type="button"
            >
              Engineering
            </button>
            <button
              className="filter-btn"
              data-on={practice === "ai"}
              onClick={() => setPractice("ai")}
              type="button"
            >
              AI
            </button>
          </>
        )}

        <button
          className="filter-btn"
          data-on={cls === "all"}
          onClick={() => setCls("all")}
          type="button"
        >
          Any status
        </button>
        <button
          className="filter-btn"
          data-on={cls === "delivered"}
          onClick={() => setCls("delivered")}
          type="button"
        >
          Delivered
        </button>
        <button
          className="filter-btn"
          data-on={cls === "blueprint"}
          onClick={() => setCls("blueprint")}
          type="button"
        >
          Blueprint
        </button>

        <select
          className="filter-btn"
          value={industry}
          onChange={(e) => setIndustry(e.target.value)}
          aria-label="Filter by industry"
        >
          <option value="all">Every industry</option>
          {industries.map((i) => (
            <option key={i} value={i}>
              {i}
            </option>
          ))}
        </select>
      </div>

      <p className="anno" style={{ marginBottom: "0.5rem" }}>
        SHOWING {filtered.length} OF {projects.length} RECORDS
      </p>

      <div className="register">
        {filtered.map((p) => (
          <RegisterRow key={p.ref} p={p} />
        ))}
      </div>

      {filtered.length === 0 && (
        <p className="cmdk-empty" style={{ border: "1px solid var(--rule)", borderTop: 0 }}>
          No records match these filters. Clear the search or widen the industry.
        </p>
      )}
    </div>
  );
}
