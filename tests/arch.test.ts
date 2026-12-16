import { describe, expect, it } from "vitest";
import { arch } from "@/data/arch";

const nodes = [
  ["a", "A", 0, 0.2, "client"],
  ["b", "B", 1, 0.5, "service"],
] as Parameters<typeof arch>[0];

describe("the schematic edge grammar", () => {
  it("parses a plain synchronous trace", () => {
    const { edges } = arch(nodes, ["a>b"]);
    expect(edges[0]).toEqual({ from: "a", to: "b", label: undefined, async: false });
  });

  it("parses an annotated synchronous trace", () => {
    const { edges } = arch(nodes, ["a>b:HTTPS"]);
    expect(edges[0]).toMatchObject({ from: "a", to: "b", label: "HTTPS", async: false });
  });

  it("marks a tilde trace asynchronous", () => {
    const { edges } = arch(nodes, ["a~b:order.created"]);
    expect(edges[0]).toMatchObject({ from: "a", to: "b", label: "order.created", async: true });
  });

  it("keeps colons inside a label, so a protocol like 'grpc:tls' survives", () => {
    const { edges } = arch(nodes, ["a>b:grpc:tls"]);
    expect(edges[0].label).toBe("grpc:tls");
  });

  it("trims whitespace around ids", () => {
    const { edges } = arch(nodes, [" a > b "]);
    expect(edges[0]).toMatchObject({ from: "a", to: "b" });
  });

  it("expands node tuples into full records", () => {
    const { nodes: out } = arch(
      [["x", "Gateway", 1, 0.5, "edge", "AuthN"]] as Parameters<typeof arch>[0],
      [],
    );
    expect(out[0]).toEqual({
      id: "x",
      label: "Gateway",
      layer: 1,
      pos: 0.5,
      kind: "edge",
      note: "AuthN",
    });
  });
});
