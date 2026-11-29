import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
// @ts-expect-error: módulo JS sin tipos
import { hashesDeScripts, insertarCsp, politica } from "../../scripts/csp.mjs";

const sha = (s: string) => `'sha256-${createHash("sha256").update(s, "utf8").digest("base64")}'`;

describe("CSP", () => {
  it("hashea solo los scripts en línea ejecutables", () => {
    const html = [
      `<script src="/_next/a.js"></script>`,
      `<script>self.__next_f.push([1])</script>`,
      `<script type="application/ld+json">{"a":1}</script>`,
      `<script async="">otro()</script>`,
    ].join("");
    expect(hashesDeScripts(html)).toEqual([sha("otro()"), sha("self.__next_f.push([1])")].sort());
  });

  it("no permite 'unsafe-inline' ni orígenes externos", () => {
    const p: string = politica(["'sha256-x'"]);
    expect(p).not.toContain("unsafe-inline");
    expect(p).not.toMatch(/https?:/);
    expect(p).toContain("script-src 'self' 'sha256-x'");
    expect(p).toContain("object-src 'none'");
  });

  it("inserta la meta antes de cualquier script y la reemplaza si ya existe", () => {
    const html = `<html><head><meta charSet="utf-8"/><script>a()</script></head></html>`;
    const una: string = insertarCsp(html);
    expect(una.indexOf("Content-Security-Policy")).toBeLessThan(una.indexOf("<script>"));
    const dos: string = insertarCsp(una);
    expect(dos.match(/Content-Security-Policy/g)).toHaveLength(1);
  });

  it("falla si el HTML no tiene <head>", () => {
    expect(() => insertarCsp("<p>sin head</p>")).toThrow(/head/);
  });
});
