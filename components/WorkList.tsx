"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { statusOf } from "@/data/status";
import type { ProjectRecord } from "@/data/types";

export function WorkItem({ p, index }: { p: ProjectRecord; index?: number }) {
  const s = statusOf(p.recordClass);
  return (
    <Link href={`/work/${p.slug}/`} className="work-item">
      <span className="work-index">
        {index !== undefined ? String(index).padStart(2, "0") : p.ref}
      </span>
      <div>
        <h3>{p.title}</h3>
        <p>{p.tagline}</p>
        <div className="work-meta">
          <span>{p.industry}</span>
          <span>{p.period}</span>
          {p.context && <span>{p.context}</span>}
        </div>
      </div>
      <div className="work-right">
        <span className="pill" data-tone={s.tone}>
          <i />
          {s.short}
        </span>
      </div>
    </Link>
  );
}

export default function WorkList({ projects }: { projects: ProjectRecord[] }) {
  const [q, setQ] = useState("");
  const [practice, setPractice] = useState<"all" | "engineering" | "ai">("all");
  const [status, setStatus] = useState<"all" | "delivered" | "completed">("all");
  const [industry, setIndustry] = useState("all");

  const industries = useMemo(
    () => Array.from(new Set(projects.map((p) => p.industry))).sort(),
    [projects],
  );

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const st = params.get("status");
    if (st === "delivered" || st === "completed") setStatus(st);
    const pr = params.get("practice");
    if (pr === "engineering" || pr === "ai") setPractice(pr);
    const term = params.get("q");
    if (term) setQ(term);
  }, []);

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    return projects.filter((p) => {
      if (practice !== "all" && p.practice !== practice) return false;
      if (status !== "all" && p.recordClass !== status) return false;
      if (industry !== "all" && p.industry !== industry) return false;
      if (!term) return true;
      return (
        p.title.toLowerCase().includes(term) ||
        p.tagline.toLowerCase().includes(term) ||
        p.industry.toLowerCase().includes(term) ||
        p.tags.some((t) => t.toLowerCase().includes(term)) ||
        p.stack.some((g) => g.items.some((i) => i.toLowerCase().includes(term)))
      );
    });
  }, [projects, q, practice, status, industry]);

  return (
    <div>
      <div className="filters">
        <input
          className="search"
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search work, technology or industry"
          aria-label="Search work"
        />
        <button className="chip" data-on={practice === "all"} onClick={() => setPractice("all")} type="button">
          All
        </button>
        <button
          className="chip"
          data-on={practice === "engineering"}
          onClick={() => setPractice("engineering")}
          type="button"
        >
          Engineering
        </button>
        <button className="chip" data-on={practice === "ai"} onClick={() => setPractice("ai")} type="button">
          AI
        </button>
        <select
          className="chip"
          value={status}
          onChange={(e) => setStatus(e.target.value as typeof status)}
          aria-label="Filter by status"
        >
          <option value="all">Any status</option>
          <option value="delivered">Delivered</option>
          <option value="completed">Completed</option>
        </select>
        <select
          className="chip"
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

      <p className="count">
        {filtered.length} of {projects.length}
      </p>

      <div className="work-list">
        {filtered.map((p, i) => (
          <WorkItem key={p.ref} p={p} index={i + 1} />
        ))}
      </div>

      {filtered.length === 0 && (
        <p className="muted" style={{ paddingBlock: "3rem" }}>
          Nothing matches those filters. Clear the search or widen the industry.
        </p>
      )}
    </div>
  );
}
