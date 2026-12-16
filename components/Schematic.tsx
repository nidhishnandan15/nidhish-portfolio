"use client";

import { useEffect, useRef, useState } from "react";
import type { Architecture, ArchNode } from "@/data/types";

type Props = {
  architecture: Architecture;
  /** Drawing height in CSS pixels. */
  height?: number;
  caption?: string;
  /** Hide the legend on compact placements. */
  compact?: boolean;
};

type Box = { node: ArchNode; x: number; y: number; w: number; h: number };
type Poly = { pts: { x: number; y: number }[]; len: number; label?: string; async: boolean; from: string; to: string };

const KIND_LABEL: Record<ArchNode["kind"], string> = {
  client: "Client",
  edge: "Edge",
  service: "Service",
  data: "Data",
  external: "External",
  model: "Model",
  ops: "Operations",
};

/** Colour role per node kind, resolved from CSS custom properties at paint time. */
function kindColour(kind: ArchNode["kind"], c: Record<string, string>) {
  switch (kind) {
    case "client":
      return c.text;
    case "edge":
      return c.trace;
    case "model":
      return c.signal;
    case "data":
      return c.dim;
    case "external":
      return c.faint;
    case "ops":
      return c.signal;
    default:
      return c.text;
  }
}

export default function Schematic({ architecture, height = 420, caption, compact }: Props) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [hover, setHover] = useState<string | null>(null);
  const hoverRef = useRef<string | null>(null);
  const [note, setNote] = useState<string | null>(null);

  useEffect(() => {
    hoverRef.current = hover;
  }, [hover]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let start = performance.now();
    let boxes: Box[] = [];
    let polys: Poly[] = [];
    let W = 0;
    let H = height;

    const readColours = () => {
      const s = getComputedStyle(document.documentElement);
      // Falls back to a readable value if a token is ever renamed, rather than
      // handing the canvas an empty string and drawing in black.
      const v = (name: string, fallback: string) =>
        s.getPropertyValue(name).trim() || fallback;
      return {
        text: v("--text", "#eef2f7"),
        dim: v("--muted", "#9aa7b8"),
        faint: v("--faint", "#6b7889"),
        rule: v("--line", "rgba(255,255,255,0.09)"),
        ruleStrong: v("--line-2", "rgba(255,255,255,0.16)"),
        trace: v("--accent", "#5a9dff"),
        signal: v("--ship", "#f0a63c"),
        ground: v("--bg", "#090b0f"),
      };
    };

    let colours = readColours();

    /** Measure a node's drawn width from its label. */
    const measure = (label: string) => {
      ctx.font = `500 11px ${getComputedStyle(document.body).getPropertyValue("--font-mono") || "monospace"}`;
      return Math.min(170, Math.max(74, ctx.measureText(label).width + 22));
    };

    const layout = () => {
      W = wrap.clientWidth;
      // Keep the drawing in proportion on a narrow screen.
      H = W < 560 ? Math.round(height * 0.78) : height;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(W * dpr);
      canvas.height = Math.floor(H * dpr);
      canvas.style.height = `${H}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const layers = Math.max(...architecture.nodes.map((n) => n.layer)) + 1;
      const padX = 18;
      const padY = 26;
      const boxH = 28;
      const gap = layers > 1 ? (H - padY * 2 - boxH) / (layers - 1) : 0;

      boxes = architecture.nodes.map((n) => {
        const w = measure(n.label);
        const usable = W - padX * 2 - w;
        return {
          node: n,
          x: padX + usable * n.pos,
          y: padY + n.layer * gap,
          w,
          h: boxH,
        };
      });

      // Pack each layer so every box stays inside the sheet.
      const minGap = 8;
      const right = W - padX;
      for (let l = 0; l < layers; l++) {
        const row = boxes.filter((b) => b.node.layer === l).sort((a, b) => a.node.pos - b.node.pos);
        if (row.length === 0) continue;

        // If the row cannot fit at natural width, shrink every box proportionally.
        const needed = row.reduce((n, b) => n + b.w, 0) + minGap * (row.length - 1);
        const available = right - padX;
        if (needed > available) {
          const scale = (available - minGap * (row.length - 1)) / (needed - minGap * (row.length - 1));
          row.forEach((b) => {
            b.w = Math.max(34, b.w * scale);
          });
        }

        // Place at the authored position, then resolve overlaps in both directions.
        row.forEach((b) => {
          b.x = padX + (available - b.w) * b.node.pos;
        });
        for (let i = 1; i < row.length; i++) {
          const minX = row[i - 1].x + row[i - 1].w + minGap;
          if (row[i].x < minX) row[i].x = minX;
        }
        for (let i = row.length - 1; i >= 0; i--) {
          const maxX = i === row.length - 1 ? right - row[i].w : row[i + 1].x - minGap - row[i].w;
          if (row[i].x > maxX) row[i].x = maxX;
        }
        row.forEach((b) => {
          b.x = Math.max(padX, b.x);
        });
      }

      const byId = new Map(boxes.map((b) => [b.node.id, b]));

      polys = architecture.edges
        .map((e) => {
          const a = byId.get(e.from);
          const b = byId.get(e.to);
          if (!a || !b) return null;
          const ax = a.x + a.w / 2;
          const bx = b.x + b.w / 2;
          let pts: { x: number; y: number }[];

          if (a.node.layer === b.node.layer) {
            // Sideways link: drop below the row and run across.
            const y = a.y + a.h + 12;
            pts = [
              { x: ax, y: a.y + a.h },
              { x: ax, y },
              { x: bx, y },
              { x: bx, y: b.y + b.h },
            ];
          } else {
            const down = b.node.layer > a.node.layer;
            const ay = down ? a.y + a.h : a.y;
            const by = down ? b.y : b.y + b.h;
            const mid = ay + (by - ay) * 0.52;
            pts = [
              { x: ax, y: ay },
              { x: ax, y: mid },
              { x: bx, y: mid },
              { x: bx, y: by },
            ];
          }

          let len = 0;
          for (let i = 1; i < pts.length; i++) {
            len += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
          }
          return { pts, len, label: e.label, async: e.async, from: e.from, to: e.to };
        })
        .filter(Boolean) as Poly[];
    };

    const pointAt = (p: Poly, t: number) => {
      let target = p.len * t;
      for (let i = 1; i < p.pts.length; i++) {
        const seg = Math.hypot(p.pts[i].x - p.pts[i - 1].x, p.pts[i].y - p.pts[i - 1].y);
        if (target <= seg) {
          const k = seg === 0 ? 0 : target / seg;
          return {
            x: p.pts[i - 1].x + (p.pts[i].x - p.pts[i - 1].x) * k,
            y: p.pts[i - 1].y + (p.pts[i].y - p.pts[i - 1].y) * k,
          };
        }
        target -= seg;
      }
      return p.pts[p.pts.length - 1];
    };

    const strokePartial = (p: Poly, progress: number) => {
      if (progress <= 0) return;
      let remaining = p.len * progress;
      ctx.beginPath();
      ctx.moveTo(p.pts[0].x, p.pts[0].y);
      for (let i = 1; i < p.pts.length; i++) {
        const seg = Math.hypot(p.pts[i].x - p.pts[i - 1].x, p.pts[i].y - p.pts[i - 1].y);
        if (remaining >= seg) {
          ctx.lineTo(p.pts[i].x, p.pts[i].y);
          remaining -= seg;
        } else {
          const k = seg === 0 ? 0 : remaining / seg;
          ctx.lineTo(
            p.pts[i - 1].x + (p.pts[i].x - p.pts[i - 1].x) * k,
            p.pts[i - 1].y + (p.pts[i].y - p.pts[i - 1].y) * k,
          );
          break;
        }
      }
      ctx.stroke();
    };

    const draw = (now: number) => {
      const elapsed = reduced ? 9999 : now - start;
      const intro = Math.min(1, elapsed / 1400);
      const active = hoverRef.current;

      ctx.clearRect(0, 0, W, H);

      // Traces
      polys.forEach((p, i) => {
        const related = !active || p.from === active || p.to === active;
        const stagger = Math.max(0, Math.min(1, (intro - (i / polys.length) * 0.45) / 0.55));
        ctx.save();
        ctx.lineWidth = 1;
        ctx.setLineDash(p.async ? [3, 4] : []);
        ctx.strokeStyle = related ? (active ? colours.trace : colours.ruleStrong) : colours.rule;
        ctx.globalAlpha = related ? 1 : 0.3;
        strokePartial(p, stagger);
        ctx.restore();

        // Trace annotation at the horizontal run
        if (p.label && intro > 0.85 && (!active || related)) {
          const mid = pointAt(p, 0.5);
          ctx.save();
          ctx.font = "9px ui-monospace, monospace";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          const tw = ctx.measureText(p.label).width;
          ctx.fillStyle = colours.ground;
          ctx.globalAlpha = 0.92;
          ctx.fillRect(mid.x - tw / 2 - 3, mid.y - 6, tw + 6, 12);
          ctx.globalAlpha = related && active ? 1 : 0.75;
          ctx.fillStyle = active && related ? colours.trace : colours.faint;
          ctx.fillText(p.label, mid.x, mid.y);
          ctx.restore();
        }
      });

      // Signal pulses travelling the traces
      if (!reduced && intro >= 1) {
        polys.forEach((p, i) => {
          const speed = 0.00013 + (i % 5) * 0.00002;
          const t = ((now * speed + i * 0.17) % 1 + 1) % 1;
          const pt = pointAt(p, t);
          const related = !active || p.from === active || p.to === active;
          ctx.save();
          ctx.globalAlpha = related ? 0.9 : 0.15;
          ctx.fillStyle = p.async ? colours.signal : colours.trace;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, 1.9, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        });
      }

      // Nodes
      boxes.forEach((b, i) => {
        const appear = Math.max(0, Math.min(1, (intro - (i / boxes.length) * 0.3) / 0.4));
        if (appear <= 0) return;
        const isActive = active === b.node.id;
        const related =
          !active ||
          isActive ||
          polys.some(
            (p) =>
              (p.from === active && p.to === b.node.id) ||
              (p.to === active && p.from === b.node.id),
          );

        const col = kindColour(b.node.kind, colours);
        ctx.save();
        ctx.globalAlpha = appear * (related ? 1 : 0.28);

        ctx.fillStyle = colours.ground;
        ctx.fillRect(b.x, b.y, b.w, b.h);

        ctx.strokeStyle = isActive ? colours.trace : related && active ? col : colours.ruleStrong;
        ctx.lineWidth = isActive ? 1.6 : 1;
        ctx.setLineDash(b.node.kind === "external" ? [4, 3] : []);
        ctx.strokeRect(b.x + 0.5, b.y + 0.5, b.w - 1, b.h - 1);

        // Kind tick on the left edge
        ctx.setLineDash([]);
        ctx.fillStyle = col;
        ctx.fillRect(b.x, b.y, 2, b.h);

        ctx.fillStyle = isActive ? colours.text : colours.dim;
        ctx.font = "500 11px ui-monospace, monospace";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        const label =
          ctx.measureText(b.node.label).width > b.w - 12
            ? b.node.label.slice(0, Math.floor((b.w - 16) / 6)) + "…"
            : b.node.label;
        ctx.fillText(label, b.x + b.w / 2, b.y + b.h / 2 + 0.5);
        ctx.restore();
      });

      raf = requestAnimationFrame(draw);
    };

    const onMove = (ev: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      const x = ev.clientX - r.left;
      const y = ev.clientY - r.top;
      const hit = boxes.find((b) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h);
      const id = hit ? hit.node.id : null;
      if (id !== hoverRef.current) {
        hoverRef.current = id;
        setHover(id);
        setNote(hit?.node.note ?? (hit ? KIND_LABEL[hit.node.kind] : null));
      }
    };

    const onLeave = () => {
      hoverRef.current = null;
      setHover(null);
      setNote(null);
    };

    const onThemeChange = () => {
      colours = readColours();
    };

    layout();
    start = performance.now();
    raf = requestAnimationFrame(draw);

    const ro = new ResizeObserver(() => layout());
    ro.observe(wrap);
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerleave", onLeave);
    const mo = new MutationObserver(onThemeChange);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      mo.disconnect();
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerleave", onLeave);
    };
  }, [architecture, height]);

  const hovered = architecture.nodes.find((n) => n.id === hover);

  return (
    <figure className="schem" style={{ margin: 0 }} ref={wrapRef}>
      <canvas ref={canvasRef} role="img" aria-label="Architecture schematic" />
      <figcaption className="schem-cap">
        {!compact && (
          <div className="schem-legend" aria-hidden="true">
            <span>
              <i style={{ color: "var(--trace)" }} /> trace
            </span>
            <span>
              <i style={{ color: "var(--signal)", borderStyle: "dashed" }} /> async
            </span>
            <span>
              <i style={{ borderStyle: "dashed" }} /> external
            </span>
          </div>
        )}
        <span className="anno">
          {hovered ? `${hovered.label} — ${note ?? KIND_LABEL[hovered.kind]}` : caption ?? "Hover a node to trace its connections"}
        </span>
      </figcaption>
      {/* The same architecture as text. The canvas truncates labels on a narrow
          screen and a touch user has no hover to recover them, so this is the
          readable form — and it serves as the accessible description. */}
      <details className="schem-text">
        <summary>Read the architecture as text</summary>
        <div className="schem-text-body">
          <h4>Components ({architecture.nodes.length})</h4>
          <ul>
            {architecture.nodes.map((n) => (
              <li key={n.id}>
                <b>{n.label}</b> <em>— {KIND_LABEL[n.kind]}</em>
                {n.note ? `. ${n.note}` : ""}
              </li>
            ))}
          </ul>
          <h4>Connections ({architecture.edges.length})</h4>
          <ul>
            {architecture.edges.map((e, i) => {
              const from = architecture.nodes.find((n) => n.id === e.from)?.label ?? e.from;
              const to = architecture.nodes.find((n) => n.id === e.to)?.label ?? e.to;
              return (
                <li key={`${e.from}-${e.to}-${i}`}>
                  <b>{from}</b> → <b>{to}</b>
                  {e.label ? ` over ${e.label}` : ""}
                  {e.async ? " (asynchronous)" : ""}
                </li>
              );
            })}
          </ul>
        </div>
      </details>
    </figure>
  );
}
