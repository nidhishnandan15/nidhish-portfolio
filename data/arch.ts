import type { ArchEdge, ArchNode, Architecture } from "./types";

type NodeTuple = [
  id: string,
  label: string,
  layer: number,
  pos: number,
  kind: ArchNode["kind"],
  note?: string,
];

/**
 * Compact edge grammar so a schematic stays readable in source.
 *   "web>gw"            synchronous trace, no annotation
 *   "web>gw:HTTPS"      synchronous trace, annotated
 *   "svc~bus:order.*"   asynchronous (dashed) trace, annotated
 */
function parseEdge(spec: string): ArchEdge {
  const async = spec.includes("~") && !spec.includes(">");
  const sep = async ? "~" : ">";
  const [pair, ...rest] = spec.split(":");
  const [from, to] = pair.split(sep);
  const label = rest.length ? rest.join(":") : undefined;
  return { from: from.trim(), to: to.trim(), label, async };
}

export function arch(nodes: NodeTuple[], edges: string[]): Architecture {
  return {
    nodes: nodes.map(([id, label, layer, pos, kind, note]) => ({
      id,
      label,
      layer,
      pos,
      kind,
      note,
    })),
    edges: edges.map(parseEdge),
  };
}
