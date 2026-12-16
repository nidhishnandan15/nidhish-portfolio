import type { Architecture } from "@/data/types";

/**
 * Draws a compact architecture schematic onto a small canvas, for use as a
 * texture on the hero sphere.
 *
 * This is deliberately not the full Schematic component's renderer. At tile
 * size there is no room for labels or trace annotations, so the drawing is
 * reduced to what still reads at 60 pixels across: layered blocks and the
 * connections between them. The silhouette is the point.
 */

export type TilePalette = {
  bg: string;
  line: string;
  node: string;
  accent: string;
};

export function drawSchematicTile(
  ctx: CanvasRenderingContext2D,
  architecture: Architecture,
  w: number,
  h: number,
  palette: TilePalette,
  title?: string,
) {
  ctx.clearRect(0, 0, w, h);

  // Card ground
  ctx.fillStyle = palette.bg;
  ctx.fillRect(0, 0, w, h);

  const padX = Math.round(w * 0.08);
  const padTop = Math.round(h * 0.1);
  const padBottom = Math.round(h * (title ? 0.26 : 0.12));
  const usableH = h - padTop - padBottom;

  const layers = Math.max(...architecture.nodes.map((n) => n.layer)) + 1;
  const boxH = Math.max(5, Math.min(14, Math.round(usableH / (layers * 2.6))));
  const gap = layers > 1 ? (usableH - boxH) / (layers - 1) : 0;

  const placed = new Map<string, { x: number; y: number; w: number }>();

  for (let l = 0; l < layers; l++) {
    const row = architecture.nodes
      .filter((n) => n.layer === l)
      .sort((a, b) => a.pos - b.pos);
    if (!row.length) continue;

    const minGap = Math.max(3, Math.round(w * 0.022));
    const available = w - padX * 2;
    // Equal widths at this size: the proportions of a label mean nothing when
    // the label cannot be drawn.
    const boxW = Math.max(
      8,
      Math.floor((available - minGap * (row.length - 1)) / row.length),
    );
    const totalW = boxW * row.length + minGap * (row.length - 1);
    const startX = padX + (available - totalW) / 2;

    row.forEach((n, i) => {
      placed.set(n.id, {
        x: startX + i * (boxW + minGap),
        y: padTop + l * gap,
        w: boxW,
      });
    });
  }

  // Connections first, so blocks sit on top of them.
  ctx.strokeStyle = palette.line;
  ctx.lineWidth = Math.max(0.6, w / 400);
  architecture.edges.forEach((e) => {
    const a = placed.get(e.from);
    const b = placed.get(e.to);
    if (!a || !b) return;
    const ax = a.x + a.w / 2;
    const bx = b.x + b.w / 2;
    const ay = a.y + boxH;
    const by = b.y;
    const mid = ay + (by - ay) * 0.5;
    ctx.beginPath();
    ctx.moveTo(ax, ay);
    ctx.lineTo(ax, mid);
    ctx.lineTo(bx, mid);
    ctx.lineTo(bx, by);
    ctx.stroke();
  });

  // Blocks. The accent marks the layer that carries the system's intent —
  // models and operations — so each tile has a point of colour.
  architecture.nodes.forEach((n) => {
    const p = placed.get(n.id);
    if (!p) return;
    const hot = n.kind === "model" || n.kind === "ops" || n.kind === "edge";
    ctx.fillStyle = hot ? palette.accent : palette.node;
    ctx.globalAlpha = hot ? 0.95 : 0.55;
    ctx.fillRect(Math.round(p.x), Math.round(p.y), Math.round(p.w), boxH);
  });
  ctx.globalAlpha = 1;

  if (title) {
    ctx.fillStyle = palette.node;
    ctx.globalAlpha = 0.9;
    const size = Math.max(9, Math.round(h * 0.075));
    ctx.font = `600 ${size}px ui-sans-serif, system-ui, sans-serif`;
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    const maxW = w - padX * 2;
    let text = title;
    while (ctx.measureText(text).width > maxW && text.length > 4) {
      text = text.slice(0, -1);
    }
    if (text !== title) text = text.slice(0, -1) + "…";
    ctx.fillText(text, padX, h - Math.round(h * 0.09));
    ctx.globalAlpha = 1;
  }
}
